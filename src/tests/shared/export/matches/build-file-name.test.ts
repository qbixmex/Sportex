import { buildExportFileName } from '@/shared/export/matches/build-file-name';

describe('buildExportFileName', () => {
  test('Should build the file name with tournament, category, date and 12-hour time', () => {
    const fileName = buildExportFileName({
      tournament: 'Torneo de verano',
      category: 'secundaria-varonil',
      formato: 'pdf',
      generatedAt: new Date('2026-12-01T20:56:00.000Z'),
    });

    expect(fileName).toBe(
      'torneo-de-verano_secundaria-varonil_1-diciembre-2026_2:56_p.m.pdf',
    );
  });

  test('Should use the a.m suffix before noon and the requested extension', () => {
    const fileName = buildExportFileName({
      tournament: 'Copa',
      category: 'Varonil',
      formato: 'csv',
      generatedAt: new Date('2026-02-01T16:05:00.000Z'),
    });

    expect(fileName).toBe('copa_varonil_1-febrero-2026_10:05_a.m.csv');
  });
});
