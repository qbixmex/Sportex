export const CSV_SEPARATOR = ';';
export const CSV_LINE_BREAK = '\r\n';
export const CSV_BOM = '\uFEFF';

/**
 * Neutralizes formula injection when opening the file in Excel/Sheets.
 * @see https://owasp.org/www-community/attacks/CSV_Injection
 */
const sanitizeCell = (value: string): string =>
  /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;

/**
 * Escapes a value so it can be safely written as a CSV cell.
 */
export const escapeCsvCell = (value: string): string => {
  const safe = sanitizeCell(value);

  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
