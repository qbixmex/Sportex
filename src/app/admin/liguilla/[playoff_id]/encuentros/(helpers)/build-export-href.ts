import { ROUTES } from '@/shared/constants/routes';

export type ExportFormat = 'pdf' | 'csv';

type Params = Readonly<{
  playoffId: string;
  format: ExportFormat;
}>;

/**
 * Builds the admin playoff matches export URL for the requested format.
 *
 * @param params.playoffId - The ID of the playoff.
 * @param params.format - The format of the export (pdf or csv).
 *
 * @example
 * ```ts
 * const exportUrl = buildExportHref({ playoffId: '31797ceb', format: 'pdf' });
 * // exportUrl will be something like '/admin/liguilla/123/encuentros/exportar?format=pdf'
 *
 * const exportUrlCsv = buildExportHref({ playoffId: 'a87f0493', format: 'csv' });
 * // exportUrlCsv will be something like '/admin/liguilla/123/encuentros/exportar?format=csv'
 * ```
 *
 * @returns The constructed export URL as a string.
 */
export const buildExportHref = ({ playoffId, format }: Params): string => {
  const params = new URLSearchParams({ format });

  const routePath =
    ROUTES.ADMIN_PLAYOFFS_MATCHES_EXPORT(playoffId) +
    '?' +
    params.toString();

  return routePath;
};
