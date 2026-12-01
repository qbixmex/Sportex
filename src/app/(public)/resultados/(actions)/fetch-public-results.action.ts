'use server';

import { getPublicMatches, type MATCH_TYPE } from '../(queries)/get-public-matches';

export type ResponseAction = Promise<{
  ok: boolean;
  message: string;
  matches: MATCH_TYPE[];
}>;

export const fetchPublicResultsAction = async ({
  tournamentPermalink,
  categoryPermalink,
  roles,
  teamPermalink,
}: {
  tournamentPermalink: string,
  categoryPermalink: string,
  roles?: string,
  teamPermalink?: string,
}): ResponseAction => {
  try {
    const matches = await getPublicMatches({
      tournamentPermalink,
      categoryPermalink,
      roles,
      teamPermalink,
    });

    if (!matches) {
      return {
        ok: false,
        message: `No se encontraron encuentros en el torneo [${tournamentPermalink}]`,
        matches: [],
      };
    }

    return {
      ok: true,
      message: 'Los encuentros fueron obtenidos correctamente',
      matches,
    };
  } catch (error) {
    if (error instanceof Error) {
      console.log('Error al intentar obtener los encuentros');
      return {
        ok: false,
        message: error.message,
        matches: [],
      };
    }
    console.log(error);
    return {
      ok: false,
      message: 'Error inesperado al obtener los encuentros, revise los logs del servidor',
      matches: [],
    };
  }
};
