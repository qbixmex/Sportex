const { mockGetPublicStandingsForExport, mockRenderStandingsPdf } = vi.hoisted(() => ({
  mockGetPublicStandingsForExport: vi.fn(),
  mockRenderStandingsPdf: vi.fn(),
}));

vi.mock('@/app/(public)/estadisticas/(queries)/get-public-standings-for-export', () => ({
  getPublicStandingsForExport: (...args: unknown[]) =>
    mockGetPublicStandingsForExport(...args),
}));

vi.mock('@/shared/export/standings/pdf/render-standings-pdf', () => ({
  renderStandingsPdf: (...args: unknown[]) => mockRenderStandingsPdf(...args),
}));

import { GET } from '@/app/(public)/estadisticas/exportar/route';

const BASE_URL = 'http://localhost/estadisticas/exportar';

const buildRequest = (params: Record<string, string>): Request =>
  new Request(`${BASE_URL}?${new URLSearchParams(params).toString()}`);

const exportResult = {
  tournamentName: 'Copa Febrero',
  categoryName: '2017',
  standings: [
    {
      id: 'standing-1',
      teamName: 'Chivas',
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
    {
      id: 'standing-2',
      teamName: 'Atlas',
      matchesPlayed: 2,
      wins: 0,
      draws: 1,
      losses: 1,
      goalsFor: 2,
      goalsAgainst: 4,
      goalsDifference: -2,
      points: 1,
      additionalPoints: 0,
    },
  ],
};

const baseParams = {
  formato: 'csv',
  tournament: 'copa-febrero',
  category: '2017',
};

describe('GET /estadisticas/exportar', () => {
  beforeEach(() => {
    mockGetPublicStandingsForExport.mockResolvedValue(exportResult);
    mockRenderStandingsPdf.mockResolvedValue(Buffer.from('%PDF-1.4'));
  });

  test('Should return the standings as a CSV attachment', async () => {
    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Content-Disposition')).toContain('copa-febrero_2017_');
    expect(response.headers.get('Content-Disposition')).toContain('.csv');

    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xEF, 0xBB, 0xBF]);

    const body = new TextDecoder().decode(bytes);
    expect(body).toContain('Posición;Equipo;Juegos jugados');
    expect(body).toContain('Chivas');
    expect(body).toContain('Atlas');
    expect(body).toContain(';5');
  });

  test('Should return the standings as a PDF attachment', async () => {
    const response = await GET(buildRequest({ ...baseParams, formato: 'pdf' }));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
    expect(response.headers.get('Content-Disposition')).toContain('.pdf');
    expect(mockRenderStandingsPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        tournamentName: 'Copa Febrero',
        categoryName: '2017',
        subtitle: 'Copa Febrero · 2017',
      }),
    );

    const pdfProps = mockRenderStandingsPdf.mock.calls[0][0];
    expect(pdfProps.standings).toHaveLength(2);
  });

  test('Should look up the standings using the tournament and category permalinks', async () => {
    await GET(buildRequest(baseParams));

    expect(mockGetPublicStandingsForExport).toHaveBeenCalledWith({
      tournamentPermalink: 'copa-febrero',
      categoryPermalink: '2017',
    });
  });

  test('Should return 400 when the format is missing', async () => {
    const response = await GET(buildRequest({ tournament: 'copa-febrero', category: '2017' }));

    expect(response.status).toBe(400);
    expect(mockGetPublicStandingsForExport).not.toHaveBeenCalled();
  });

  test('Should return 400 when the tournament is missing', async () => {
    const response = await GET(buildRequest({ formato: 'csv', category: '2017' }));

    expect(response.status).toBe(400);
  });

  test('Should return 400 when the category is missing', async () => {
    const response = await GET(buildRequest({ formato: 'csv', tournament: 'copa-febrero' }));

    expect(response.status).toBe(400);
  });

  test('Should return 400 when the format is invalid', async () => {
    const response = await GET(buildRequest({ ...baseParams, formato: 'xlsx' }));

    expect(response.status).toBe(400);
  });

  test('Should return 404 when the tournament or category does not exist', async () => {
    mockGetPublicStandingsForExport.mockResolvedValue(null);

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(404);
  });

  test('Should return 404 when there are no standings to export', async () => {
    mockGetPublicStandingsForExport.mockResolvedValue({
      ...exportResult,
      standings: [],
    });

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(404);
  });

  test('Should return 500 when the query fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockGetPublicStandingsForExport.mockRejectedValue(new Error('db down'));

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
