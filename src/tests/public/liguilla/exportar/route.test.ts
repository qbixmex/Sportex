const { mockGetPublicPlayoffMatchesForExport, mockRenderPlayoffMatchesPdf } = vi.hoisted(() => ({
  mockGetPublicPlayoffMatchesForExport: vi.fn(),
  mockRenderPlayoffMatchesPdf: vi.fn(),
}));

vi.mock('@/app/(public)/liguilla/(queries)/get-public-playoff-matches-for-export', () => ({
  getPublicPlayoffMatchesForExport: (...args: unknown[]) =>
    mockGetPublicPlayoffMatchesForExport(...args),
}));

vi.mock('@/shared/export/playoffs/pdf/render-playoff-matches-pdf', () => ({
  renderPlayoffMatchesPdf: (...args: unknown[]) => mockRenderPlayoffMatchesPdf(...args),
}));

import { GET } from '@/app/(public)/liguilla/exportar/route';
import { MATCH_STATUS, PLAYOFF_ROUND } from '@/shared/enums';

const BASE_URL = 'http://localhost/liguilla/exportar';

const buildRequest = (params: Record<string, string>): Request =>
  new Request(`${BASE_URL}?${new URLSearchParams(params).toString()}`);

const exportResult = {
  tournamentName: 'Copa Febrero',
  categoryName: '2017',
  matches: [
    {
      id: 'match-1',
      round: PLAYOFF_ROUND.QUARTER_FINAL,
      group: 'gold',
      matchDate: new Date('2025-06-09T02:00:00.000Z'),
      fieldName: 'Cancha 1',
      localName: 'Chivas',
      visitorName: 'Atlas',
      localScore: 2,
      visitorScore: 1,
      localPenalties: null,
      visitorPenalties: null,
      status: MATCH_STATUS.COMPLETED,
    },
  ],
};

const baseParams = {
  format: 'csv',
  tournament: 'copa-febrero',
  category: '2017',
};

describe('GET /liguilla/exportar', () => {
  beforeEach(() => {
    mockGetPublicPlayoffMatchesForExport.mockResolvedValue(exportResult);
    mockRenderPlayoffMatchesPdf.mockResolvedValue(Buffer.from('%PDF-1.4'));
  });

  test('Should return every playoff match as a CSV attachment', async () => {
    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Content-Disposition')).toContain('copa-febrero_2017_');
    expect(response.headers.get('Content-Disposition')).toContain('.csv');

    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xEF, 0xBB, 0xBF]);

    const body = new TextDecoder().decode(bytes);
    expect(body).toContain('Ronda;Grupo;Fecha;Hora;Sede');
    expect(body).toContain('Chivas');
    expect(body).toContain('Atlas');
  });

  test('Should return every playoff match as a PDF attachment', async () => {
    const response = await GET(buildRequest({ ...baseParams, format: 'pdf' }));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
    expect(response.headers.get('Content-Disposition')).toContain('.pdf');
    expect(mockRenderPlayoffMatchesPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        tournamentName: 'Copa Febrero',
        categoryName: '2017',
        subtitle: 'Copa Febrero · 2017',
      }),
    );

    const pdfProps = mockRenderPlayoffMatchesPdf.mock.calls[0][0];
    expect(pdfProps.matches).toHaveLength(1);
  });

  test('Should look up the matches using the tournament and category permalinks', async () => {
    await GET(buildRequest(baseParams));

    expect(mockGetPublicPlayoffMatchesForExport).toHaveBeenCalledWith({
      tournamentPermalink: 'copa-febrero',
      categoryPermalink: '2017',
    });
  });

  test('Should fall back to the category permalink in the file name when there is no category name', async () => {
    mockGetPublicPlayoffMatchesForExport.mockResolvedValue({
      ...exportResult,
      categoryName: null,
    });

    const response = await GET(buildRequest(baseParams));

    expect(response.headers.get('Content-Disposition')).toContain('copa-febrero_2017_');
  });

  test('Should return 400 when the format is missing', async () => {
    const response = await GET(buildRequest({ tournament: 'copa-febrero', category: '2017' }));

    expect(response.status).toBe(400);
    expect(mockGetPublicPlayoffMatchesForExport).not.toHaveBeenCalled();
  });

  test('Should return 400 when the tournament is missing', async () => {
    const response = await GET(buildRequest({ format: 'csv', category: '2017' }));

    expect(response.status).toBe(400);
  });

  test('Should return 400 when the category is missing', async () => {
    const response = await GET(buildRequest({ format: 'csv', tournament: 'copa-febrero' }));

    expect(response.status).toBe(400);
  });

  test('Should return 400 when the format is invalid', async () => {
    const response = await GET(buildRequest({ ...baseParams, format: 'xlsx' }));

    expect(response.status).toBe(400);
  });

  test('Should return 404 when there are no matches to export', async () => {
    mockGetPublicPlayoffMatchesForExport.mockResolvedValue(null);

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(404);
  });

  test('Should return 500 when the query fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockGetPublicPlayoffMatchesForExport.mockRejectedValue(new Error('db down'));

    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(500);
  });

  test('Should return 500 when the PDF cannot be generated', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockRenderPlayoffMatchesPdf.mockRejectedValue(new Error('pdf down'));

    const response = await GET(buildRequest({ ...baseParams, format: 'pdf' }));

    expect(response.status).toBe(500);
  });
});
