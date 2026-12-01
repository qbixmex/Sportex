import type { FC } from 'react';
import { ROUTES } from '@/shared/constants/routes';
import { DownloadButtons } from '@/shared/components/download-buttons';

type Props = Readonly<{
  tournament: string;
  category: string;
}>;

const buildHref = ({
  formato,
  tournament,
  category,
}: Props & { formato: 'pdf' | 'csv' }): string => {
  const params = new URLSearchParams({ formato, tournament, category });

  return `${ROUTES.PUBLIC_RESULTS_EXPORT}?${params.toString()}`;
};

export const ExportButtons: FC<Props> = (props) => (
  <DownloadButtons
    ariaLabel="Descargar todos los partidos"
    pdfHref={buildHref({ ...props, formato: 'pdf' })}
    csvHref={buildHref({ ...props, formato: 'csv' })}
  />
);

export default ExportButtons;
