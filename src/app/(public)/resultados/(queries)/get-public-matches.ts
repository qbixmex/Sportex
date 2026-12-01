import prisma from '@/lib/prisma';
import type { MATCH_MODE_TYPE } from '@/shared/enums';
import { cacheLife, cacheTag } from 'next/cache';

export type MATCH_TYPE = {
  id: string;
  localScore: number | null;
  visitorScore: number | null;
  matchDate: Date | null;
  mode: MATCH_MODE_TYPE;
  week: number | null;
  status: string;
  field: {
    id: string;
    name: string;
  } | null;
  tournament: {
    name: string;
    permalink: string;
  };
  category: {
    name: string;
    permalink: string;
  } | null;
  local: {
    name: string;
    permalink: string;
  };
  visitor: {
    name: string;
    permalink: string;
  };
  penaltyShootout: {
    localGoals: number;
    visitorGoals: number;
  } | null;
};

/**
 * Retrieves the matches for a tournament and category,
 * respecting the filters applied on the public results page.
 * The response is shared with the cache used by `fetchPublicResultsAction`,
 * allowing both consumers to reuse the same entry.
 */
export const getPublicMatches = async ({
  tournamentPermalink,
  categoryPermalink,
  roles,
  teamPermalink,
}: {
  tournamentPermalink: string;
  categoryPermalink: string;
  roles?: string;
  teamPermalink?: string;
}): Promise<MATCH_TYPE[]> => {
  'use cache';

  cacheLife('max');
  cacheTag('public-results');

  return prisma.match.findMany({
    where: {
      tournament: { permalink: tournamentPermalink },
      category: { permalink: categoryPermalink },
      ...(roles === 'team' && teamPermalink
        ? {
          OR: [
            { local: { permalink: teamPermalink } },
            { visitor: { permalink: teamPermalink } },
          ],
        }
        : {}),
    },
    select: {
      id: true,
      localScore: true,
      visitorScore: true,
      matchDate: true,
      mode: true,
      week: true,
      status: true,
      field: {
        select: {
          id: true,
          name: true,
        },
      },
      tournament: {
        select: {
          name: true,
          permalink: true,
        },
      },
      category: {
        select: {
          name: true,
          permalink: true,
        },
      },
      local: {
        select: {
          id: true,
          name: true,
          permalink: true,
        },
      },
      visitor: {
        select: {
          name: true,
          permalink: true,
        },
      },
      penaltyShootout: {
        select: {
          localGoals: true,
          visitorGoals: true,
        },
      },
    },
    orderBy: { week: 'asc' },
  });
};
