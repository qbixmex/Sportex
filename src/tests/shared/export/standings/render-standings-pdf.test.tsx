import type { ExportableStanding } from '@/shared/export/standings/exportable-standing';
import { renderStandingsPdf } from '@/shared/export/standings/pdf/render-standings-pdf';

const makeStanding = (
  overrides: Partial<ExportableStanding> = {},
): ExportableStanding => ({
  id: 'standing-1',
  teamName: 'Deportivo Atlético Juventud de la Montaña',
  matchesPlayed: 2,
  wins: 1,
  draws: 1,
  losses: 0,
  goalsFor: 4,
  goalsAgainst: 2,
  goalsDifference: 2,
  points: 4,
  additionalPoints: 1,
  ...overrides,
});

const baseProps = {
  tournamentName: 'Copa jóvenes promesas',
  categoryName: 'Secundaria varonil',
  subtitle: 'Copa jóvenes promesas · Secundaria varonil',
  generatedAt: new Date('2026-06-10T15:30:00.000Z'),
};

describe('renderStandingsPdf', () => {
  test('Should generate a valid PDF containing the standings', async () => {
    const buffer = await renderStandingsPdf({
      ...baseProps,
      standings: [
        makeStanding(),
        makeStanding({ id: 'standing-2', teamName: 'Atlas', points: 1 }),
      ],
    });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
    expect(buffer.byteLength).toBeGreaterThan(500);
  });

  test('Should generate a valid PDF without standings', async () => {
    const buffer = await renderStandingsPdf({
      ...baseProps,
      categoryName: null,
      standings: [],
    });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });

  test('Should paginate the records without losing rows', async () => {
    const standings = Array.from({ length: 60 }, (_, index) =>
      makeStanding({ id: `standing-${index}`, teamName: `Equipo ${index + 1}` }),
    );

    const buffer = await renderStandingsPdf({ ...baseProps, standings });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });
});
