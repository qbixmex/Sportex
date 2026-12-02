import type { FC } from 'react';
import { DownloadButtons } from '@/shared/components/download-buttons';
import { buildExportHref } from '../(helpers)/build-export-href';

type Props = Readonly<{
  playoffId: string;
}>;

export const ExportButtons: FC<Props> = (props) => (
  <DownloadButtons
    ariaLabel="Descargar encuentros de liguilla"
    pdfHref={buildExportHref({ ...props, format: 'pdf' })}
    csvHref={buildExportHref({ ...props, format: 'csv' })}
  />
);
