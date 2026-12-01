import type { MATCH_TYPE } from '../../(queries)/get-public-matches';

export const getMatchesSortedByWeeks = (matches: Record<number, MATCH_TYPE[]>) => {
  const sortedWeeks = Object.keys(matches)
    .map(Number)
    .sort((a, b) => a - b);

  return sortedWeeks;
};
