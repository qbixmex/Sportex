import type { FC } from 'react';
import type { MATCH_MODE_TYPE, MATCH_STATUS_TYPE } from '@/shared/enums';
import { ROUTES } from '@/shared/constants/routes';
import { DownloadButtons } from '@/shared/components/download-buttons';

type Props = Readonly<{
  tournament: string;
  category: string;
  query?: string;
  status?: MATCH_STATUS_TYPE;
  mode?: MATCH_MODE_TYPE;
  sortWeek?: string;
  sortMatchDate?: 'asc' | 'desc';
}>;

const buildHref = ({
  formato,
  tournament,
  category,
  query,
  status,
  mode,
  sortWeek,
  sortMatchDate,
}: Props & { formato: 'pdf' | 'csv' }): string => {
  const params = new URLSearchParams({ formato, tournament, category });

  if (query) params.set('query', query);
  if (status) params.set('status', status);
  if (mode) params.set('mode', mode);
  if (sortWeek) params.set('sort-week', sortWeek);
  if (sortMatchDate) params.set('sort-match-date', sortMatchDate);

  return `${ROUTES.ADMIN_MATCHES_EXPORT}?${params.toString()}`;
};

export const ExportButtons: FC<Props> = (props) => (
  <DownloadButtons
    ariaLabel="Descargar encuentros"
    pdfHref={buildHref({ ...props, formato: 'pdf' })}
    csvHref={buildHref({ ...props, formato: 'csv' })}
  />
);

export default ExportButtons;
