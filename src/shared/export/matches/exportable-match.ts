import type { MATCH_MODE_TYPE, MATCH_STATUS_TYPE } from '@/shared/enums';

/**
 * Canonical shape consumed by the CSV and PDF exports.
 * Every page that exports matches maps its own data into this type.
 */
export type ExportableMatch = {
  id: string;
  week: number | null;
  matchDate: Date | null;
  fieldName: string | null;
  localName: string;
  visitorName: string;
  localScore: number | null;
  visitorScore: number | null;
  localPenalties: number | null;
  visitorPenalties: number | null;
  mode: MATCH_MODE_TYPE;
  status: MATCH_STATUS_TYPE;
};
