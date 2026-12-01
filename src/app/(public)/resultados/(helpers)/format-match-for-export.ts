import { formatInTimeZone } from 'date-fns-tz';
import { getMatchMode } from '@/lib/utils';
import type { MATCH_STATUS_TYPE } from '@/shared/enums';
import type { MATCH_TYPE } from '../(queries)/get-public-matches';
import { getMatchStatus } from './status';

const TIME_ZONE = 'America/Mexico_City';

export type ExportMatchRow = {
  week: string;
  date: string;
  time: string;
  field: string;
  local: string;
  localScore: string;
  localPenalties: string;
  visitorScore: string;
  visitorPenalties: string;
  visitor: string;
  mode: string;
  status: string;
};

const formatDate = (date: Date | null): string =>
  date ? formatInTimeZone(date, TIME_ZONE, 'dd/MM/yyyy') : 'No definida';

const formatTime = (date: Date | null): string =>
  date ? formatInTimeZone(date, TIME_ZONE, 'HH:mm') : 'No definida';

const formatScore = (score: number | null): string =>
  score === null ? '' : String(score);

const formatPenalties = (
  penaltyShootout: MATCH_TYPE['penaltyShootout'],
  side: 'localGoals' | 'visitorGoals',
): string => (penaltyShootout ? String(penaltyShootout[side]) : '');

/**
 * Standardizes a match into plain text, using the same date and time format as the public webpage.
 * This is shared by both CSV and PDF exports.
 */
export const formatMatchForExport = (match: MATCH_TYPE): ExportMatchRow => ({
  week: match.week === null ? 'Sin jornada' : String(match.week),
  date: formatDate(match.matchDate),
  time: formatTime(match.matchDate),
  field: match.field?.name ?? 'No definida',
  local: match.local.name,
  localScore: formatScore(match.localScore),
  localPenalties: formatPenalties(match.penaltyShootout, 'localGoals'),
  visitorScore: formatScore(match.visitorScore),
  visitorPenalties: formatPenalties(match.penaltyShootout, 'visitorGoals'),
  visitor: match.visitor.name,
  mode: getMatchMode(match.mode) ?? '',
  status: getMatchStatus(match.status as MATCH_STATUS_TYPE).label,
});
