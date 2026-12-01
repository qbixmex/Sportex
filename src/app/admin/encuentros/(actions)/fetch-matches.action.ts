'use server';

import type { Prisma } from '@/generated/prisma/client';
import prisma from '@/lib/prisma';
import type { MATCH_MODE_TYPE, MATCH_STATUS_TYPE } from '@/shared/enums';
import type { Pagination } from '@/shared/interfaces';
import { cacheLife, cacheTag } from 'next/cache';
import {
  buildMatchesOrderBy,
  buildMatchesWhere,
  type SortWeek,
} from '../(queries)/build-matches-where';

type Options = Readonly<{
  tournamentId: string;
  categoryId: string;
  searchTerm: string;
  page?: number;
  take?: number;
  sortMatchDate?: 'asc' | 'desc';
  sortWeek?: SortWeek;
  status?: MATCH_STATUS_TYPE;
  mode?: MATCH_MODE_TYPE;
}>;

export type MATCH_TYPE = {
  id: string;
  localTeam: TEAM_TYPE;
  visitorTeam: TEAM_TYPE;
  localScore: number;
  visitorScore: number;
  status: MATCH_STATUS_TYPE;
  mode: MATCH_MODE_TYPE;
  week: number | null;
  matchDate: Date | null;
  penaltyShootout: PenaltyShootout | null;
};

type TEAM_TYPE = {
  id: string;
  name: string;
  permalink: string;
};

export type ResponseFetchAction = Promise<{
  ok: boolean;
  message: string;
  matches: MATCH_TYPE[];
  pagination: Pagination;
}>;

export type PenaltyShootout = {
  id: string;
  status: string;
  localGoals: number;
  visitorGoals: number;
  winnerTeamId: string | null;
};

export const fetchMatchesAction = async (options?: Options): ResponseFetchAction => {
  'use cache';

  cacheLife('days');
  cacheTag('admin-matches');

  const tournamentId = options?.tournamentId;
  const categoryId = options?.categoryId;
  let { page = 1, take = 12 } = options ?? {};
  const sortMatchDate = options?.sortMatchDate;
  const sortWeek = options?.sortWeek;
  const status = options?.status;
  const mode = options?.mode;

  // In case is an invalid number like (lorem)
  if (isNaN(page)) page = 1;
  if (isNaN(take)) take = 12;

  const whereCondition = buildMatchesWhere({
    tournamentId: tournamentId as string,
    categoryId: categoryId as string,
    searchTerm: options?.searchTerm,
    sortWeek,
    status,
    mode,
  });

  try {
    const selectMatch = {
      id: true,
      localScore: true,
      visitorScore: true,
      status: true,
      mode: true,
      week: true,
      matchDate: true,
      category: {
        select: {
          id: true,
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
          id: true,
          name: true,
          permalink: true,
        },
      },
      penaltyShootout: {
        select: {
          id: true,
          localGoals: true,
          visitorGoals: true,
          winnerTeamId: true,
          status: true,
        },
      },
    } satisfies Prisma.MatchSelect;

    const matches = await prisma.match.findMany({
      where: whereCondition,
      orderBy: buildMatchesOrderBy({ sortWeek, sortMatchDate }),
      take,
      skip: (page - 1) * take,
      select: selectMatch,
    });

    const totalCount = await prisma.match.count({ where: whereCondition });

    return {
      ok: true,
      message: 'Los encuentros fueron obtenidos correctamente',
      matches: matches.map((match) => ({
        id: match.id,
        localTeam: match.local,
        visitorTeam: match.visitor,
        localScore: match.localScore ?? 0,
        visitorScore: match.visitorScore ?? 0,
        status: match.status as MATCH_STATUS_TYPE,
        mode: match.mode,
        week: match.week,
        matchDate: match.matchDate,
        penaltyShootout: match.penaltyShootout,
      })),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCount / take),
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      console.log('Error al intentar obtener los encuentros');

      return {
        ok: false,
        message: error.message,
        matches: [],
        pagination: {
          currentPage: 0,
          totalPages: 0,
        },
      };
    }

    console.log(error);

    return {
      ok: false,
      message: 'Error inesperado al obtener los encuentros, revise los logs del servidor',
      matches: [],
      pagination: {
        currentPage: 0,
        totalPages: 0,
      },
    };
  }
};
