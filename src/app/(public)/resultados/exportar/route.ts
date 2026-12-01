import { z } from 'zod';
import { buildCsv } from '@/shared/export/matches/build-csv';
import { buildExportFileName } from '@/shared/export/matches/build-file-name';
import { renderResultsPdf } from '@/shared/export/matches/pdf/render-results-pdf';
import { getPublicMatches } from '../(queries)/get-public-matches';
import { toExportableMatch } from '../(helpers)/to-exportable-match';

const exportParamsSchema = z.object({
  formato: z.enum(['pdf', 'csv']),
  tournament: z.string().min(1),
  category: z.string().min(1),
  roles: z.enum(['complete', 'team']).catch('complete'),
  team: z.string().min(1).optional(),
});

export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);

  const parsed = exportParamsSchema.safeParse({
    formato: searchParams.get('formato') ?? undefined,
    tournament: searchParams.get('tournament') ?? '',
    category: searchParams.get('category') ?? '',
    roles: searchParams.get('roles') ?? undefined,
    team: searchParams.get('team') ?? undefined,
  });

  if (!parsed.success) {
    return Response.json(
      {
        error: 'Parámetros inválidos. Se requieren "formato" (pdf|csv), "tournament" y "category".',
      },
      { status: 400 },
    );
  }

  const { formato, tournament, category, roles, team } = parsed.data;

  if (roles === 'team' && !team) {
    return Response.json(
      { error: 'El rol por equipo requiere el parámetro "team".' },
      { status: 400 },
    );
  }

  let matches;

  try {
    matches = await getPublicMatches({
      tournamentPermalink: tournament,
      categoryPermalink: category,
      roles,
      teamPermalink: team,
    });
  } catch (error) {
    console.error('[resultados/exportar] No fue posible obtener los encuentros', error);

    return Response.json(
      { error: 'No fue posible obtener los encuentros. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }

  const tournamentName = matches[0]?.tournament.name ?? tournament;
  const categoryName = matches[0]?.category?.name ?? category;

  const teamMatch = team
    ? matches.find(
      (match) =>
        match.local.permalink === team || match.visitor.permalink === team,
    )
    : undefined;

  const teamName = !teamMatch
    ? undefined
    : teamMatch.local.permalink === team
      ? teamMatch.local.name
      : teamMatch.visitor.name;

  const roleLabel = roles === 'team' && teamName
    ? `Rol por equipo: ${teamName}`
    : 'Rol completo';

  const fileName = buildExportFileName({
    prefix: 'rol-de-juegos',
    tournament,
    category,
    extra: roles === 'team' ? team : undefined,
    formato,
  });

  const headers = {
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'Cache-Control': 'private, max-age=0, must-revalidate',
  };

  const exportMatches = matches.map(toExportableMatch);

  if (formato === 'csv') {
    return new Response(buildCsv(exportMatches), {
      headers: {
        ...headers,
        'Content-Type': 'text/csv; charset=utf-8',
      },
    });
  }

  try {
    const pdf = await renderResultsPdf({
      matches: exportMatches,
      tournamentName,
      categoryName,
      subtitle: `${tournamentName} · ${categoryName} · ${roleLabel}`,
      generatedAt: new Date(),
    });

    return new Response(new Uint8Array(pdf), {
      headers: {
        ...headers,
        'Content-Type': 'application/pdf',
      },
    });
  } catch (error) {
    console.error('[resultados/exportar] No fue posible generar el PDF', error);

    return Response.json(
      { error: 'No fue posible generar el PDF. Revisa los logs del servidor.' },
      { status: 500 },
    );
  }
};
