import { formatInTimeZone } from 'date-fns-tz';
import { getMatchMode } from '@/lib/utils';
import type { ExportableMatch } from './exportable-match';
import { getExportStatusLabel } from './match-status-label';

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

const formatPenalties = (penalties: number | null): string =>
  penalties === null ? '' : String(penalties);

/**
 * Standardizes a match into plain text, using the same date and time format as the public webpage.
 * This is shared by both CSV and PDF exports.
 */
export const formatMatchForExport = (match: ExportableMatch): ExportMatchRow => ({
  week: match.week === null ? 'Sin jornada' : String(match.week),
  date: formatDate(match.matchDate),
  time: formatTime(match.matchDate),
  field: match.fieldName ?? 'No definida',
  local: match.localName,
  localScore: formatScore(match.localScore),
  localPenalties: formatPenalties(match.localPenalties),
  visitorScore: formatScore(match.visitorScore),
  visitorPenalties: formatPenalties(match.visitorPenalties),
  visitor: match.visitorName,
  mode: getMatchMode(match.mode) ?? '',
  status: getExportStatusLabel(match.status),
});
