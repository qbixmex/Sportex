import type { ExportableMatch } from './exportable-match';

export type ExportSortOptions = Readonly<{
  /**
   * When `false`, the incoming order is preserved. Useful when the data source
   * already ordered the rows (for example, the admin table).
   */
  sort?: boolean;
  weekDirection?: 'asc' | 'desc';
  dateDirection?: 'asc' | 'desc';
}>;

const getTime = (match: ExportableMatch): number =>
  match.matchDate ? match.matchDate.getTime() : Number.POSITIVE_INFINITY;

/**
 * Order the matches in the same way as the public table: first those with no assigned matchday,
 * followed by those ordered by matchday and then by date.
 *
 * Pass `{ sort: false }` to keep the order from the data source untouched.
 */
export const sortMatchesForExport = (
  matches: ExportableMatch[],
  options: ExportSortOptions = {},
): ExportableMatch[] => {
  const { sort = true, weekDirection = 'asc', dateDirection = 'asc' } = options;

  if (!sort) return matches;

  return [...matches].sort((a, b) => {
    if (a.week === null && b.week !== null) return -1;
    if (a.week !== null && b.week === null) return 1;

    if (a.week !== null && b.week !== null && a.week !== b.week) {
      const difference = a.week - b.week;

      return weekDirection === 'asc' ? difference : -difference;
    }

    const difference = getTime(a) - getTime(b);

    return dateDirection === 'asc' ? difference : -difference;
  });
};
