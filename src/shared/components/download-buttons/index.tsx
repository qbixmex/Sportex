import type { FC } from 'react';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

type Props = Readonly<{
  pdfHref: string;
  csvHref: string;
  ariaLabel: string;
}>;

/**
 * Presentational pair of download links shared by the public and admin exports.
 */
export const DownloadButtons: FC<Props> = ({ pdfHref, csvHref, ariaLabel }) => (
  <nav
    className="flex flex-wrap items-center gap-5"
    role="navigation"
    aria-label={ariaLabel}
  >
    <a
      href={pdfHref}
      download
      className={buttonVariants({ variant: 'outline-primary' })}
      aria-label="Descargar en PDF"
    >
      <FileDown />
      Descargar PDF
    </a>

    <a
      href={csvHref}
      download
      className={buttonVariants({ variant: 'outline-primary' })}
      aria-label="Descargar en CSV"
    >
      <FileSpreadsheet />
      Descargar CSV
    </a>
  </nav>
);

export default DownloadButtons;
