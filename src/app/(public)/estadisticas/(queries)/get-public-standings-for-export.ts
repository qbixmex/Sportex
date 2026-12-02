import type { Prisma } from '@/generated/prisma/client';
import prisma from '@/lib/prisma';
import type { ExportableStanding } from '@/shared/export/standings/exportable-standing';
import { cacheLife, cacheTag } from 'next/cache';

/**
 * Payload returned by the public standings export query.
 *
 * The standings preserve the same order displayed in the public table, and the
 * tournament and category names are included so callers can build the export
 * file name and document headers without extra queries.
 */
export type StandingsForExport = Readonly<{
  standings: ExportableStanding[];
  tournamentName: string;
  categoryName: string;
}>;

const standingsSelect = {
  id: true,
  matchesPlayed: true,
  wins: true,
  draws: true,
  losses: true,
  goalsFor: true,
  goalsAgainst: true,
  goalsDifference: true,
  additionalPoints: true,
  points: true,
  team: {
    select: {
      name: true,
    },
  },
} satisfies Prisma.StandingsSelect;

/**
 * Retrieves every standing of a tournament and category for the public export.
 *
 * The rows are sorted by `totalPoints` in descending order, matching the order
 * displayed in the public standings table. When the tournament and category
 * exist but have no standings, the returned `standings` array is empty.
 *
 * @param params.tournamentPermalink - The tournament permalink.
 * @param params.categoryPermalink - The category permalink.
 *
 * @example
 * ```ts
 * const result = await getPublicStandingsForExport({
 *   tournamentPermalink: 'copa-febrero',
 *   categoryPermalink: '2017',
 * });
 * // result will be something like
 * // {
 * //   tournamentName: 'Copa Febrero',
 * //   categoryName: '2017',
 * //   standings: [{ id: '...', teamName: 'Chivas', points: 9, ... }],
 * // }
 * ```
 *
 * @returns The standings with the tournament and category names, or `null`
 * when the tournament or the category does not exist.
 */
export const getPublicStandingsForExport = async ({
  tournamentPermalink,
  categoryPermalink,
}: {
  tournamentPermalink: string;
  categoryPermalink: string;
}): Promise<StandingsForExport | null> => {
  'use cache';

  cacheLife('days');
  cacheTag('public-standings');

  const [tournament, category] = await Promise.all([
    prisma.tournament.findFirst({
      where: { permalink: tournamentPermalink },
      select: { id: true, name: true },
    }),
    prisma.category.findFirst({
      where: { permalink: categoryPermalink },
      select: { id: true, name: true },
    }),
  ]);

  if (!tournament || !category) return null;

  const standings = await prisma.standings.findMany({
    where: {
      tournamentId: tournament.id,
      categoryId: category.id,
    },
    orderBy: {
      totalPoints: 'desc',
    },
    select: standingsSelect,
  });

  return {
    tournamentName: tournament.name,
    categoryName: category.name,
    standings: standings.map((standing) => ({
      id: standing.id,
      teamName: standing.team.name,
      matchesPlayed: standing.matchesPlayed,
      wins: standing.wins,
      draws: standing.draws,
      losses: standing.losses,
      goalsFor: standing.goalsFor,
      goalsAgainst: standing.goalsAgainst,
      goalsDifference: standing.goalsDifference,
      points: standing.points,
      additionalPoints: standing.additionalPoints,
    })),
  };
};
