import prisma from '@/lib/prisma';
import type { ExportablePlayoffMatch } from '@/shared/export/playoffs/exportable-playoff-match';
import { cacheLife, cacheTag } from 'next/cache';
import { toExportablePlayoffMatch } from '@/shared/export/playoffs/to-exportable-playoff-match';

export type PlayoffMatchesForExport = Readonly<{
  matches: ExportablePlayoffMatch[];
  tournamentName: string;
  categoryName: string | null;
}>;

/**
 * Retrieves every match of a playoff, without pagination or filters, ordered
 * the same way as the admin table.
 *
 * @returns `null` when the playoff does not exist.
 */
export const getPlayoffMatchesForExport = async (
  playoffId: string,
): Promise<PlayoffMatchesForExport | null> => {
  'use cache';

  cacheLife('days');
  cacheTag('admin-playoff-matches');

  const playoff = await prisma.playoff.findFirst({
    where: { id: playoffId },
    select: {
      tournament: {
        select: { name: true },
      },
      category: {
        select: { name: true },
      },
      matches: {
        orderBy: [
          { matchDate: 'asc' },
          { position: 'asc' },
        ],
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

  if (!playoff) return null;

  return {
    tournamentName: playoff.tournament.name,
    categoryName: playoff.category?.name ?? null,
    matches: playoff.matches.map(toExportablePlayoffMatch),
  };
};
