import { buildExportHref } from '@/app/(public)/liguilla/(helpers)/build-export-href';
import { ROUTES } from '@/shared/constants/routes';

const tournament = 'copa-febrero';
const category = '2017';

const parseHref = (href: string): URL => new URL(href, 'http://localhost');

describe('Tests on public buildExportHref helper', () => {
  test('Should build the PDF export URL with tournament, category and format', () => {
    const url = parseHref(buildExportHref({ tournament, category, format: 'pdf' }));

    expect(url.pathname).toBe(ROUTES.PUBLIC_PLAYOFFS_EXPORT);
    expect(url.searchParams.get('format')).toBe('pdf');
    expect(url.searchParams.get('tournament')).toBe(tournament);
    expect(url.searchParams.get('category')).toBe(category);
    expect(Array.from(url.searchParams.keys())).toEqual([
      'format',
      'tournament',
      'category',
    ]);
  });

  test('Should build the CSV export URL with tournament, category and format', () => {
    const url = parseHref(buildExportHref({ tournament, category, format: 'csv' }));

    expect(url.pathname).toBe(ROUTES.PUBLIC_PLAYOFFS_EXPORT);
    expect(url.searchParams.get('format')).toBe('csv');
    expect(url.searchParams.get('tournament')).toBe(tournament);
    expect(url.searchParams.get('category')).toBe(category);
  });
});
