import type { ExportableMatch } from './exportable-match';
import { formatMatchForExport } from './format-match-for-export';
import { sortMatchesForExport, type ExportSortOptions } from './sort-matches-for-export';

const SEPARATOR = ';';
const LINE_BREAK = '\r\n';
const BOM = '\uFEFF';

export const CSV_COLUMNS = [
  'Jornada',
  'Fecha',
  'Hora',
  'Sede',
  'Local',
  'Goles local',
  'Penales local',
  'Goles visitante',
  'Penales visitante',
  'Visitante',
  'Modalidad',
  'Estado',
] as const;

/**
 * Neutralizes formula injection when opening the file in Excel/Sheets.
 * @see https://owasp.org/www-community/attacks/CSV_Injection
 */
const sanitizeCell = (value: string): string =>
  /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;

const escapeCell = (value: string): string => {
  const safe = sanitizeCell(value);

  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/**
 * Create the game schedule CSV file, ready for Excel, in Spanish: separator
 * `;` and BOM UTF-8 so that it preserves accents and the letter 'ñ'.
 */
export const buildCsv = (
  matches: ExportableMatch[],
  options?: ExportSortOptions,
): string => {
  const header = CSV_COLUMNS.map(escapeCell).join(SEPARATOR);

  const rows = sortMatchesForExport(matches, options).map((match) => {
    const row = formatMatchForExport(match);

    return [
      row.week,
      row.date,
      row.time,
      row.field,
      row.local,
      row.localScore,
      row.localPenalties,
      row.visitorScore,
      row.visitorPenalties,
      row.visitor,
      row.mode,
      row.status,
    ].map(escapeCell).join(SEPARATOR);
  });

  return BOM + [header, ...rows].join(LINE_BREAK) + LINE_BREAK;
};
