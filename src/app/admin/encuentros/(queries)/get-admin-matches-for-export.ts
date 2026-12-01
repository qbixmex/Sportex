import prisma from '@/lib/prisma';
import type { MATCH_MODE_TYPE, MATCH_STATUS_TYPE } from '@/shared/enums';
import type { ExportableMatch } from '@/shared/export/matches/exportable-match';
import { cacheLife, cacheTag } from 'next/cache';
import {
  buildMatchesOrderBy,
  buildMatchesWhere,
  type SortWeek,
} from './build-matches-where';

type Params = Readonly<{
  tournamentPermalink: string;
  categoryPermalink: string;
  searchTerm?: string;
  status?: MATCH_STATUS_TYPE;
  mode?: MATCH_MODE_TYPE;
  sortWeek?: SortWeek;
  sortMatchDate?: 'asc' | 'desc';
}>;

export type AdminMatchesForExport = Readonly<{
  matches: ExportableMatch[];
  tournamentName: string;
  categoryName: string;
}>;

/**
 * Retrieves every match that matches the admin filters, without pagination.
 *
 * It reuses the same `where`/`orderBy` builders as the paginated table, so the
 * exported file always contains the rows the admin is currently looking at.
 *
 * @returns `null` when the tournament or the category does not exist.
 */
export const getAdminMatchesForExport = async ({
  tournamentPermalink,
  categoryPermalink,
  searchTerm,
  status,
  mode,
  sortWeek,
  sortMatchDate,
}: Params): Promise<AdminMatchesForExport | null> => {
  'use cache';

  cacheLife('days');
  cacheTag('admin-matches');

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

  const matches = await prisma.match.findMany({
    where: buildMatchesWhere({
      tournamentId: tournament.id,
      categoryId: category.id,
      searchTerm,
      sortWeek,
      status,
      mode,
    }),
    orderBy: buildMatchesOrderBy({ sortWeek, sortMatchDate }),
    select: {
      id: true,
      localScore: true,
      visitorScore: true,
      matchDate: true,
      mode: true,
      week: true,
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
        select: { localGoals: true, visitorGoals: true },
      },
    },
  });

  return {
    tournamentName: tournament.name,
    categoryName: category.name,
    matches: matches.map((match) => ({
      id: match.id,
      week: match.week,
      matchDate: match.matchDate,
      fieldName: match.field?.name ?? null,
      localName: match.local.name,
      visitorName: match.visitor.name,
      localScore: match.localScore,
      visitorScore: match.visitorScore,
      localPenalties: match.penaltyShootout?.localGoals ?? null,
      visitorPenalties: match.penaltyShootout?.visitorGoals ?? null,
      mode: match.mode,
      status: match.status as MATCH_STATUS_TYPE,
    })),
  };
};
