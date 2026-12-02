import type { ExportableStanding } from './exportable-standing';

/**
 * Plain-text row shared by the standings CSV and PDF exports.
 *
 * Numeric values are converted to strings so both renderers can consume the
 * same shape without repeating formatting logic.
 */
export type ExportStandingRow = {
  /** Position in the standings table, starting at 1. */
  position: string;
  /** Team display name. */
  team: string;
  matchesPlayed: string;
  wins: string;
  draws: string;
  losses: string;
  goalsFor: string;
  goalsAgainst: string;
  goalsDifference: string;
  /** Points earned from match results. */
  points: string;
  /** Extra points assigned outside the match results. */
  additionalPoints: string;
  /** Total points shown in the `PTT` column (`points` + `additionalPoints`). */
  totalPoints: string;
};

/**
 * Standardizes a standing into the plain-text row used by the exports.
 *
 * The `position` is not stored in the database; the caller provides it based on
 * the sorted standings order. The total points are computed as
 * `points + additionalPoints` so the exported file always matches the `PTT`
 * value rendered in the standings table.
 *
 * @param standing - The standing to format.
 * @param position - The 1-based position of the standing in the sorted table.
 *
 * @example
 * ```ts
 * const row = formatStandingForExport(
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
 *   1,
 * );
 * // row.totalPoints is '5' and row.position is '1'
 * ```
 *
 * @returns The normalized row with every value converted to a string.
 */
export const formatStandingForExport = (
  standing: ExportableStanding,
  position: number,
): ExportStandingRow => ({
  position: String(position),
  team: standing.teamName,
  matchesPlayed: String(standing.matchesPlayed),
  wins: String(standing.wins),
  draws: String(standing.draws),
  losses: String(standing.losses),
  goalsFor: String(standing.goalsFor),
  goalsAgainst: String(standing.goalsAgainst),
  goalsDifference: String(standing.goalsDifference),
  points: String(standing.points),
  additionalPoints: String(standing.additionalPoints),
  totalPoints: String(standing.points + standing.additionalPoints),
});
