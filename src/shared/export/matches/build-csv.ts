import {
  CSV_BOM,
  CSV_LINE_BREAK,
  CSV_SEPARATOR,
  escapeCsvCell,
} from '../csv';
import type { ExportableMatch } from './exportable-match';
import { formatMatchForExport } from './format-match-for-export';
import { sortMatchesForExport, type ExportSortOptions } from './sort-matches-for-export';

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
 * Create the game schedule CSV file, ready for Excel, in Spanish: separator
 * `;` and BOM UTF-8 so that it preserves accents and the letter 'ñ'.
 */
export const buildCsv = (
  matches: ExportableMatch[],
  options?: ExportSortOptions,
): string => {
  const header = CSV_COLUMNS.map(escapeCsvCell).join(CSV_SEPARATOR);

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
    ].map(escapeCsvCell).join(CSV_SEPARATOR);
  });

  return CSV_BOM + [header, ...rows].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;
};
