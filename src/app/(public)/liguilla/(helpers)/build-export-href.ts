import { ROUTES } from '@/shared/constants/routes';

export type ExportFormat = 'pdf' | 'csv';

type Params = Readonly<{
  tournament: string;
  category: string;
  format: ExportFormat;
}>;

/**
 * Builds the public playoff matches export URL for the requested format.
 *
 * @param params.tournament - The tournament permalink.
 * @param params.category - The category permalink.
 * @param params.format - The format of the export (pdf or csv).
 *
 * @example
 * ```ts
 * const exportUrl = buildExportHref({
 *   tournament: 'copa-febrero',
 *   category: '2017',
 *   format: 'pdf',
 * });
 * // exportUrl will be something like
 * // '/liguilla/exportar?format=pdf&tournament=copa-febrero&category=2017'
 * ```
 *
 * @returns The constructed export URL as a string.
 */
export const buildExportHref = ({
  tournament,
  category,
  format,
}: Params): string => {
  const params = new URLSearchParams({ format, tournament, category });

  return `${ROUTES.PUBLIC_PLAYOFFS_EXPORT}?${params.toString()}`;
};
