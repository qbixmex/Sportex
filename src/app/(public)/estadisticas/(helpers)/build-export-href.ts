import { ROUTES } from '@/shared/constants/routes';

/**
 * Supported file formats for the public standings export.
 */
export type ExportFormat = 'pdf' | 'csv';

/**
 * Parameters required to build a public standings export URL.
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
 * Builds the public standings export URL for the requested file format.
 *
 * The URL points to the public standings export route handler and keeps the
 * same query parameter names used by the other public exports: `formato`,
 * `tournament` and `category`.
 *
 * @param params.tournament - The tournament permalink.
 * @param params.category - The category permalink.
 * @param params.formato - The desired file format (`pdf` or `csv`).
 *
 * @example
 * ```ts
 * const pdfUrl = buildExportHref({
 *   tournament: 'copa-febrero',
 *   category: '2017',
 *   formato: 'pdf',
 * });
 * // pdfUrl is
 * // '/estadisticas/exportar?formato=pdf&tournament=copa-febrero&category=2017'
 *
 * const csvUrl = buildExportHref({
 *   tournament: 'copa-febrero',
 *   category: '2017',
 *   formato: 'csv',
 * });
 * // csvUrl is
 * // '/estadisticas/exportar?formato=csv&tournament=copa-febrero&category=2017'
 * ```
 *
 * @returns The public standings export URL as a string.
 */
export const buildExportHref = ({
  tournament,
  category,
  formato,
}: Params): string => {
  const params = new URLSearchParams({ formato, tournament, category });

  return `${ROUTES.PUBLIC_STANDINGS_EXPORT}?${params.toString()}`;
};
