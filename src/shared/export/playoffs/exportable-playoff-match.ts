import type { MATCH_STATUS_TYPE, PLAYOFF_ROUND_TYPE } from '@/shared/enums';

/**
 * Canonical shape consumed by the playoff matches CSV and PDF exports.
 */
export type ExportablePlayoffMatch = {
  id: string;
  round: PLAYOFF_ROUND_TYPE;
  group: string;
  matchDate: Date | null;
  fieldName: string | null;
  localName: string;
  visitorName: string;
  localScore: number | null;
  visitorScore: number | null;
  localPenalties: number | null;
  visitorPenalties: number | null;
  status: MATCH_STATUS_TYPE;
};
