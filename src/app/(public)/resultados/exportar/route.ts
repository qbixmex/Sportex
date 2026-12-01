import { formatInTimeZone } from 'date-fns-tz';
import { z } from 'zod';
import { slugify } from '@/lib/utils';
import { getPublicMatches } from '../(queries)/get-public-matches';
import { buildCsv } from '../(helpers)/build-csv';
import { renderResultsPdf } from '../(pdf)/render-results-pdf';

const TIME_ZONE = 'America/Mexico_City';

const exportParamsSchema = z.object({
  formato: z.enum(['pdf', 'csv']),
  tournament: z.string().min(1),
  category: z.string().min(1),
  roles: z.enum(['complete', 'team']).catch('complete'),
  team: z.string().min(1).optional(),
});

const buildFileName = ({
  tournament,
  category,
  roles,
  team,
  formato,
}: {
  tournament: string;
  category: string;
  roles: 'complete' | 'team';
  team?: string;
  formato: 'pdf' | 'csv';
}): string => {
  const dateStamp = formatInTimeZone(new Date(), TIME_ZONE, 'yyyyMMdd');

  const baseName = [
    'rol-de-juegos',
    tournament,
    category,
    roles === 'team' ? team : undefined,
    dateStamp,
  ]
    .filter((part): part is string => Boolean(part))
    .map((part) => slugify(part) || 'resultados')
    .join('-');

  return `${baseName}.${formato}`;
};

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

  const fileName = buildFileName({
    tournament,
    category,
    roles,
    team,
    formato,
  });

  const headers = {
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'Cache-Control': 'private, max-age=0, must-revalidate',
  };

  if (formato === 'csv') {
    return new Response(new TextEncoder().encode(buildCsv(matches)), {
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
      roles,
      teamName,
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
