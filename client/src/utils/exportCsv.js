const CSV_HEADERS = ['Date', 'Title', 'Category', 'Kind', 'Method', 'Amount', 'Note'];
const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);

  // Neutralize spreadsheet formula injection on untrusted text cells.
  if (FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

function formatIsoDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function entriesToCsv(items = []) {
  const rows = [CSV_HEADERS.join(',')];

  for (const entry of items) {
    const cells = [
      formatIsoDate(entry.date),
      entry.title,
      entry.category,
      entry.kind,
      entry.method,
      entry.amount ?? '',
      entry.note ?? '',
    ].map(escapeCsvCell);
    rows.push(cells.join(','));
  }

  return rows.join('\n');
}

export function downloadCsv(csvContent, filename = 'pocketledger-entries.csv') {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
