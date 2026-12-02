const { mockGetAdminStandingsForExport, mockRenderStandingsPdf } = vi.hoisted(() => ({
  mockGetAdminStandingsForExport: vi.fn(),
  mockRenderStandingsPdf: vi.fn(),
}));

vi.mock('@/app/admin/estadisticas/(queries)/get-admin-standings-for-export', () => ({
  getAdminStandingsForExport: (...args: unknown[]) =>
    mockGetAdminStandingsForExport(...args),
}));

vi.mock('@/shared/export/standings/pdf/render-standings-pdf', () => ({
  renderStandingsPdf: (...args: unknown[]) => mockRenderStandingsPdf(...args),
}));

import { GET } from '@/app/admin/estadisticas/exportar/route';

const BASE_URL = 'http://localhost/admin/estadisticas/exportar';

const buildRequest = (params: Record<string, string>): Request =>
  new Request(`${BASE_URL}?${new URLSearchParams(params).toString()}`);

const exportResult = {
  tournamentName: 'Liga de Prueba',
  categoryName: 'Sub-17',
  standings: [
    {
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
    },
  ],
};

const baseParams = {
  formato: 'csv',
  tournament: 'liga-de-prueba',
  category: 'sub-17',
};

describe('GET /admin/estadisticas/exportar', () => {
  beforeEach(() => {
    mockGetAdminStandingsForExport.mockResolvedValue(exportResult);
    mockRenderStandingsPdf.mockResolvedValue(Buffer.from('%PDF-1.4'));
  });

  test('Should return the standings as a CSV attachment', async () => {
    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Content-Disposition')).toContain('liga-de-prueba_sub-17_');
    expect(response.headers.get('Content-Disposition')).toContain('.csv');

    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xEF, 0xBB, 0xBF]);

    const body = new TextDecoder().decode(bytes);
    expect(body).toContain('Cruz Azul');
    expect(body).toContain(';4;1;5');
  });

  test('Should return the standings as a PDF attachment', async () => {
    const response = await GET(buildRequest({ ...baseParams, formato: 'pdf' }));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
    expect(response.headers.get('Content-Disposition')).toContain('.pdf');
    expect(mockRenderStandingsPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        tournamentName: 'Liga de Prueba',
        categoryName: 'Sub-17',
        subtitle: 'Liga de Prueba · Sub-17',
      }),
    );

    const pdfProps = mockRenderStandingsPdf.mock.calls[0][0];
    expect(pdfProps.standings).toHaveLength(1);
  });

  test('Should look up the standings using the tournament and category permalinks', async () => {
    await GET(buildRequest(baseParams));

    expect(mockGetAdminStandingsForExport).toHaveBeenCalledWith({
      tournamentPermalink: 'liga-de-prueba',
      categoryPermalink: 'sub-17',
    });
  });

  test('Should return 400 when the required params are missing', async () => {
    const response = await GET(buildRequest({ formato: 'csv', tournament: 'liga-de-prueba' }));

    expect(response.status).toBe(400);
    expect(mockGetAdminStandingsForExport).not.toHaveBeenCalled();
  });

  test('Should return 400 when the format is invalid', async () => {
    const response = await GET(buildRequest({ ...baseParams, formato: 'xlsx' }));

    expect(response.status).toBe(400);
  });

  test('Should return 404 when the tournament or category does not exist', async () => {
    mockGetAdminStandingsForExport.mockResolvedValue(null);

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(404);
  });

  test('Should return 404 when there are no standings to export', async () => {
    mockGetAdminStandingsForExport.mockResolvedValue({
      ...exportResult,
      standings: [],
    });

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(404);
  });

  test('Should return 500 when the query fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockGetAdminStandingsForExport.mockRejectedValue(new Error('db down'));

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(500);
  });

  test('Should return 500 when the PDF cannot be generated', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockRenderStandingsPdf.mockRejectedValue(new Error('pdf down'));

    const response = await GET(buildRequest({ ...baseParams, formato: 'pdf' }));

    expect(response.status).toBe(500);
  });
});
