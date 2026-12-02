import { formatInTimeZone } from 'date-fns-tz';
import { es } from 'date-fns/locale';
import type { ExportableStanding } from '../exportable-standing';
import { formatStandingForExport } from '../format-standing-for-export';

/** Time zone used for the generated-at label. */
const TIME_ZONE = 'America/Mexico_City';

/** Maximum number of characters displayed for a team name. */
const TEAM_NAME_MAX_LENGTH = 42;

/**
 * Shortens a value to `max` characters, appending an ellipsis when needed.
 * Used to keep long team names from overlapping the numeric columns.
 *
 * @param value - The text to shorten.
 * @param max - The maximum allowed length, including the ellipsis.
 *
 * @returns The original value or its truncated version.
 */
const truncate = (value: string, max: number): string =>
  value.length > max ? `${value.slice(0, max - 3)}...` : value;

/**
 * Splits a list into pages of at most `size` items.
 *
 * An empty list still produces one page (`[[]]`) so the document can render its
 * heading and the empty-state message.
 *
 * @param items - The items to paginate.
 * @param size - Maximum number of items per page.
 *
 * @returns An array of pages, each containing a slice of the input.
 */
export function chunk<T>(items: T[], size: number): T[][] {
  if (items.length === 0) return [[]];

  const pages: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    pages.push(items.slice(index, index + size));
  }

  return pages;
}

/**
 * Formats the generation timestamp using the time zone and Spanish locale
 * shared by the exports.
 *
 * @param generatedAt - The date and time when the document is generated.
 *
 * @returns A human-readable label such as
 * `10 de junio de 2026, 15:30 hrs`.
 */
export const formatGeneratedAt = (generatedAt: Date): string =>
  formatInTimeZone(
    generatedAt,
    TIME_ZONE,
    "dd 'de' LLLL 'de' y, HH:mm 'hrs'",
    { locale: es },
  );

/**
 * Builds the text values for a standings row, in the same order as the
 * document columns.
 *
 * @param standing - The standing to render.
 * @param index - Zero-based index within the full sorted list; used to derive
 * the 1-based position.
 *
 * @returns The row values ready to be rendered as PDF cells.
 */
export const buildStandingCells = (
  standing: ExportableStanding,
  index: number,
): string[] => {
  const row = formatStandingForExport(standing, index + 1);

  return [
    row.position,
    truncate(row.team, TEAM_NAME_MAX_LENGTH),
    row.matchesPlayed,
    row.wins,
    row.draws,
    row.losses,
    row.goalsFor,
    row.goalsAgainst,
    row.goalsDifference,
    row.points,
    row.additionalPoints,
    row.totalPoints,
  ];
};
