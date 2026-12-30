import { states, series } from '../data/states.js';
import { companyTypes } from '../data/company-types.js';
import { validate, hasMultipleCodes } from './validator.js';

function detect(value) {
  if (/^[A-Z]{5}\d{4}[A-Z]$/.test(value)) return null;
  if (value.length === 21 || /^[A-Z]\d{5}/.test(value)) return 'CIN';
  if (value[3] === '-' || /^[A-Z]{3}[-_0-9]/.test(value) ||
      (value.length === 8 && /\d/.test(value))) return 'LLPIN';
  return null;
}

export function parse(raw, yearLimit) {
  const value = raw.trim().replace(/[a-z]/g, c => c.toUpperCase());
  const kind = hasMultipleCodes(value) ? null : detect(value);
  const { errors, warnings } = validate(value, kind, yearLimit);
  const row = {
    raw, value, kind, errors, warnings,
    status: errors.length ? 'Invalid' : warnings.length ? 'Needs Review' : 'Valid',
    entity: kind === 'CIN' ? 'Company' : kind === 'LLPIN' ? 'LLP' : null,
    listing: null, stateCode: null, state: null, series: null, year: null,
    typeCode: null, companyType: kind === 'LLPIN' ? 'Limited Liability Partnership' : null,
    industry: null, registration: null
  };
  if (kind !== 'CIN' || value.length !== 21) return row;

  row.listing = ({ L: 'Listed', U: 'Unlisted' })[value[0]] ?? null;
  row.industry = value.slice(1, 6);
  row.stateCode = value.slice(6, 8);
  row.state = states[row.stateCode] ?? null;
  row.series = series[row.stateCode] ?? null;
  const year = value.slice(8, 12);
  row.year = /^\d{4}$/.test(year) ? Number(year) : null;
  row.typeCode = value.slice(12, 15);
  row.companyType = companyTypes[row.typeCode] ?? null;
  row.registration = value.slice(15);
  return row;
}
