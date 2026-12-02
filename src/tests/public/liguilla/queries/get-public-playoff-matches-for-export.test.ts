const { mockPlayoffFindMany } = vi.hoisted(() => ({
  mockPlayoffFindMany: vi.fn(),
}));

vi.mock('next/cache');

vi.mock('@/lib/prisma', () => ({
  default: {
    playoff: { findMany: mockPlayoffFindMany },
  },
}));

import { getPublicPlayoffMatchesForExport } from '@/app/(public)/liguilla/(queries)/get-public-playoff-matches-for-export';
import {
  MATCH_STATUS,
  PLAYOFF_ROUND,
  type MATCH_STATUS_TYPE,
  type PLAYOFF_ROUND_TYPE,
} from '@/shared/enums';

const tournamentPermalink = 'copa-febrero';
const categoryPermalink = '2017';

type MatchRecord = {
  id: string;
  round: PLAYOFF_ROUND_TYPE;
  group: string;
  position: number;
  localScore: number | null;
  visitorScore: number | null;
  matchDate: Date | null;
  status: MATCH_STATUS_TYPE;
  field: { name: string } | null;
  local: { name: string };
  visitor: { name: string };
  penaltyShootout: {
    status: MATCH_STATUS_TYPE;
    localGoals: number;
    visitorGoals: number;
  } | null;
};

const buildMatch = (overrides: Partial<MatchRecord> = {}): MatchRecord => ({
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
  ...overrides,
});

const buildPlayoff = ({
  categoryName = '2017',
  matches,
}: {
  categoryName?: string | null;
  matches: MatchRecord[];
}) => ({
  tournament: { name: 'Copa Febrero' },
  category: categoryName === null ? null : { name: categoryName },
  matches,
});

describe('Tests on getPublicPlayoffMatchesForExport query', () => {
  beforeEach(() => {
    mockPlayoffFindMany.mockResolvedValue([
      buildPlayoff({ matches: [buildMatch()] }),
    ]);
  });

  test('Should query every playoff of the tournament and category without pagination', async () => {
    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

    const findManyArgs = mockPlayoffFindMany.mock.calls[0][0];
    expect(findManyArgs).not.toHaveProperty('take');
    expect(findManyArgs).not.toHaveProperty('skip');
    expect(findManyArgs.where).toEqual({
      tournament: { permalink: tournamentPermalink },
      category: { permalink: categoryPermalink },
    });
    expect(result?.tournamentName).toBe('Copa Febrero');
    expect(result?.categoryName).toBe('2017');
  });

  test('Should return the matches of both Oro and Plata groups in a single list', async () => {
    mockPlayoffFindMany.mockResolvedValue([
      buildPlayoff({
        matches: [buildMatch({ id: 'gold-1', group: 'gold' })],
      }),
      buildPlayoff({
        matches: [buildMatch({ id: 'silver-1', group: 'silver' })],
      }),
    ]);

    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

    expect(result?.matches.map((match) => match.id)).toEqual([
      'gold-1',
      'silver-1',
    ]);
  });

  test('Should order by date and then by position, placing missing dates last', async () => {
    mockPlayoffFindMany.mockResolvedValue([
      buildPlayoff({
        matches: [
          buildMatch({
            id: 'late-match',
            position: 2,
            matchDate: new Date('2025-06-10T02:00:00.000Z'),
          }),
          buildMatch({
            id: 'same-date-position-2',
            position: 2,
            matchDate: new Date('2025-06-09T02:00:00.000Z'),
          }),
          buildMatch({
            id: 'without-date',
            position: 1,
            matchDate: null,
          }),
        ],
      }),
      buildPlayoff({
        matches: [
          buildMatch({
            id: 'same-date-position-1',
            position: 1,
            matchDate: new Date('2025-06-09T02:00:00.000Z'),
          }),
        ],
      }),
    ]);

    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

    expect(result?.matches.map((match) => match.id)).toEqual([
      'same-date-position-1',
      'same-date-position-2',
      'late-match',
      'without-date',
    ]);
  });

  test('Should map each match into the canonical export shape', async () => {
    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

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
    mockPlayoffFindMany.mockResolvedValue([
      buildPlayoff({
        matches: [
          buildMatch({
            penaltyShootout: {
              status: MATCH_STATUS.SCHEDULED,
              localGoals: 0,
              visitorGoals: 0,
            },
          }),
        ],
      }),
    ]);

    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

    expect(result?.matches[0].localPenalties).toBeNull();
    expect(result?.matches[0].visitorPenalties).toBeNull();
  });

  test('Should keep null values when the match data is missing', async () => {
    mockPlayoffFindMany.mockResolvedValue([
      buildPlayoff({
        categoryName: null,
        matches: [
          buildMatch({
            matchDate: null,
            field: null,
            localScore: null,
            visitorScore: null,
            penaltyShootout: null,
          }),
        ],
      }),
    ]);

    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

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

  test('Should return null when there is no playoff for the category', async () => {
    mockPlayoffFindMany.mockResolvedValue([]);

    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

    expect(result).toBeNull();
  });

  test('Should return null when the playoffs have no matches', async () => {
    mockPlayoffFindMany.mockResolvedValue([buildPlayoff({ matches: [] })]);

    const result = await getPublicPlayoffMatchesForExport({
      tournamentPermalink,
      categoryPermalink,
    });

    expect(result).toBeNull();
  });
});
