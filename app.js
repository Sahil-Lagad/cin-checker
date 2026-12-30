import { validateBatch } from './logic/batch.js';
import { copyCodes, downloadCSV } from './export.js';

const $ = selector => document.querySelector(selector);
const input = $('#codes');
const root = document.documentElement;
for (const radio of document.querySelectorAll('.theme input')) {
  radio.checked = radio.value === (root.dataset.theme || 'light');
  radio.onchange = () => {
    const theme = radio.value === 'dark' ? 'dark' : 'light';
    root.dataset.theme = theme;
    try {
      localStorage.setItem('filesure.theme', theme);
    } catch { /* Keep the current theme when storage is unavailable. */ }
  };
}
const sample = [
  'L17110MH1973PLC019786', 'U12345DL2018PLC012345', 'U12345PN2022PTC123456',
  'U12345DC2026PTC123456', 'U12345MR2026OPC123456', 'AAA-1234',
  'L12345KA2019PTC123456', 'U00000TN2017PLC012345', '  aaa-1234  ',
  'L17110MH1973PLC019786', 'AAA1234', 'U12345ZZ2021PTC123456', 'ABC-12O4'
];
const filters = {
  All: () => true,
  Valid: row => row.status === 'Valid',
  Invalid: row => row.status === 'Invalid',
  'Needs Review': row => row.status === 'Needs Review',
  Companies: row => row.entity === 'Company',
  LLPs: row => row.entity === 'LLP',
  Duplicates: row => row.duplicateOf !== null
};
const size = 50;
let rows = [], matches = [], invalid = [], active = 'All', page = 0;
let timer;
function node(tag, text, className = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  return el;
}
function notify(message) {
  clearTimeout(timer);
  $('#toast').textContent = message;
  timer = setTimeout(() => $('#toast').textContent = '', 3000);
}
async function copy(list) {
  try {
    await copyCodes(list);
    notify(list.length === 1 ? 'Code copied' : list.length + ' codes copied');
  } catch {
    notify('Clipboard unavailable. Allow clipboard access or select the code to copy it.');
  }
}
function edited() {
  const count = input.value.split('\n').filter(line => line.trim()).length;
  $('#count').textContent = count + (count === 1 ? ' line' : ' lines');
  $('#error').textContent = '';
  input.removeAttribute('aria-invalid');
  $('#results').hidden = true;
  $('tbody').replaceChildren();
  rows = matches = invalid = [];
  $('#search').value = '';
  active = 'All';
}
input.oninput = edited;
$('#clear').onclick = () => {
  input.value = '';
  edited();
  input.focus();
};
$('#sample').onclick = () => {
  if (input.value.trim() && !confirm('Replace the current list with sample data?')) return;
  input.value = sample.join('\n');
  edited();
  $('#checker').requestSubmit();
};
$('#checker').onsubmit = event => {
  event.preventDefault();
  edited();
  const batch = validateBatch(input.value);
  if (batch.message) {
    $('#error').textContent = batch.message;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  rows = batch.rows;
  invalid = rows.filter(filters.Invalid);
  $('#invalid').disabled = !invalid.length;
  $('#scope').value = 'all';
  $('#summary').replaceChildren();
  for (const [name, test] of Object.entries(filters)) {
    const metric = node('div', name === 'All' ? 'Total' : name);
    metric.append(node('b', rows.filter(test).length));
    $('#summary').append(metric);
  }
  $('#results').hidden = false;
  filter();
  $('h2').focus({ preventScroll: true });
  $('h2').scrollIntoView({block:'start'});
};

for (const name of Object.keys(filters)) {
  const button = node('button', name);
  button.onclick = () => { active = name; filter(); };
  $('#filters').append(button);
}
function filter() {
  page = 0;
  for (const button of $('#filters').children)
    button.setAttribute('aria-pressed', button.textContent === active);
  const query = $('#search').value.trim().toUpperCase();
  matches = rows.filter(row => {
    if (!filters[active](row)) return false;
    if (!query) return true;
    // Category names overlap (e.g. "listed" is part of "unlisted").
    if (query === 'LISTED' || query === 'UNLISTED')
      return row.listing?.toUpperCase() === query;
    if (['VALID', 'INVALID', 'NEEDS REVIEW'].includes(query))
      return row.status.toUpperCase() === query;
    return [row.value, row.kind, row.entity, row.listing, row.state, row.year, row.companyType,
      row.status, ...row.errors, ...row.warnings].join(' ').toUpperCase().includes(query);
  });
  render();
}
function identifier(row) {
  const cell = node('td', '');
  const line = node('div', '', 'id');
  const button = node('button', '', 'text');
  button.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#copy"/></svg>';
  button.title = 'Copy code from line ' + row.line;
  button.setAttribute('aria-label', button.title);
  button.onclick = () => copy([row]);
  const preview = row.value.length > 80 ? row.value.slice(0, 77) + '…' : row.value;
  line.append(node('code', preview), button);
  cell.append(line);
  for (const error of row.errors) cell.append(node('small', error, 'bad'));
  for (const warning of row.warnings) cell.append(node('small', warning, 'warn'));
  const notes = ['Line ' + row.line];
  if (row.duplicateOf) notes.push('Duplicate of line ' + row.duplicateOf);
  if (row.raw !== row.raw.trim()) notes.push('Spaces trimmed');
  if (row.value !== row.raw.trim()) notes.push('Converted to uppercase');
  cell.append(node('small', notes.join(' · ')));
  return cell;
}
const headings = Array.from(document.querySelectorAll('th'), th => th.textContent);
function render() {
  const start = page * size;
  const visible = matches.slice(start, start + size);
  const body = $('tbody');
  body.replaceChildren();
  for (const row of visible) {
    const tr = node('tr', '');
    tr.append(identifier(row));
    const llp = row.kind === 'LLPIN';
    const values = [row.status, row.entity, llp ? 'Not applicable' : row.listing,
      llp ? 'Not encoded' : row.state, llp ? 'Not encoded' : row.year, row.companyType];
    values.forEach((value, i) => {
      const td = node('td', value ?? '—');
      td.dataset.label = headings[i + 1];
      if (i === 0) {
        const tone = filters.Invalid(row) ? 'bad' : filters.Valid(row) ? '' : 'warn';
        td.replaceChildren(node('span', value, 'badge ' + tone));
      }
      tr.append(td);
    });
    body.append(tr);
  }
  $('#empty').hidden = !!matches.length;
  $('#range').textContent = matches.length ?
    (start + 1) + '–' + (start + visible.length) + ' of ' + matches.length : '0 results';
  $('#prev').disabled = !page;
  $('#next').disabled = start + size >= matches.length;
  $('#csv').disabled = $('#scope').value === 'filtered' && !matches.length;
}
function move(delta) {
  page += delta;
  render();
  $('.controls').scrollIntoView();
}
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#search').oninput = filter;
$('#scope').onchange = render;
$('#invalid').onclick = () => copy(invalid);
$('#csv').onclick = () => downloadCSV($('#scope').value === 'all' ? rows : matches);

