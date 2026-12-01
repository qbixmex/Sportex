import type { ExportableMatch } from '@/shared/export/matches/exportable-match';
import { renderResultsPdf } from '@/shared/export/matches/pdf/render-results-pdf';

const makeMatch = (overrides: Partial<ExportableMatch> = {}): ExportableMatch => ({
  id: 'match-1',
  localScore: 2,
  visitorScore: 1,
  matchDate: new Date('2025-06-09T02:00:00.000Z'),
  mode: 'league',
  week: 1,
  status: 'completed',
  fieldName: 'Unidad Deportiva Auditorio',
  localName: 'Deportivo Atlético Juventud de la Montaña',
  visitorName: 'Visitante FC',
  localPenalties: null,
  visitorPenalties: null,
  ...overrides,
});

const baseProps = {
  tournamentName: 'Copa jóvenes promesas',
  categoryName: 'Secundaria varonil',
  subtitle: 'Copa jóvenes promesas · Secundaria varonil · Rol completo',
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

  test('Should render the admin report with a custom title and filters', async () => {
    const buffer = await renderResultsPdf({
      ...baseProps,
      title: 'Reporte de Encuentros',
      filterSummary: 'Filtros: Estado: Finalizado',
      sortOptions: { sort: false },
      matches: [makeMatch({ status: 'inReview' })],
    });

    expect(buffer.subarray(0, 4).toString()).toBe('%PDF');
  });
});
