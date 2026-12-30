export function copyCodes(rows) {
  return navigator.clipboard.writeText(rows.map(row => row.value).join('\n'));
}

// Guard spreadsheet formulas, including those hidden behind leading whitespace.
function cell(value) {
  let text = String(value ?? '');
  if (/^\s*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function downloadCSV(rows) {
  const columns = {
    Line: 'line', Original: 'raw', Identifier: 'value', Status: 'status',
    Entity: 'entity', Listing: 'listing', State: 'state', Year: 'year',
    'Company type': 'companyType', 'Duplicate of line': 'duplicateOf',
    Errors: 'errors', Warnings: 'warnings'
  };
  const keys = Object.values(columns);
  const lines = rows.map(row => keys.map(key => {
    const value = row[key];
    return cell(Array.isArray(value) ? value.join(' | ') : value);
  }).join(','));
  const file = new Blob(['\uFEFF', Object.keys(columns).join(','), '\r\n', lines.join('\r\n')],
    { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'FileSure-results.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
