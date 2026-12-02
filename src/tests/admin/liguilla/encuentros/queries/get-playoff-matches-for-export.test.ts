const { mockPlayoffFindFirst } = vi.hoisted(() => ({
  mockPlayoffFindFirst: vi.fn(),
}));

vi.mock('next/cache');

vi.mock('@/lib/prisma', () => ({
  default: {
    playoff: { findFirst: mockPlayoffFindFirst },
  },
}));

import { getPlayoffMatchesForExport } from '@/app/admin/liguilla/[playoff_id]/encuentros/(queries)/get-playoff-matches-for-export';
import { MATCH_STATUS, PLAYOFF_ROUND } from '@/shared/enums';
import { playoffId } from '../mocks/playoff.mock';

const matchRecord = {
  id: 'match-1',
  round: PLAYOFF_ROUND.QUARTER_FINAL,
  group: 'gold',
  position: 1,
  localScore: 2,
  visitorScore: 1,
  matchDate: new Date('2025-06-09T02:00:00.000Z'),
  status: MATCH_STATUS.COMPLETED,
  field: { name: 'Cancha 1' },
  local: { name: 'Chivas' },
  visitor: { name: 'Atlas' },
  penaltyShootout: {
    status: MATCH_STATUS.COMPLETED,
    localGoals: 4,
    visitorGoals: 3,
  },
};

describe('Tests on getPlayoffMatchesForExport query', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockPlayoffFindFirst.mockResolvedValue({
      tournament: { name: 'Copa Febrero' },
      category: { name: '2017' },
      matches: [matchRecord],
    });
  });

  test('Should return every playoff match without pagination', async () => {
    const result = await getPlayoffMatchesForExport(playoffId);

    expect(result?.tournamentName).toBe('Copa Febrero');
    expect(result?.categoryName).toBe('2017');
    expect(result?.matches).toHaveLength(1);

    const findFirstArgs = mockPlayoffFindFirst.mock.calls[0][0];
    expect(findFirstArgs).not.toHaveProperty('take');
    expect(findFirstArgs).not.toHaveProperty('skip');
    expect(findFirstArgs.where).toEqual({ id: playoffId });
  });

  test('Should order the matches by date and then by position', async () => {
    await getPlayoffMatchesForExport(playoffId);

    const findFirstArgs = mockPlayoffFindFirst.mock.calls[0][0];
    expect(findFirstArgs.select.matches.orderBy).toEqual([
      { matchDate: 'asc' },
      { position: 'asc' },
    ]);
  });

  test('Should map the match into the canonical export shape', async () => {
    const result = await getPlayoffMatchesForExport(playoffId);

    expect(result?.matches[0]).toEqual({
      id: 'match-1',
      round: PLAYOFF_ROUND.QUARTER_FINAL,
      group: 'gold',
      matchDate: new Date('2025-06-09T02:00:00.000Z'),
      fieldName: 'Cancha 1',
      localName: 'Chivas',
      visitorName: 'Atlas',
      localScore: 2,
      visitorScore: 1,
      localPenalties: 4,
      visitorPenalties: 3,
      status: MATCH_STATUS.COMPLETED,
    });
  });

  test('Should not export penalties when the shootout has not finished', async () => {
    mockPlayoffFindFirst.mockResolvedValue({
      tournament: { name: 'Copa Febrero' },
      category: { name: '2017' },
      matches: [
        {
          ...matchRecord,
          penaltyShootout: {
            status: MATCH_STATUS.SCHEDULED,
            localGoals: 0,
            visitorGoals: 0,
          },
        },
      ],
    });

    const result = await getPlayoffMatchesForExport(playoffId);

    expect(result?.matches[0].localPenalties).toBeNull();
    expect(result?.matches[0].visitorPenalties).toBeNull();
  });

  test('Should keep null values when the match data is missing', async () => {
    mockPlayoffFindFirst.mockResolvedValue({
      tournament: { name: 'Copa Febrero' },
      category: null,
      matches: [
        {
          ...matchRecord,
          matchDate: null,
          field: null,
          localScore: null,
          visitorScore: null,
          penaltyShootout: null,
        },
      ],
    });

    const result = await getPlayoffMatchesForExport(playoffId);

    expect(result?.categoryName).toBeNull();
    expect(result?.matches[0]).toEqual(
      expect.objectContaining({
        fieldName: null,
        matchDate: null,
        localScore: null,
        visitorScore: null,
        localPenalties: null,
        visitorPenalties: null,
      }),
    );
  });

  test('Should return null when the playoff does not exist', async () => {
    mockPlayoffFindFirst.mockResolvedValue(null);

    const result = await getPlayoffMatchesForExport(playoffId);

    expect(result).toBeNull();
  });
});
