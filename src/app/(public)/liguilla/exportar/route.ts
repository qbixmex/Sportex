import { z } from 'zod';
import { buildExportFileName } from '@/shared/export/matches/build-file-name';
import { buildPlayoffCsv } from '@/shared/export/playoffs/build-playoff-csv';
import { renderPlayoffMatchesPdf } from '@/shared/export/playoffs/pdf/render-playoff-matches-pdf';
import { getPublicPlayoffMatchesForExport } from '../(queries)/get-public-playoff-matches-for-export';

const exportParamsSchema = z.object({
  format: z.enum(['pdf', 'csv']),
  tournament: z.string().min(1),
  category: z.string().min(1),
});

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);

  const parsed = exportParamsSchema.safeParse({
    format: searchParams.get('format') ?? undefined,
    tournament: searchParams.get('tournament') ?? '',
    category: searchParams.get('category') ?? '',
  });

  if (!parsed.success) {
    return Response.json(
      {
        error: 'Parámetros inválidos. Se requieren "format" (pdf|csv), "tournament" y "category".',
      },
      { status: 400 },
    );
  }

  const { format, tournament, category } = parsed.data;

  let result;

  try {
    result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink: tournament,
      categoryPermalink: category,
    });
  } catch (error) {
    console.error('[liguilla/exportar] No fue posible obtener los encuentros', error);

    return Response.json(
      { error: 'No fue posible obtener los encuentros. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }

  if (!result) {
    return Response.json(
      { error: 'No hay encuentros de liguilla para el torneo y categoría indicados.' },
      { status: 404 },
    );
  }

  const { matches, tournamentName, categoryName } = result;
  const generatedAt = new Date();

  const fileName = buildExportFileName({
    tournament: tournamentName,
    category: categoryName ?? category,
    formato: format,
    generatedAt,
  });

  const headers = {
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'Cache-Control': 'private, max-age=0, must-revalidate',
  };

  if (format === 'csv') {
    return new Response(buildPlayoffCsv(matches), {
      headers: {
        ...headers,
        'Content-Type': 'text/csv; charset=utf-8',
      },
    });
  }

  try {
    const pdf = await renderPlayoffMatchesPdf({
      matches,
      tournamentName,
      categoryName,
      subtitle: `${tournamentName} · ${categoryName ?? 'Sin categoría'}`,
      generatedAt,
    });

    return new Response(new Uint8Array(pdf), {
      headers: {
        ...headers,
        'Content-Type': 'application/pdf',
      },
    });
  } catch (error) {
    console.error('[liguilla/exportar] No fue posible generar el PDF', error);

    return Response.json(
      { error: 'No fue posible generar el PDF. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }
};
