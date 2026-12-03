import type { FC } from 'react';
import { redirect } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Link from 'next/link';
import {
  fetchStandingsAction,
  type TOURNAMENT_TYPE,
} from '@/app/(public)/estadisticas/(actions)/fetchStandingsAction';
import { TournamentData } from '@/shared/components/tournament-data';
import { ROUTES } from '@/shared/constants/routes';
import { ExportButtons } from './export-buttons';

type Props = {
  tournamentPermalink: string;
  categoryPermalink: string;
};

export const StandingsTable: FC<Props> = async ({
  tournamentPermalink,
  categoryPermalink,
}) => {
  const response = await fetchStandingsAction({
    tournamentPermalink,
    categoryPermalink,
  });

  if (!response.ok) {
    redirect(`${ROUTES.PUBLIC_STANDINGS}?error=${encodeURIComponent(response.message)}`);
  }

  if (response.standings.length === 0) {
    return (
      <div className="border-2 border-blue-500 py-5 rounded-lg">
        <p className="text-blue-500 font-bold text-center">
          Aún no hay estadísticas para este torneo
        </p>
      </div>
    );
  }

  return (
    <>
      <TournamentData
        tournament={response.tournament as TOURNAMENT_TYPE}
        teams={response.tournament?.teams ?? []}
        standings={response.standings.length > 0}
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 className="text-xl font-semibold text-emerald-700 dark:text-gray-200">
            Tabla de posiciones
          </h2>

          <ExportButtons
            tournament={tournamentPermalink}
            category={categoryPermalink}
          />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="dark:text-gray-400 text-center">Posición</TableHead>
              <TableHead className="dark:text-gray-400">Equipo</TableHead>
              <TableHead className="dark:text-gray-400 text-center">JJ</TableHead>
              <TableHead className="dark:text-gray-400 text-center">JG</TableHead>
              <TableHead className="dark:text-gray-400 text-center">JE</TableHead>
              <TableHead className="dark:text-gray-400 text-center">JP</TableHead>
              <TableHead className="dark:text-gray-400 text-center">GF</TableHead>
              <TableHead className="dark:text-gray-400 text-center">GC</TableHead>
              <TableHead className="dark:text-gray-400 text-center">DIF</TableHead>
              <TableHead className="dark:text-gray-400 text-center">PTS</TableHead>
              <TableHead className="dark:text-gray-400 text-center">PTA</TableHead>
              <TableHead className="dark:text-gray-400 text-center">PTT</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {response.standings.map((standing, index) => (
              <TableRow key={standing.team.id}>
                <TableCell className="text-center">{index + 1}</TableCell>
                <TableCell>
                  <Link
                    href={
                      ROUTES.PUBLIC_TEAMS_SHOW(standing.team.permalink) +
                      `?tournament=${tournamentPermalink}` +
                      `&category=${categoryPermalink}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold italic"
                  >
                    {standing.team.name}
                  </Link>
                </TableCell>
                <TableCell className="text-blue-500 text-center">{standing.matchesPlayed}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.wins}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.draws}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.losses}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.goalsFor}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.goalsAgainst}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.goalsDifference}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.points}</TableCell>
                <TableCell className="text-blue-500 text-center">{standing.additionalPoints}</TableCell>
                <TableCell className="text-blue-500 text-center">
                  {standing.points + standing.additionalPoints}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 mt-10 text-gray-500">
          <div>
            <div className="flex gap-5">
              <span className="font-bold">JJ</span>
              <span className="italic">Juegos Jugados</span>
            </div>
            <div className="flex gap-5">
              <span className="font-bold">JG</span>
              <span className="italic">Juegos Ganados</span>
            </div>
          </div>
          <div>
            <div className="flex gap-5">
              <span className="font-bold">JG</span>
              <span className="italic">Juegos Empatados</span>
            </div>
            <div className="flex gap-5">
              <span className="font-bold">JP</span>
              <span className="italic">Juegos Perdidos</span>
            </div>
          </div>
          <div>
            <div className="flex gap-5">
              <span className="font-bold">GF</span>
              <span className="italic">Goles a Favor</span>
            </div>
            <div className="flex gap-5">
              <span className="font-bold">GC</span>
              <span className="italic">Goles en Contra</span>
            </div>
          </div>
          <div>
            <div className="flex gap-5">
              <span className="font-bold">DIF</span>
              <span className="italic">Diferencia de Goles</span>
            </div>
            <div className="flex gap-5">
              <span className="font-bold">PTS</span>
              <span className="italic">Puntos</span>
            </div>
          </div>
          <div>
            <div className="flex gap-5">
              <span className="font-bold">PTA</span>
              <span className="italic">Puntos Adicionales</span>
            </div>
            <div className="flex gap-5">
              <span className="font-bold">PTT</span>
              <span className="italic">Puntos Totales</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
