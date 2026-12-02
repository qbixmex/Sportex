import { ROUTES } from '@/shared/constants/routes';

/**
 * Supported file formats for the admin standings export.
 */
export type ExportFormat = 'pdf' | 'csv';

/**
 * Parameters required to build an admin standings export URL.
 */
type Params = Readonly<{
  /** Permalink of the tournament whose standings will be exported. */
  tournament: string;
  /** Permalink of the category whose standings will be exported. */
  category: string;
  /** Format of the generated file. */
  formato: ExportFormat;
}>;

/**
 * Builds the admin standings export URL for the requested file format.
 *
 * The URL points to the admin standings export route handler and keeps the
 * same query parameter names used by the other admin exports: `formato`,
 * `tournament` and `category`.
 *
 * @param params.tournament - The tournament permalink.
 * @param params.category - The category permalink.
 * @param params.formato - The desired file format (`pdf` or `csv`).
 *
 * @example
 * ```ts
 * const pdfUrl = buildExportHref({
 *   tournament: 'liga-de-prueba',
 *   category: 'sub-17',
 *   formato: 'pdf',
 * });
 * // pdfUrl is
 * // '/admin/estadisticas/exportar?formato=pdf&tournament=liga-de-prueba&category=sub-17'
 *
 * const csvUrl = buildExportHref({
 *   tournament: 'liga-de-prueba',
 *   category: 'sub-17',
 *   formato: 'csv',
 * });
 * // csvUrl is
 * // '/admin/estadisticas/exportar?formato=csv&tournament=liga-de-prueba&category=sub-17'
 * ```
 *
 * @returns The admin standings export URL as a string.
 */
export const buildExportHref = ({
  tournament,
  category,
  formato,
}: Params): string => {
  const params = new URLSearchParams({ formato, tournament, category });

  return `${ROUTES.ADMIN_STANDINGS_EXPORT}?${params.toString()}`;
};
