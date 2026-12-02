import { buildExportHref } from '@/app/(public)/estadisticas/(helpers)/build-export-href';
import { ROUTES } from '@/shared/constants/routes';

const tournament = 'copa-febrero';
const category = '2017';

const parseHref = (href: string): URL => new URL(href, 'http://localhost');

describe('Tests on public standings buildExportHref helper', () => {
  test('Should build the PDF export URL with tournament, category and format', () => {
    const url = parseHref(buildExportHref({ tournament, category, formato: 'pdf' }));

    expect(url.pathname).toBe(ROUTES.PUBLIC_STANDINGS_EXPORT);
    expect(url.searchParams.get('formato')).toBe('pdf');
    expect(url.searchParams.get('tournament')).toBe(tournament);
    expect(url.searchParams.get('category')).toBe(category);
    expect(Array.from(url.searchParams.keys())).toEqual([
      'formato',
      'tournament',
      'category',
    ]);
  });

  test('Should build the CSV export URL with tournament, category and format', () => {
    const url = parseHref(buildExportHref({ tournament, category, formato: 'csv' }));

    expect(url.pathname).toBe(ROUTES.PUBLIC_STANDINGS_EXPORT);
    expect(url.searchParams.get('formato')).toBe('csv');
    expect(url.searchParams.get('tournament')).toBe(tournament);
    expect(url.searchParams.get('category')).toBe(category);
  });
});
