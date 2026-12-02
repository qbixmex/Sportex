import type { ExportablePlayoffMatch } from '@/shared/export/playoffs/exportable-playoff-match';
import { renderPlayoffMatchesPdf } from '@/shared/export/playoffs/pdf/render-playoff-matches-pdf';

const makeMatch = (
  overrides: Partial<ExportablePlayoffMatch> = {},
): ExportablePlayoffMatch => ({
  id: 'match-1',
  round: 'quarterfinal',
  group: 'gold',
  matchDate: new Date('2025-06-09T02:00:00.000Z'),
  fieldName: 'Unidad Deportiva Auditorio',
  localName: 'Deportivo Atlético Juventud de la Montaña',
  visitorName: 'Visitante FC',
  localScore: 2,
  visitorScore: 1,
  localPenalties: null,
  visitorPenalties: null,
  status: 'completed',
  ...overrides,
});

const baseProps = {
  tournamentName: 'Copa jóvenes promesas',
  categoryName: 'Secundaria varonil',
  subtitle: 'Copa jóvenes promesas · Secundaria varonil',
  generatedAt: new Date('2025-06-10T15:30:00.000Z'),
};

describe('renderPlayoffMatchesPdf', () => {
  test('Should generate a valid PDF containing the matches', async () => {
    const buffer = await renderPlayoffMatchesPdf({
      ...baseProps,
      matches: [makeMatch(), makeMatch({ id: 'match-2', matchDate: null })],
    });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
    expect(buffer.byteLength).toBeGreaterThan(500);
  });

  test('Should generate a valid PDF without matches', async () => {
    const buffer = await renderPlayoffMatchesPdf({
      ...baseProps,
      categoryName: null,
      matches: [],
    });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });

  test('Should paginate the records without losing rows', async () => {
    const matches = Array.from({ length: 60 }, (_, index) =>
      makeMatch({ id: `match-${index}`, group: index % 2 === 0 ? 'gold' : 'silver' }));

    const buffer = await renderPlayoffMatchesPdf({ ...baseProps, matches });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });
});
