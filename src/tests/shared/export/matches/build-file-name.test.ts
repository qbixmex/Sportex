import { buildExportFileName } from '@/shared/export/matches/build-file-name';

describe('buildExportFileName', () => {
  test('Should slug the parts and append the date stamp', () => {
    const fileName = buildExportFileName({
      prefix: 'rol-de-juegos',
      tournament: 'Torneo Febrero Junio 2026',
      category: '2017',
      formato: 'pdf',
      generatedAt: new Date('2026-02-01T12:00:00.000Z'),
    });

    expect(fileName).toBe('rol-de-juegos-torneo-febrero-junio-2026-2017-20260201.pdf');
  });

  test('Should include the extra part and the requested extension', () => {
    const fileName = buildExportFileName({
      prefix: 'encuentros',
      tournament: 'Copa',
      category: 'Varonil',
      extra: 'Lobos Jalisco',
      formato: 'csv',
      generatedAt: new Date('2026-02-01T12:00:00.000Z'),
    });

    expect(fileName).toBe('encuentros-copa-varonil-lobos-jalisco-20260201.csv');
  });
});
