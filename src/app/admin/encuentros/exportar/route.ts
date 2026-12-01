import { z } from 'zod';
import { getMatchMode } from '@/lib/utils';
import { MATCH_MODE, MATCH_STATUS } from '@/shared/enums';
import type { MATCH_MODE_TYPE, MATCH_STATUS_TYPE } from '@/shared/enums';
import { buildCsv } from '@/shared/export/matches/build-csv';
import { buildExportFileName } from '@/shared/export/matches/build-file-name';
import { getExportStatusLabel } from '@/shared/export/matches/match-status-label';
import { renderResultsPdf } from '@/shared/export/matches/pdf/render-results-pdf';
import { getAdminMatchesForExport } from '../(queries)/get-admin-matches-for-export';

const exportParamsSchema = z.object({
  formato: z.enum(['pdf', 'csv']),
  tournament: z.string().min(1),
  category: z.string().min(1),
  query: z.string().trim().min(1).optional().catch(undefined),
  status: z.enum([
    MATCH_STATUS.SCHEDULED,
    MATCH_STATUS.IN_PROGRESS,
    MATCH_STATUS.IN_REVIEW,
    MATCH_STATUS.COMPLETED,
    MATCH_STATUS.POST_POSED,
    MATCH_STATUS.CANCELED,
  ]).optional().catch(undefined),
  mode: z.enum([MATCH_MODE.LEAGUE, MATCH_MODE.FRIENDLY])
    .optional()
    .catch(undefined),
  'sort-week': z.string()
    .regex(/^(asc|desc|unassigned|\d+)$/)
    .optional()
    .catch(undefined),
  'sort-match-date': z.enum(['asc', 'desc']).optional().catch(undefined),
});

const capitalize = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

const buildFilterSummary = ({
  query,
  status,
  mode,
  sortWeek,
  sortMatchDate,
}: {
  query?: string;
  status?: MATCH_STATUS_TYPE;
  mode?: MATCH_MODE_TYPE;
  sortWeek?: string;
  sortMatchDate?: 'asc' | 'desc';
}): string | undefined => {
  const parts: string[] = [];

  if (query) parts.push(`Búsqueda: "${query}"`);
  if (status) parts.push(`Estado: ${getExportStatusLabel(status)}`);
  if (mode) parts.push(`Modalidad: ${capitalize(getMatchMode(mode) ?? '')}`);
  if (sortWeek === 'unassigned') parts.push('Jornada: sin asignar');
  else if (sortWeek && /^\d+$/.test(sortWeek)) parts.push(`Jornada: ${sortWeek}`);
  else if (sortWeek === 'asc' || sortWeek === 'desc') {
    parts.push(`Orden por jornada: ${sortWeek === 'asc' ? 'ascendente' : 'descendente'}`);
  }

  if (sortMatchDate) {
    parts.push(`Orden por fecha: ${sortMatchDate === 'asc' ? 'ascendente' : 'descendente'}`);
  }

  return parts.length > 0 ? `Filtros aplicados · ${parts.join(' · ')}` : undefined;
};

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);

  const parsed = exportParamsSchema.safeParse({
    formato: searchParams.get('formato') ?? undefined,
    tournament: searchParams.get('tournament') ?? '',
    category: searchParams.get('category') ?? '',
    query: searchParams.get('query') ?? undefined,
    status: searchParams.get('status') ?? undefined,
    mode: searchParams.get('mode') ?? undefined,
    'sort-week': searchParams.get('sort-week') ?? undefined,
    'sort-match-date': searchParams.get('sort-match-date') ?? undefined,
  });

  if (!parsed.success) {
    return Response.json(
      {
        error: 'Parámetros inválidos. Se requieren "formato" (pdf|csv), "tournament" y "category".',
      },
      { status: 400 },
    );
  }

  const {
    formato,
    tournament,
    category,
    query,
    status,
    mode,
    'sort-week': sortWeek,
    'sort-match-date': sortMatchDate,
  } = parsed.data;

  let result;

  try {
    result = await getAdminMatchesForExport({
      tournamentPermalink: tournament,
      categoryPermalink: category,
      searchTerm: query,
      status,
      mode,
      sortWeek: sortWeek as `${number}` | 'asc' | 'desc' | 'unassigned' | undefined,
      sortMatchDate: sortMatchDate ?? 'asc',
    });
  } catch (error) {
    console.error('[admin/encuentros/exportar] No fue posible obtener los encuentros', error);

    return Response.json(
      { error: 'No fue posible obtener los encuentros. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }

  if (!result) {
    return Response.json(
      { error: 'El torneo o la categoría no existen.' },
      { status: 404 },
    );
  }

  const { matches, tournamentName, categoryName } = result;

  const fileName = buildExportFileName({
    prefix: 'encuentros',
    tournament,
    category,
    formato,
  });

  const headers = {
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'Cache-Control': 'private, max-age=0, must-revalidate',
  };

  if (formato === 'csv') {
    return new Response(buildCsv(matches, { sort: false }), {
      headers: {
        ...headers,
        'Content-Type': 'text/csv; charset=utf-8',
      },
    });
  }

  try {
    const pdf = await renderResultsPdf({
      matches,
      tournamentName,
      categoryName,
      title: 'Reporte de Encuentros',
      subtitle: `${tournamentName} · ${categoryName}`,
      filterSummary: buildFilterSummary({ query, status, mode, sortWeek, sortMatchDate }),
      sortOptions: { sort: false },
      generatedAt: new Date(),
    });

    return new Response(new Uint8Array(pdf), {
      headers: {
        ...headers,
        'Content-Type': 'application/pdf',
      },
    });
  } catch (error) {
    console.error('[admin/encuentros/exportar] No fue posible generar el PDF', error);

    return Response.json(
      { error: 'No fue posible generar el PDF. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }
};
