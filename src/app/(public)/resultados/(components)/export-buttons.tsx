import type { FC } from 'react';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { ROUTES } from '@/shared/constants/routes';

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
  <nav
    className="flex flex-wrap items-center gap-2"
    role="navigation"
    aria-label="Descargar rol de juegos"
  >
    <a
      href={buildHref({ ...props, formato: 'pdf' })}
      download
      className={buttonVariants({ variant: 'outline-primary' })}
      aria-label="Descargar el rol de juegos en PDF"
    >
      <FileDown />
      Descargar PDF
    </a>

    <a
      href={buildHref({ ...props, formato: 'csv' })}
      download
      className={buttonVariants({ variant: 'outline-primary' })}
      aria-label="Descargar el rol de juegos en CSV"
    >
      <FileSpreadsheet />
      Descargar CSV
    </a>
  </nav>
);

export default ExportButtons;
