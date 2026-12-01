import type { MATCH_TYPE } from '../(queries)/get-public-matches';

const getTime = (match: MATCH_TYPE): number =>
  match.matchDate ? match.matchDate.getTime() : Number.POSITIVE_INFINITY;

/**
 * Order the matches in the same way as the public table: first those with no assigned matchday,
 * followed by those ordered by matchday and then by date (in ascending order).
 */
export const sortMatchesForExport = (matches: MATCH_TYPE[]): MATCH_TYPE[] =>
  [...matches].sort((a, b) => {
    if (a.week === null && b.week !== null) return -1;
    if (a.week !== null && b.week === null) return 1;

    if (a.week !== null && b.week !== null && a.week !== b.week) {
      return a.week - b.week;
    }

    return getTime(a) - getTime(b);
  });
