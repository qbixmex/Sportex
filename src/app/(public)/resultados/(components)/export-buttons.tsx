import type { FC } from 'react';
import { ROUTES } from '@/shared/constants/routes';
import { DownloadButtons } from '@/shared/components/download-buttons';

type Props = Readonly<{
  tournament: string;
  category: string;
  roles: 'complete' | 'team';
  teamPermalink?: string;
}>;

const buildHref = ({
  formato,
  tournament,
  category,
  roles,
  teamPermalink,
}: Props & { formato: 'pdf' | 'csv' }): string => {
  const params = new URLSearchParams({
    formato,
    tournament,
    category,
    roles,
  });

  if (roles === 'team' && teamPermalink) {
    params.set('team', teamPermalink);
  }

  return `${ROUTES.PUBLIC_RESULTS_EXPORT}?${params.toString()}`;
};

export const ExportButtons: FC<Props> = (props) => (
  <DownloadButtons
    ariaLabel="Descargar rol de juegos"
    pdfHref={buildHref({ ...props, formato: 'pdf' })}
    csvHref={buildHref({ ...props, formato: 'csv' })}
  />
);

export default ExportButtons;
