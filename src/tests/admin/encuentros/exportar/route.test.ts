const { mockGetAdminMatchesForExport, mockRenderResultsPdf } = vi.hoisted(() => ({
  mockGetAdminMatchesForExport: vi.fn(),
  mockRenderResultsPdf: vi.fn(),
}));

vi.mock('@/app/admin/encuentros/(queries)/get-admin-matches-for-export', () => ({
  getAdminMatchesForExport: (...args: unknown[]) => mockGetAdminMatchesForExport(...args),
}));

vi.mock('@/shared/export/matches/pdf/render-results-pdf', () => ({
  renderResultsPdf: (...args: unknown[]) => mockRenderResultsPdf(...args),
}));

import { GET } from '@/app/admin/encuentros/exportar/route';
import { MATCH_MODE, MATCH_STATUS } from '@/shared/enums';

const BASE_URL = 'http://localhost/admin/encuentros/exportar';

const buildRequest = (params: Record<string, string>): Request =>
  new Request(`${BASE_URL}?${new URLSearchParams(params).toString()}`);

const exportResult = {
  tournamentName: 'Copa Febrero',
  categoryName: '2017',
  matches: [
    {
      id: 'match-1',
      week: 1,
      matchDate: new Date('2025-06-09T02:00:00.000Z'),
      fieldName: 'Cancha 1',
      localName: 'Chivas',
      visitorName: 'Atlas',
      localScore: 2,
      visitorScore: 1,
      localPenalties: null,
      visitorPenalties: null,
      mode: MATCH_MODE.LEAGUE,
      status: MATCH_STATUS.COMPLETED,
    },
  ],
};

const baseParams = {
  formato: 'csv',
  tournament: 'copa-febrero',
  category: '2017',
};

describe('GET /admin/encuentros/exportar', () => {
  beforeEach(() => {
    mockGetAdminMatchesForExport.mockResolvedValue(exportResult);
    mockRenderResultsPdf.mockResolvedValue(Buffer.from('%PDF-1.4'));
  });

  test('Should return every match as a CSV attachment', async () => {
    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Content-Disposition')).toContain('copa-febrero_2017_');
    expect(response.headers.get('Content-Disposition')).toContain('.csv');

    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xEF, 0xBB, 0xBF]);

    const body = new TextDecoder().decode(bytes);
    expect(body).toContain('Jornada;Fecha;Hora;Sede');
    expect(body).toContain('Chivas');
  });

  test('Should return every match as a PDF attachment', async () => {
    const response = await GET(buildRequest({ ...baseParams, formato: 'pdf' }));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
    expect(response.headers.get('Content-Disposition')).toContain('.pdf');
    expect(mockRenderResultsPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        tournamentName: 'Copa Febrero',
        categoryName: '2017',
        title: 'Reporte de Encuentros',
        sortOptions: { sort: false },
      }),
    );

    const pdfProps = mockRenderResultsPdf.mock.calls[0][0];
    expect(pdfProps).not.toHaveProperty('filterSummary');
  });

  test('Should ignore the filters and export every match', async () => {
    await GET(buildRequest({
      ...baseParams,
      query: 'chivas',
      status: MATCH_STATUS.COMPLETED,
      mode: MATCH_MODE.LEAGUE,
      'sort-week': '3',
      'sort-match-date': 'desc',
    }));

    expect(mockGetAdminMatchesForExport).toHaveBeenCalledWith({
      tournamentPermalink: 'copa-febrero',
      categoryPermalink: '2017',
      sortWeek: 'asc',
      sortMatchDate: 'asc',
    });
  });

  test('Should return 400 when the required params are missing', async () => {
    const response = await GET(buildRequest({ formato: 'csv', tournament: 'copa-febrero' }));

    expect(response.status).toBe(400);
    expect(mockGetAdminMatchesForExport).not.toHaveBeenCalled();
  });

  test('Should return 400 when the format is invalid', async () => {
    const response = await GET(buildRequest({ ...baseParams, formato: 'xlsx' }));

    expect(response.status).toBe(400);
  });

  test('Should return 404 when the tournament or the category does not exist', async () => {
    mockGetAdminMatchesForExport.mockResolvedValue(null);

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(404);
  });

  test('Should return 500 when the query fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockGetAdminMatchesForExport.mockRejectedValue(new Error('db down'));

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(500);
  });
});
