/**
 * Canonical shape consumed by the standings CSV and PDF exports.
 */
export type ExportableStanding = {
  id: string;
  teamName: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalsDifference: number;
  points: number;
  additionalPoints: number;
};
