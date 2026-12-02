const { mockGetPlayoffMatchesForExport, mockRenderPlayoffMatchesPdf } = vi.hoisted(() => ({
  mockGetPlayoffMatchesForExport: vi.fn(),
  mockRenderPlayoffMatchesPdf: vi.fn(),
}));

vi.mock('@/app/admin/liguilla/[playoff_id]/encuentros/(queries)/get-playoff-matches-for-export', () => ({
  getPlayoffMatchesForExport: (...args: unknown[]) => mockGetPlayoffMatchesForExport(...args),
}));

vi.mock('@/shared/export/playoffs/pdf/render-playoff-matches-pdf', () => ({
  renderPlayoffMatchesPdf: (...args: unknown[]) => mockRenderPlayoffMatchesPdf(...args),
}));

import { GET } from '@/app/admin/liguilla/[playoff_id]/encuentros/exportar/route';
import { MATCH_STATUS, PLAYOFF_ROUND } from '@/shared/enums';
import { playoffId } from '../mocks/playoff.mock';

const BASE_URL = `http://localhost/admin/liguilla/${playoffId}/encuentros/exportar`;

const buildRequest = (params: Record<string, string>): Request =>
  new Request(`${BASE_URL}?${new URLSearchParams(params).toString()}`);

const buildContext = () => ({ params: Promise.resolve({ playoff_id: playoffId }) });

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

describe('GET /admin/liguilla/[playoff_id]/encuentros/exportar', () => {
  beforeEach(() => {
    mockGetPlayoffMatchesForExport.mockResolvedValue(exportResult);
    mockRenderPlayoffMatchesPdf.mockResolvedValue(Buffer.from('%PDF-1.4'));
  });

  test('Should return every playoff match as a CSV attachment', async () => {
    const response = await GET(buildRequest({ format: 'csv' }), buildContext());

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Content-Disposition')).toContain('copa-febrero_2017_');
    expect(response.headers.get('Content-Disposition')).toContain('.csv');

    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xEF, 0xBB, 0xBF]);

    const body = new TextDecoder().decode(bytes);
    expect(body).toContain('Ronda;Grupo;Fecha;Hora;Sede');
    expect(body).toContain('Chivas');
  });

  test('Should return every playoff match as a PDF attachment', async () => {
    const response = await GET(buildRequest({ format: 'pdf' }), buildContext());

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
  });

  test('Should look up the playoff using the dynamic route param', async () => {
    await GET(buildRequest({ format: 'csv' }), buildContext());

    expect(mockGetPlayoffMatchesForExport).toHaveBeenCalledWith(playoffId);
  });

  test('Should fall back to "liguilla" in the file name when there is no category', async () => {
    mockGetPlayoffMatchesForExport.mockResolvedValue({
      ...exportResult,
      categoryName: null,
    });

    const response = await GET(buildRequest({ format: 'csv' }), buildContext());

    expect(response.headers.get('Content-Disposition')).toContain('copa-febrero_liguilla_');
  });

  test('Should return 400 when the format is missing', async () => {
    const response = await GET(buildRequest({}), buildContext());

    expect(response.status).toBe(400);
    expect(mockGetPlayoffMatchesForExport).not.toHaveBeenCalled();
  });

  test('Should return 400 when the format is invalid', async () => {
    const response = await GET(buildRequest({ format: 'xlsx' }), buildContext());

    expect(response.status).toBe(400);
  });

  test('Should return 404 when the playoff does not exist', async () => {
    mockGetPlayoffMatchesForExport.mockResolvedValue(null);

    const response = await GET(buildRequest({ format: 'csv' }), buildContext());

    expect(response.status).toBe(404);
  });

  test('Should return 500 when the query fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockGetPlayoffMatchesForExport.mockRejectedValue(new Error('db down'));

    const response = await GET(buildRequest({ format: 'csv' }), buildContext());

    expect(response.status).toBe(500);
  });

  test('Should return 500 when the PDF cannot be generated', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });
    mockRenderPlayoffMatchesPdf.mockRejectedValue(new Error('pdf down'));

    const response = await GET(buildRequest({ format: 'pdf' }), buildContext());

    expect(response.status).toBe(500);
  });
});
