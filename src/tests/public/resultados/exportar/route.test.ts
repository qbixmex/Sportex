const { mockGetPublicMatches, mockRenderResultsPdf } = vi.hoisted(() => ({
  mockGetPublicMatches: vi.fn(),
  mockRenderResultsPdf: vi.fn(),
}));

vi.mock('@/app/(public)/resultados/(queries)/get-public-matches', () => ({
  getPublicMatches: (...args: unknown[]) => mockGetPublicMatches(...args),
}));

vi.mock('@/shared/export/matches/pdf/render-results-pdf', () => ({
  renderResultsPdf: (...args: unknown[]) => mockRenderResultsPdf(...args),
}));

import { GET } from '@/app/(public)/resultados/exportar/route';
import { MATCH_MODE, MATCH_STATUS } from '@/shared/enums';

const BASE_URL = 'http://localhost/resultados/exportar';

const buildRequest = (params: Record<string, string>): Request =>
  new Request(`${BASE_URL}?${new URLSearchParams(params).toString()}`);

const buildMatch = (id: string, localName: string, visitorName: string) => ({
  id,
  localScore: 2,
  visitorScore: 1,
  matchDate: new Date('2026-06-09T02:00:00.000Z'),
  mode: MATCH_MODE.LEAGUE,
  week: 1,
  status: MATCH_STATUS.COMPLETED,
  field: { id: 'field-1', name: 'Cancha 1' },
  tournament: {
    name: 'Copa Jóvenes Promesas',
    permalink: 'copa-jovenes-promesas',
  },
  category: {
    name: 'secundaria-varonil',
    permalink: 'secundaria-varonil',
  },
  local: { name: localName, permalink: 'local' },
  visitor: { name: visitorName, permalink: 'visitor' },
  penaltyShootout: null,
});

const matches = [
  buildMatch('match-1', 'Chivas', 'Atlas'),
  buildMatch('match-2', 'América', 'Tigres'),
];

const baseParams = {
  formato: 'csv',
  tournament: 'copa-jovenes-promesas',
  category: 'secundaria-varonil',
};

describe('GET /resultados/exportar', () => {
  beforeEach(() => {
    mockGetPublicMatches.mockResolvedValue(matches);
    mockRenderResultsPdf.mockResolvedValue(Buffer.from('%PDF-1.4'));
  });

  test('Should export every match of the tournament and category', async () => {
    const response = await GET(buildRequest(baseParams));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Content-Disposition')).toContain(
      'copa-jovenes-promesas_secundaria-varonil_',
    );
    expect(response.headers.get('Content-Disposition')).toContain('.csv');

    expect(mockGetPublicMatches).toHaveBeenCalledWith({
      tournamentPermalink: 'copa-jovenes-promesas',
      categoryPermalink: 'secundaria-varonil',
    });

    const body = new TextDecoder().decode(
      new Uint8Array(await response.arrayBuffer()),
    );

    expect(body).toContain('Chivas');
    expect(body).toContain('América');
  });

  test('Should ignore the legacy roles and team params', async () => {
    await GET(buildRequest({
      ...baseParams,
      roles: 'team',
      team: 'chivas',
    }));

    expect(mockGetPublicMatches).toHaveBeenCalledWith({
      tournamentPermalink: 'copa-jovenes-promesas',
      categoryPermalink: 'secundaria-varonil',
    });
  });

  test('Should return the PDF with the tournament and category subtitle', async () => {
    const response = await GET(buildRequest({ ...baseParams, formato: 'pdf' }));

    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
    expect(response.headers.get('Content-Disposition')).toContain('.pdf');
    expect(mockRenderResultsPdf).toHaveBeenCalledWith(
      expect.objectContaining({
        tournamentName: 'Copa Jóvenes Promesas',
        categoryName: 'secundaria-varonil',
        subtitle: 'Copa Jóvenes Promesas · secundaria-varonil',
      }),
    );

    const pdfProps = mockRenderResultsPdf.mock.calls[0][0];
    expect(pdfProps.matches).toHaveLength(2);
  });

  test('Should return 400 when the required params are missing', async () => {
    const response = await GET(buildRequest({ formato: 'csv' }));

    expect(response.status).toBe(400);
    expect(mockGetPublicMatches).not.toHaveBeenCalled();
  });
});
