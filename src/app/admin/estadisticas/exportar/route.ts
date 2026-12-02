import { z } from 'zod';
import { buildExportFileName } from '@/shared/export/matches/build-file-name';
import { buildStandingsCsv } from '@/shared/export/standings/build-standings-csv';
import { renderStandingsPdf } from '@/shared/export/standings/pdf/render-standings-pdf';
import { getAdminStandingsForExport } from '../(queries)/get-admin-standings-for-export';

const exportParamsSchema = z.object({
  formato: z.enum(['pdf', 'csv']),
  tournament: z.string().min(1),
  category: z.string().min(1),
});

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);

  const parsed = exportParamsSchema.safeParse({
    formato: searchParams.get('formato') ?? undefined,
    tournament: searchParams.get('tournament') ?? '',
    category: searchParams.get('category') ?? '',
  });

  if (!parsed.success) {
    return Response.json(
      {
        error: 'Parámetros inválidos. Se requieren "formato" (pdf|csv), "tournament" y "category".',
      },
      { status: 400 },
    );
  }

  const { formato, tournament, category } = parsed.data;

  let result;

  try {
    result = await getAdminStandingsForExport({
      tournamentPermalink: tournament,
      categoryPermalink: category,
    });
  } catch (error) {
    console.error(
      '[admin/estadisticas/exportar] No fue posible obtener la tabla de posiciones',
      error,
    );

    return Response.json(
      { error: 'No fue posible obtener la tabla de posiciones. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }

  if (!result || result.standings.length === 0) {
    return Response.json(
      { error: 'No hay estadísticas para el torneo y categoría indicados.' },
      { status: 404 },
    );
  }

  const { standings, tournamentName, categoryName } = result;
  const generatedAt = new Date();

  const fileName = buildExportFileName({
    tournament: tournamentName,
    category: categoryName,
    formato,
    generatedAt,
  });

  const headers = {
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'Cache-Control': 'private, max-age=0, must-revalidate',
  };

  if (formato === 'csv') {
    return new Response(buildStandingsCsv(standings), {
      headers: {
        ...headers,
        'Content-Type': 'text/csv; charset=utf-8',
      },
    });
  }

  try {
    const pdf = await renderStandingsPdf({
      standings,
      tournamentName,
      categoryName,
      subtitle: `${tournamentName} · ${categoryName}`,
      generatedAt,
    });

    return new Response(new Uint8Array(pdf), {
      headers: {
        ...headers,
        'Content-Type': 'application/pdf',
      },
    });
  } catch (error) {
    console.error('[admin/estadisticas/exportar] No fue posible generar el PDF', error);

    return Response.json(
      { error: 'No fue posible generar el PDF. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }
};
