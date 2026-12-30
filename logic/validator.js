import { states, suggestions } from '../data/states.js';
import { companyTypes } from '../data/company-types.js';

export function currentYear() {
  return Number(new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', year: 'numeric'
  }).format(new Date()));
}

// Only validate aligned fields. Report each offending character, one-based.
export function hasMultipleCodes(value) {
  return /[A-Z0-9]\s*,\s*[A-Z0-9]/i.test(value);
}

export function validate(value, kind, yearLimit = currentYear()) {
  const errors = [];
  const warnings = [];
  const result = { errors, warnings };
  if (hasMultipleCodes(value)) {
    errors.push('Looks like multiple codes separated by a comma — enter one per line');
    return result;
  }
  if (!kind) {
    if (!value) errors.push('Please enter at least one CIN or LLPIN to check.');
    else if (/^[A-Z]{5}\d{4}[A-Z]$/.test(value))
      errors.push('This looks like a PAN. Enter a CIN or LLPIN.');
    else errors.push('Unrecognised format. Expected a 21-character CIN or an LLPIN like AAA-1234.');
    return result;
  }

  const llp = kind === 'LLPIN';
  const length = llp ? 8 : 21;
  if (value.length !== length) {
    if (llp && /^[A-Z]{3}\d{4}$/.test(value))
      errors.push('Missing hyphen at position 4 after the first three letters.');
    else errors.push(kind + ' requires ' + length + ' characters. Found ' + value.length + '.');
    return result;
  }

  function check(start, end, field, pattern, expected) {
    let ok = true;
    for (let i = start; i <= end; i++) {
      const char = value[i - 1];
      if (!pattern.test(char)) {
        const hint = expected === 'a digit' && char === 'O' ? ' Did you mean zero (0)?' : '';
        errors.push(field + ' at position ' + i + ' requires ' + expected +
          '. Found ' + JSON.stringify(char) + '.' + hint);
        ok = false;
      }
    }
    return ok;
  }

  if (llp) {
    check(1, 3, 'LLPIN prefix', /[A-Z]/, 'a letter');
    check(4, 4, 'LLPIN separator', /-/, 'a hyphen (-)');
    check(5, 8, 'LLPIN suffix', /\d/, 'a digit');
    return result;
  }

  check(1, 1, 'Listing status', /[LU]/, 'L or U');
  check(2, 6, 'Industry code', /\d/, 'a digit');
  const state = value.slice(6, 8);
  if (check(7, 8, 'State code', /[A-Z]/, 'a letter') && !states[state]) {
    const hint = suggestions[state] ? ' Check whether you meant ' + suggestions[state] + '.' : '';
    errors.push('Unknown state code ' + state + ' at positions 7-8.' + hint);
  }
  if (check(9, 12, 'Incorporation year', /\d/, 'a digit')) {
    const year = value.slice(8, 12);
    if (+year < 1850 || +year > yearLimit)
      errors.push('Incorporation year ' + year + ' must be between 1850 and ' + yearLimit + '.');
  }
  const type = value.slice(12, 15);
  if (check(13, 15, 'Company type', /[A-Z]/, 'a letter') && !companyTypes[type])
    errors.push('Unknown company type ' + type + ' at positions 13-15.');
  check(16, 21, 'Registration number', /\d/, 'a digit');

  if (value[0] === 'L' && ['PTC', 'OPC'].includes(type))
    warnings.push('Listed status is unusual for ' + type + '. Verify the CIN.');
  if (value.slice(1, 6) === '00000') warnings.push('Industry code is 00000.');
  if (value.slice(15) === '000000') warnings.push('Registration number is 000000.');
  return result;
}
