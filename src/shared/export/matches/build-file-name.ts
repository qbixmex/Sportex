import { formatInTimeZone } from 'date-fns-tz';
import { slugify } from '@/lib/utils';

const TIME_ZONE = 'America/Mexico_City';

type Params = Readonly<{
  prefix: string;
  tournament: string;
  category: string;
  extra?: string;
  formato: 'pdf' | 'csv';
  generatedAt?: Date;
}>;

/**
 * Builds a slugged file name with the export date, ready for `Content-Disposition`.
 */
export const buildExportFileName = ({
  prefix,
  tournament,
  category,
  extra,
  formato,
  generatedAt = new Date(),
}: Params): string => {
  const dateStamp = formatInTimeZone(generatedAt, TIME_ZONE, 'yyyyMMdd');

  const baseName = [
    prefix,
    tournament,
    category,
    extra,
    dateStamp,
  ]
    .filter((part): part is string => Boolean(part))
    .map((part) => slugify(part) || 'resultados')
    .join('-');

  return `${baseName}.${formato}`;
};
