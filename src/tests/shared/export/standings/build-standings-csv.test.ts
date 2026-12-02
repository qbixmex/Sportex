import type { ExportableStanding } from '@/shared/export/standings/exportable-standing';
import {
  buildStandingsCsv,
  STANDINGS_CSV_COLUMNS,
} from '@/shared/export/standings/build-standings-csv';

const makeStanding = (
  overrides: Partial<ExportableStanding> = {},
): ExportableStanding => ({
  id: 'standing-1',
  teamName: 'Cruz Azul',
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

const toRows = (csv: string): string[] => csv.replace(/^\uFEFF/, '').split('\r\n');

describe('buildStandingsCsv', () => {
  test('Should add a UTF-8 BOM and the header with a ";" separator', () => {
    const csv = buildStandingsCsv([makeStanding()]);
    const rows = toRows(csv);

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(rows[0]).toBe(STANDINGS_CSV_COLUMNS.join(';'));
  });

  test('Should export the standings values with the computed total points', () => {
    const rows = toRows(buildStandingsCsv([makeStanding()]));

    expect(rows[1]).toBe('1;Cruz Azul;2;1;1;0;4;2;2;4;1;5');
  });

  test('Should keep the incoming order and number the positions', () => {
    const rows = toRows(
      buildStandingsCsv([
        makeStanding({ id: 'first', teamName: 'Cruz Azul', points: 6, additionalPoints: 0 }),
        makeStanding({ id: 'second', teamName: 'Atlas', points: 4, additionalPoints: 1 }),
      ]),
    );

    expect(rows[1].split(';').slice(0, 2)).toEqual(['1', 'Cruz Azul']);
    expect(rows[2].split(';').slice(0, 2)).toEqual(['2', 'Atlas']);
    expect(rows[2].split(';')[11]).toBe('5');
  });

  test('Should escape quotation marks and semicolons in the team name', () => {
    const rows = toRows(
      buildStandingsCsv([makeStanding({ teamName: 'Real "Águila"; FC' })]),
    );

    expect(rows[1]).toContain('"Real ""Águila""; FC"');
  });

  test('Should neutralize Excel formula injection', () => {
    const rows = toRows(
      buildStandingsCsv([makeStanding({ teamName: '=SUM(A1:A2)' })]),
    );

    expect(rows[1]).toContain(";'=SUM(A1:A2);");
  });

  test('Should return only the header when there are no standings', () => {
    const rows = toRows(buildStandingsCsv([]));

    expect(rows).toHaveLength(2);
    expect(rows[1]).toBe('');
  });
});
