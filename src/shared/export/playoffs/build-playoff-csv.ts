import {
  CSV_BOM,
  CSV_LINE_BREAK,
  CSV_SEPARATOR,
  escapeCsvCell,
} from '../csv';
import type { ExportablePlayoffMatch } from './exportable-playoff-match';
import { formatPlayoffMatchForExport } from './format-playoff-match-for-export';

export const PLAYOFF_CSV_COLUMNS = [
  'Ronda',
  'Grupo',
  'Fecha',
  'Hora',
  'Sede',
  'Local',
  'Goles local',
  'Penales local',
  'Goles visitante',
  'Penales visitante',
  'Visitante',
  'Estado',
] as const;

/**
 * Create the playoff matches CSV file, ready for Excel, in Spanish: separator
 * `;` and BOM UTF-8 so that it preserves accents and the letter 'ñ'.
 * The incoming order is preserved, the query already sorts the rows.
 */
export const buildPlayoffCsv = (matches: ExportablePlayoffMatch[]): string => {
  const header = PLAYOFF_CSV_COLUMNS.map(escapeCsvCell).join(CSV_SEPARATOR);

  const rows = matches.map((match) => {
    const row = formatPlayoffMatchForExport(match);

    return [
      row.round,
      row.group,
      row.date,
      row.time,
      row.field,
      row.local,
      row.localScore,
      row.localPenalties,
      row.visitorScore,
      row.visitorPenalties,
      row.visitor,
      row.status,
    ].map(escapeCsvCell).join(CSV_SEPARATOR);
  });

  return CSV_BOM + [header, ...rows].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;
};
