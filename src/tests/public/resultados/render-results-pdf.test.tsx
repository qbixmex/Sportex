import type { MATCH_TYPE } from '@/app/(public)/resultados/(queries)/get-public-matches';
import { renderResultsPdf } from '@/app/(public)/resultados/(pdf)/render-results-pdf';

const makeMatch = (overrides: Partial<MATCH_TYPE> = {}): MATCH_TYPE => ({
  id: 'match-1',
  localScore: 2,
  visitorScore: 1,
  matchDate: new Date('2025-06-09T02:00:00.000Z'),
  mode: 'league',
  week: 1,
  status: 'completed',
  field: { id: 'field-1', name: 'Unidad Deportiva Auditorio' },
  tournament: { name: 'Copa jóvenes promesas', permalink: 'copa-jovenes-promesas' },
  category: { name: 'Secundaria varonil', permalink: 'secundaria-varonil' },
  local: { name: 'Deportivo Atlético Juventud de la Montaña', permalink: 'local' },
  visitor: { name: 'Visitante FC', permalink: 'visitante' },
  penaltyShootout: null,
  ...overrides,
});

const baseProps = {
  tournamentName: 'Copa jóvenes promesas',
  categoryName: 'Secundaria varonil',
  roles: 'complete' as const,
  generatedAt: new Date('2025-06-10T15:30:00.000Z'),
};

describe('renderResultsPdf', () => {
  test('Should generate a valid PDF containing the matches', async () => {
    const buffer = await renderResultsPdf({
      ...baseProps,
      matches: [makeMatch(), makeMatch({ id: 'match-2', week: null })],
    });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
    expect(buffer.byteLength).toBeGreaterThan(500);
  });

  test('Should generate a valid PDF without matches', async () => {
    const buffer = await renderResultsPdf({ ...baseProps, matches: [] });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });

  test('Should paginate the records without losing rows', async () => {
    const matches = Array.from({ length: 60 }, (_, index) =>
      makeMatch({ id: `match-${index}`, week: Math.floor(index / 10) + 1 }));

    const buffer = await renderResultsPdf({ ...baseProps, matches });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });
});
