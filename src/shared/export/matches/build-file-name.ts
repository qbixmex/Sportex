import { formatInTimeZone } from 'date-fns-tz';
import { es } from 'date-fns/locale';
import { slugify } from '@/lib/utils';

const TIME_ZONE = 'America/Mexico_City';

type Params = Readonly<{
  tournament: string;
  category: string;
  formato: 'pdf' | 'csv';
  generatedAt?: Date;
}>;

const buildTimeStamp = (generatedAt: Date): string => {
  const hours = Number(formatInTimeZone(generatedAt, TIME_ZONE, 'H'));
  const time = formatInTimeZone(generatedAt, TIME_ZONE, 'h:mm');
  const meridiem = hours < 12 ? 'a.m' : 'p.m';

  return `${time}_${meridiem}`;
};

/**
 * Builds a slugged file name with the tournament, category and export date,
 * ready for `Content-Disposition`.
 */
export const buildExportFileName = ({
  tournament,
  category,
  formato,
  generatedAt = new Date(),
}: Params): string => {
  const dateStamp = formatInTimeZone(
    generatedAt,
    TIME_ZONE,
    'd-MMMM-yyyy',
    { locale: es },
  );
  const timeStamp = buildTimeStamp(generatedAt);

  const baseName = [tournament, category]
    .map((part) => slugify(part) || 'resultados')
    .join('_');

  return `${baseName}_${dateStamp}_${timeStamp}.${formato}`;
};
