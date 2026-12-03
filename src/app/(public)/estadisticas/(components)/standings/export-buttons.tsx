import type { FC } from 'react';
import { DownloadButtons } from '@/shared/components/download-buttons';
import { buildExportHref } from '../../(helpers)/build-export-href';

type Props = Readonly<{
  tournament: string;
  category: string;
}>;

export const ExportButtons: FC<Props> = (props) => (
  <DownloadButtons
    ariaLabel="Descargar tabla de posiciones"
    pdfHref={buildExportHref({ ...props, formato: 'pdf' })}
    csvHref={buildExportHref({ ...props, formato: 'csv' })}
  />
);

export default ExportButtons;
