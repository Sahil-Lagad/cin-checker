import { parse } from './parser.js';
import { currentYear } from './validator.js';

export function validateBatch(input, yearLimit = currentYear()) {
  const rows = [];
  const first = new Map();
  const counts = { Valid: 0, Invalid: 0, 'Needs Review': 0 };
  let line = 0;
  for (const raw of input.split(/\r\n|[\r\n]/)) {
    line++;
    if (!raw.trim()) continue;
    const row = parse(raw, yearLimit);
    const duplicateOf = first.get(row.value) ?? null;
    if (duplicateOf === null) first.set(row.value, line);
    counts[row.status]++;
    rows.push({ ...row, line, duplicateOf });
  }
  return {
    rows, counts, total: rows.length, unique: first.size, duplicates: rows.length - first.size,
    message: rows.length ? '' : parse('', yearLimit).errors[0]
  };
}
