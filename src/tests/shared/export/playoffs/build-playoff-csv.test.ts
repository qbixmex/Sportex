import type { ExportablePlayoffMatch } from '@/shared/export/playoffs/exportable-playoff-match';
import {
  buildPlayoffCsv,
  PLAYOFF_CSV_COLUMNS,
} from '@/shared/export/playoffs/build-playoff-csv';

const makeMatch = (
  overrides: Partial<ExportablePlayoffMatch> = {},
): ExportablePlayoffMatch => ({
  id: 'match-1',
  round: 'quarterfinal',
  group: 'gold',
  matchDate: new Date('2025-06-09T02:00:00.000Z'),
  fieldName: 'Cancha 1',
  localName: 'Local FC',
  visitorName: 'Visitante FC',
  localScore: 2,
  visitorScore: 1,
  localPenalties: null,
  visitorPenalties: null,
  status: 'completed',
  ...overrides,
});

const toRows = (csv: string): string[] => csv.replace(/^\uFEFF/, '').split('\r\n');

describe('buildPlayoffCsv', () => {
  test('Should add a UTF-8 BOM and the header with a ";" separator', () => {
    const csv = buildPlayoffCsv([makeMatch()]);
    const rows = toRows(csv);

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(rows[0]).toBe(PLAYOFF_CSV_COLUMNS.join(';'));
  });

  test('Should format the round, group, date and time', () => {
    const rows = toRows(buildPlayoffCsv([makeMatch()]));

    expect(rows[1]).toBe(
      'Cuartos de final;Oro;08/06/2025;20:00;Cancha 1;Local FC;2;;1;;Visitante FC;Finalizado',
    );
  });

  test('Should translate the "general" and "silver" groups', () => {
    const rows = toRows(
      buildPlayoffCsv([
        makeMatch({ id: 'general', group: 'general' }),
        makeMatch({ id: 'silver', group: 'silver' }),
      ]),
    );

    expect(rows[1].split(';')[1]).toBe('General');
    expect(rows[2].split(';')[1]).toBe('Plata');
  });

  test('Should include penalties when they exist', () => {
    const rows = toRows(
      buildPlayoffCsv([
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
      buildPlayoffCsv([
        makeMatch({
          matchDate: null,
          fieldName: null,
          localScore: null,
          visitorScore: null,
        }),
      ]),
    );

    expect(rows[1]).toBe(
      'Cuartos de final;Oro;No definida;No definida;No definida;Local FC;;;;;Visitante FC;Finalizado',
    );
  });

  test('Should escape quotation marks and semicolons in names', () => {
    const rows = toRows(
      buildPlayoffCsv([makeMatch({ localName: 'Real "Águila"; FC' })]),
    );

    expect(rows[1]).toContain('"Real ""Águila""; FC"');
  });

  test('Should neutralize Excel formula injection', () => {
    const rows = toRows(
      buildPlayoffCsv([makeMatch({ localName: '=SUM(A1:A2)' })]),
    );

    expect(rows[1]).toContain(";'=SUM(A1:A2);");
  });

  test('Should keep the incoming order', () => {
    const rows = toRows(
      buildPlayoffCsv([
        makeMatch({ id: 'second', round: 'final' }),
        makeMatch({ id: 'first', round: 'quarterfinal' }),
      ]),
    );

    expect(rows[1].split(';')[0]).toBe('Final');
    expect(rows[2].split(';')[0]).toBe('Cuartos de final');
  });

  test('Should return only the header when there are no matches', () => {
    const rows = toRows(buildPlayoffCsv([]));

    expect(rows).toHaveLength(2);
    expect(rows[1]).toBe('');
  });
});
