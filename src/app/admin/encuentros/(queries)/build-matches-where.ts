import type { Prisma } from '@/generated/prisma/client';
import type { MATCH_MODE_TYPE, MATCH_STATUS_TYPE } from '@/shared/enums';
import { MATCH_STATUS } from '@/shared/enums';

export type SortWeek = `${number}` | 'asc' | 'desc' | 'unassigned';

export type MatchFilters = Readonly<{
  tournamentId: string;
  categoryId: string;
  searchTerm?: string;
  sortWeek?: SortWeek;
  status?: MATCH_STATUS_TYPE;
  mode?: MATCH_MODE_TYPE;
}>;

const STATUS_MAP: Record<string, MATCH_STATUS_TYPE> = {
  programado: MATCH_STATUS.SCHEDULED,
  'en progreso': MATCH_STATUS.IN_PROGRESS,
  finalizado: MATCH_STATUS.COMPLETED,
  pospuesto: MATCH_STATUS.POST_POSED,
  cancelado: MATCH_STATUS.CANCELED,
};

const isSpecificWeek = (sortWeek: SortWeek | undefined): boolean =>
  sortWeek !== undefined && !isNaN(Number(sortWeek));

/**
 * Builds the `where` clause for the admin matches list, including the search
 * term, the week filter, the status and the mode.
 *
 * Shared by the paginated table and the export endpoint so both show the same rows.
 */
export const buildMatchesWhere = ({
  tournamentId,
  categoryId,
  searchTerm,
  sortWeek,
  status,
  mode,
}: MatchFilters): Prisma.MatchWhereInput => {
  const whereCondition: Prisma.MatchWhereInput = {
    tournamentId,
    categoryId,
    week: sortWeek === 'unassigned'
      ? null
      : isSpecificWeek(sortWeek)
        ? Number(sortWeek)
        : undefined,
    status,
    mode,
  };

  if (!searchTerm) return whereCondition;

  const weekNumber = parseInt(searchTerm, 10);

  if (searchTerm.includes('vs')) {
    const segments = searchTerm.split('vs');
    const localTeam = segments[0].trim().toLowerCase();
    const visitorTeam = segments[1].trim().toLowerCase();

    whereCondition.AND = [
      {
        local: {
          is: { name: { contains: localTeam, mode: 'insensitive' } },
        },
      },
      {
        visitor: {
          is: { name: { contains: visitorTeam, mode: 'insensitive' } },
        },
      },
    ];

    return whereCondition;
  }

  whereCondition.OR = [
    { // Search by local team name
      local: { name: { contains: searchTerm, mode: 'insensitive' } },
    },
    { // Search by visitor team name
      visitor: { name: { contains: searchTerm, mode: 'insensitive' } },
    },
  ];

  // If the search term is a valid number, add the condition to search by week.
  if (!isNaN(weekNumber)) {
    whereCondition.OR.push({
      week: { equals: weekNumber },
    });
  }

  // Search by status in Spanish
  const statusFilter = STATUS_MAP[searchTerm.toLowerCase()];

  if (statusFilter) {
    whereCondition.OR.push({ status: { equals: statusFilter } });
  }

  return whereCondition;
};

/**
 * Builds the `orderBy` clause for the admin matches list.
 */
export const buildMatchesOrderBy = ({
  sortWeek,
  sortMatchDate,
}: Readonly<{
  sortWeek?: SortWeek;
  sortMatchDate?: 'asc' | 'desc';
}>): Prisma.MatchOrderByWithRelationInput[] => [
  {
    week: sortWeek === 'unassigned'
      ? undefined
      : (
        isNaN(parseInt(sortWeek as string))
          ? sortWeek as 'asc' | 'desc'
          : undefined
      ),
  },
  { matchDate: sortMatchDate },
];
