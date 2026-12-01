const { mockTournamentFindFirst, mockCategoryFindFirst, mockMatchFindMany } = vi.hoisted(() => ({
  mockTournamentFindFirst: vi.fn(),
  mockCategoryFindFirst: vi.fn(),
  mockMatchFindMany: vi.fn(),
}));

vi.mock('next/cache');

vi.mock('@/lib/prisma', () => ({
  default: {
    tournament: { findFirst: mockTournamentFindFirst },
    category: { findFirst: mockCategoryFindFirst },
    match: { findMany: mockMatchFindMany },
  },
}));

import { getAdminMatchesForExport } from '@/app/admin/encuentros/(queries)/get-admin-matches-for-export';
import { MATCH_MODE, MATCH_STATUS } from '@/shared/enums';

const baseParams = {
  tournamentPermalink: 'copa',
  categoryPermalink: '2017',
};

describe('Tests on getAdminMatchesForExport query', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockTournamentFindFirst.mockResolvedValue({ id: 'tournament-id', name: 'Copa' });
    mockCategoryFindFirst.mockResolvedValue({ id: 'category-id', name: '2017' });
    mockMatchFindMany.mockResolvedValue([
      {
        id: 'match-1',
        localScore: 2,
        visitorScore: 1,
        matchDate: new Date('2025-06-09T02:00:00.000Z'),
        mode: MATCH_MODE.LEAGUE,
        week: 3,
        status: MATCH_STATUS.COMPLETED,
        field: { name: 'Cancha 1' },
        local: { name: 'Chivas' },
        visitor: { name: 'Atlas' },
        penaltyShootout: { localGoals: 4, visitorGoals: 3 },
      },
    ]);
  });

  test('Should return every filtered match without pagination', async () => {
    const result = await getAdminMatchesForExport(baseParams);

    expect(result?.tournamentName).toBe('Copa');
    expect(result?.categoryName).toBe('2017');
    expect(result?.matches).toHaveLength(1);

    const findManyArgs = mockMatchFindMany.mock.calls[0][0];
    expect(findManyArgs).not.toHaveProperty('take');
    expect(findManyArgs).not.toHaveProperty('skip');
    expect(findManyArgs.where).toEqual(
      expect.objectContaining({
        tournamentId: 'tournament-id',
        categoryId: 'category-id',
      }),
    );
  });

  test('Should map the match into the canonical export shape', async () => {
    const result = await getAdminMatchesForExport(baseParams);

    expect(result?.matches[0]).toEqual({
      id: 'match-1',
      week: 3,
      matchDate: new Date('2025-06-09T02:00:00.000Z'),
      fieldName: 'Cancha 1',
      localName: 'Chivas',
      visitorName: 'Atlas',
      localScore: 2,
      visitorScore: 1,
      localPenalties: 4,
      visitorPenalties: 3,
      mode: MATCH_MODE.LEAGUE,
      status: MATCH_STATUS.COMPLETED,
    });
  });

  test('Should keep null scores, penalties and field when the data is missing', async () => {
    mockMatchFindMany.mockResolvedValue([
      {
        id: 'match-2',
        localScore: null,
        visitorScore: null,
        matchDate: null,
        mode: MATCH_MODE.FRIENDLY,
        week: null,
        status: MATCH_STATUS.SCHEDULED,
        field: null,
        local: { name: 'Chivas' },
        visitor: { name: 'Atlas' },
        penaltyShootout: null,
      },
    ]);

    const result = await getAdminMatchesForExport(baseParams);

    expect(result?.matches[0]).toEqual(
      expect.objectContaining({
        fieldName: null,
        localScore: null,
        visitorScore: null,
        localPenalties: null,
        visitorPenalties: null,
      }),
    );
  });

  test('Should forward the filters to the query', async () => {
    await getAdminMatchesForExport({
      ...baseParams,
      searchTerm: 'chivas',
      status: MATCH_STATUS.COMPLETED,
      mode: MATCH_MODE.LEAGUE,
      sortWeek: '3',
      sortMatchDate: 'desc',
    });

    const findManyArgs = mockMatchFindMany.mock.calls[0][0];

    expect(findManyArgs.where).toEqual(
      expect.objectContaining({
        week: 3,
        status: MATCH_STATUS.COMPLETED,
        mode: MATCH_MODE.LEAGUE,
        OR: expect.any(Array),
      }),
    );
    expect(findManyArgs.orderBy).toEqual([{ week: undefined }, { matchDate: 'desc' }]);
  });

  test('Should return null when the tournament or the category does not exist', async () => {
    mockTournamentFindFirst.mockResolvedValue(null);

    const result = await getAdminMatchesForExport(baseParams);

    expect(result).toBeNull();
    expect(mockMatchFindMany).not.toHaveBeenCalled();
  });
});
