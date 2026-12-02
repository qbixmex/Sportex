import { formatInTimeZone } from 'date-fns-tz';
import { getPlayoffGroup, getPlayoffRound } from '@/lib/utils';
import { getExportStatusLabel } from '../matches/match-status-label';
import type { ExportablePlayoffMatch } from './exportable-playoff-match';

const TIME_ZONE = 'America/Mexico_City';

export type ExportPlayoffMatchRow = {
  round: string;
  group: string;
  date: string;
  time: string;
  field: string;
  local: string;
  localScore: string;
  localPenalties: string;
  visitorScore: string;
  visitorPenalties: string;
  visitor: string;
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

const formatGroup = (group: string): string =>
  getPlayoffGroup(group) ?? (group === 'general' ? 'General' : group);

/**
 * Standardizes a playoff match into plain text, using the same date and time
 * format as the rest of the exports. Shared by the CSV and PDF files.
 */
export const formatPlayoffMatchForExport = (
  match: ExportablePlayoffMatch,
): ExportPlayoffMatchRow => ({
  round: getPlayoffRound(match.round) ?? match.round,
  group: formatGroup(match.group),
  date: formatDate(match.matchDate),
  time: formatTime(match.matchDate),
  field: match.fieldName ?? 'No definida',
  local: match.localName,
  localScore: formatScore(match.localScore),
  localPenalties: formatPenalties(match.localPenalties),
  visitorScore: formatScore(match.visitorScore),
  visitorPenalties: formatPenalties(match.visitorPenalties),
  visitor: match.visitorName,
  status: getExportStatusLabel(match.status),
});
