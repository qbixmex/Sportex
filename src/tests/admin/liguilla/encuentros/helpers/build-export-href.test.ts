import { buildExportHref } from '@/app/admin/liguilla/[playoff_id]/encuentros/(helpers)/build-export-href';
import { ROUTES } from '@/shared/constants/routes';
import { playoffId } from '../mocks/playoff.mock';

const parseHref = (href: string): URL => new URL(href, 'http://localhost');

describe('Tests on buildExportHref helper', () => {
  test('Should build the PDF export URL with the playoff id and format', () => {
    const url = parseHref(buildExportHref({ playoffId, format: 'pdf' }));

    expect(url.pathname).toBe(ROUTES.ADMIN_PLAYOFFS_MATCHES_EXPORT(playoffId));
    expect(url.searchParams.get('format')).toBe('pdf');
    expect(Array.from(url.searchParams.keys())).toEqual(['format']);
  });

  test('Should build the CSV export URL with the playoff id and format', () => {
    const url = parseHref(buildExportHref({ playoffId, format: 'csv' }));

    expect(url.pathname).toBe(ROUTES.ADMIN_PLAYOFFS_MATCHES_EXPORT(playoffId));
    expect(url.searchParams.get('format')).toBe('csv');
    expect(Array.from(url.searchParams.keys())).toEqual(['format']);
  });
});
