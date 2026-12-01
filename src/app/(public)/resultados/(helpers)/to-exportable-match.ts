import type { MATCH_STATUS_TYPE } from '@/shared/enums';
import type { ExportableMatch } from '@/shared/export/matches/exportable-match';
import type { MATCH_TYPE } from '../(queries)/get-public-matches';

/**
 * Adapts the public match shape into the canonical shape used by the exports.
 */
export const toExportableMatch = (match: MATCH_TYPE): ExportableMatch => ({
  id: match.id,
  week: match.week,
  matchDate: match.matchDate,
  fieldName: match.field?.name ?? null,
  localName: match.local.name,
  visitorName: match.visitor.name,
  localScore: match.localScore,
  visitorScore: match.visitorScore,
  localPenalties: match.penaltyShootout?.localGoals ?? null,
  visitorPenalties: match.penaltyShootout?.visitorGoals ?? null,
  mode: match.mode,
  status: match.status as MATCH_STATUS_TYPE,
});
