import { z } from 'zod';
import { buildCsv } from '@/shared/export/matches/build-csv';
import { buildExportFileName } from '@/shared/export/matches/build-file-name';
import { renderResultsPdf } from '@/shared/export/matches/pdf/render-results-pdf';
import { getAdminMatchesForExport } from '../(queries)/get-admin-matches-for-export';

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
    result = await getAdminMatchesForExport({
      tournamentPermalink: tournament,
      categoryPermalink: category,
      sortWeek: 'asc',
      sortMatchDate: 'asc',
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
    tournament: tournamentName,
    category: categoryName,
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
