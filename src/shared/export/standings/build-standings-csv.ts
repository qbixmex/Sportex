import {
  CSV_BOM,
  CSV_LINE_BREAK,
  CSV_SEPARATOR,
  escapeCsvCell,
} from '../csv';
import type { ExportableStanding } from './exportable-standing';
import { formatStandingForExport } from './format-standing-for-export';

/**
 * Column headers written to the standings CSV file, in display order.
 *
 * The headers use full Spanish labels instead of the abbreviations shown in the
 * on-screen table so the exported file remains self-explanatory.
 */
export const STANDINGS_CSV_COLUMNS = [
  'Posición',
  'Equipo',
  'Juegos jugados',
  'Juegos ganados',
  'Juegos empatados',
  'Juegos perdidos',
  'Goles a favor',
  'Goles en contra',
  'Diferencia de goles',
  'Puntos',
  'Puntos adicionales',
  'Puntos totales',
] as const;

/**
 * Builds the standings CSV file, ready to be opened in Excel.
 *
 * The file uses the Spanish separator (`;`) and a UTF-8 BOM so accents and the
 * letter 'ñ' are preserved. Each cell is escaped to prevent delimiter breakage
 * and formula injection, and the position column is generated from the incoming
 * order because the query already sorts the standings by total points.
 *
 * @param standings - The standings to export, already sorted by the query.
 *
 * @example
 * ```ts
 * const csv = buildStandingsCsv([
 *   {
 *     id: 'standing-1',
 *     teamName: 'Chivas',
 *     matchesPlayed: 2,
 *     wins: 1,
 *     draws: 1,
 *     losses: 0,
 *     goalsFor: 4,
 *     goalsAgainst: 2,
 *     goalsDifference: 2,
 *     points: 4,
 *     additionalPoints: 1,
 *   },
 * ]);
 * // csv starts with:
 * // 'Posición;Equipo;Juegos jugados;Juegos ganados;...'
 * // '1;Chivas;2;1;1;0;4;2;2;4;1;5'
 * ```
 *
 * @returns The CSV file contents as a string, including the BOM and header.
 */
export const buildStandingsCsv = (standings: ExportableStanding[]): string => {
  const header = STANDINGS_CSV_COLUMNS.map(escapeCsvCell).join(CSV_SEPARATOR);

  const rows = standings.map((standing, index) => {
    const row = formatStandingForExport(standing, index + 1);

    return [
      row.position,
      row.team,
      row.matchesPlayed,
      row.wins,
      row.draws,
      row.losses,
      row.goalsFor,
      row.goalsAgainst,
      row.goalsDifference,
      row.points,
      row.additionalPoints,
      row.totalPoints,
    ].map(escapeCsvCell).join(CSV_SEPARATOR);
  });

  return CSV_BOM + [header, ...rows].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;
};
