import prisma from '@/lib/prisma';
import { cacheLife, cacheTag } from 'next/cache';
import type { ExportablePlayoffMatch } from '@/shared/export/playoffs/exportable-playoff-match';
import { toExportablePlayoffMatch } from '@/shared/export/playoffs/to-exportable-playoff-match';

export type PublicPlayoffMatchesForExport = Readonly<{
  matches: ExportablePlayoffMatch[];
  tournamentName: string;
  categoryName: string | null;
}>;

type Params = Readonly<{
  tournamentPermalink: string;
  categoryPermalink: string;
}>;

/**
 * Retrieves every playoff match for a public tournament and category,
 * including the Oro and Plata groups, without pagination or filters.
 *
 * Matches are ordered by date and then by position, the same way as the admin
 * export. Matches without a date are placed at the end.
 *
 * @returns `null` when there is no playoff or no matches to export.
 */
export const getPublicPlayoffMatchesForExport = async ({
  tournamentPermalink,
  categoryPermalink,
}: Params): Promise<PublicPlayoffMatchesForExport | null> => {
  'use cache';

  cacheLife('days');
  cacheTag('public-playoff-matches');

  const playoffs = await prisma.playoff.findMany({
    where: {
      tournament: { permalink: tournamentPermalink },
      category: { permalink: categoryPermalink },
    },
    select: {
      tournament: {
        select: { name: true },
      },
      category: {
        select: { name: true },
      },
      matches: {
        select: {
          id: true,
          round: true,
          group: true,
          position: true,
          localScore: true,
          visitorScore: true,
          matchDate: true,
          status: true,
          field: {
            select: { name: true },
          },
          local: {
            select: { name: true },
          },
          visitor: {
            select: { name: true },
          },
          penaltyShootout: {
            select: {
              status: true,
              localGoals: true,
              visitorGoals: true,
            },
          },
        },
      },
    },
  });

  if (playoffs.length === 0) return null;

  const records = playoffs
    .flatMap((playoff) => playoff.matches)
    .sort((a, b) => {
      const aTime = a.matchDate?.getTime() ?? Number.POSITIVE_INFINITY;
      const bTime = b.matchDate?.getTime() ?? Number.POSITIVE_INFINITY;

      if (aTime !== bTime) return aTime - bTime;

      return a.position - b.position;
    });

  if (records.length === 0) return null;

  return {
    tournamentName: playoffs[0].tournament.name,
    categoryName: playoffs[0].category?.name ?? null,
    matches: records.map(toExportablePlayoffMatch),
  };
};
