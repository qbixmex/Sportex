import type { ExportableMatch } from '@/shared/export/matches/exportable-match';
import { buildCsv, CSV_COLUMNS } from '@/shared/export/matches/build-csv';

const makeMatch = (overrides: Partial<ExportableMatch> = {}): ExportableMatch => ({
  id: 'match-1',
  localScore: 2,
  visitorScore: 1,
  matchDate: new Date('2025-06-09T02:00:00.000Z'),
  mode: 'league',
  week: 1,
  status: 'completed',
  fieldName: 'Cancha 1',
  localName: 'Local FC',
  visitorName: 'Visitante FC',
  localPenalties: null,
  visitorPenalties: null,
  ...overrides,
});

const toRows = (csv: string): string[] => csv.replace(/^\uFEFF/, '').split('\r\n');

describe('buildCsv', () => {
  test('Should add a UTF-8 BOM and the header with a ";" separator', () => {
    const csv = buildCsv([makeMatch()]);
    const rows = toRows(csv);

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(rows[0]).toBe(CSV_COLUMNS.join(';'));
  });

  test('Should format the date and time for the Mexico time zone', () => {
    const rows = toRows(buildCsv([makeMatch()]));

    expect(rows[1]).toBe(
      '1;08/06/2025;20:00;Cancha 1;Local FC;2;;1;;Visitante FC;liga;Finalizado',
    );
  });

  test('Should include penalties when they exist', () => {
    const rows = toRows(
      buildCsv([
        makeMatch({
          localScore: 1,
          visitorScore: 1,
          localPenalties: 4,
          visitorPenalties: 3,
        }),
      ]),
    );

    expect(rows[1]).toContain(';1;4;1;3;');
  });

  test('Should use "No definida" and empty cells when data is missing', () => {
    const rows = toRows(
      buildCsv([
        makeMatch({
          week: null,
          matchDate: null,
          fieldName: null,
          localScore: null,
          visitorScore: null,
        }),
      ]),
    );

    expect(rows[1]).toBe(
      'Sin jornada;No definida;No definida;No definida;Local FC;;;;;Visitante FC;liga;Finalizado',
    );
  });

  test('Should translate the "inReview" status', () => {
    const rows = toRows(buildCsv([makeMatch({ status: 'inReview' })]));

    expect(rows[1].endsWith(';En Revisión')).toBe(true);
  });

  test('Should escape quotation marks and semicolons in names', () => {
    const rows = toRows(
      buildCsv([makeMatch({ localName: 'Real "Águila"; FC' })]),
    );

    expect(rows[1]).toContain('"Real ""Águila""; FC"');
  });

  test('Should neutralize Excel formula injection', () => {
    const rows = toRows(buildCsv([makeMatch({ localName: '=SUM(A1:A2)' })]));

    expect(rows[1]).toContain(";'=SUM(A1:A2);");
  });

  test('Should sort matches without a matchday first, then by matchday', () => {
    const rows = toRows(
      buildCsv([
        makeMatch({ id: 'week-3', week: 3 }),
        makeMatch({ id: 'week-1', week: 1 }),
        makeMatch({ id: 'no-week', week: null }),
      ]),
    );

    expect(rows.slice(1).filter(Boolean).map((row) => row.split(';')[0])).toEqual([
      'Sin jornada',
      '1',
      '3',
    ]);
  });

  test('Should keep the incoming order when sorting is disabled', () => {
    const rows = toRows(
      buildCsv(
        [
          makeMatch({ id: 'week-3', week: 3 }),
          makeMatch({ id: 'week-1', week: 1 }),
        ],
        { sort: false },
      ),
    );

    expect(rows.slice(1).filter(Boolean).map((row) => row.split(';')[0])).toEqual([
      '3',
      '1',
    ]);
  });

  test('Should return only the header when there are no matches', () => {
    const rows = toRows(buildCsv([]));

    expect(rows).toHaveLength(2);
    expect(rows[1]).toBe('');
  });
});
