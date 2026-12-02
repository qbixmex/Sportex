import {
  MATCH_STATUS,
  type MATCH_STATUS_TYPE,
  type PLAYOFF_ROUND_TYPE,
} from '@/shared/enums';
import type { ExportablePlayoffMatch } from './exportable-playoff-match';

export type PlayoffMatchRecord = Readonly<{
  id: string;
  round: PLAYOFF_ROUND_TYPE;
  group: string;
  matchDate: Date | null;
  localScore: number | null;
  visitorScore: number | null;
  status: string;
  field: { name: string } | null;
  local: { name: string };
  visitor: { name: string };
  penaltyShootout: {
    status: string;
    localGoals: number;
    visitorGoals: number;
  } | null;
}>;

/**
 * Adapts the playoff match shape into the canonical shape used by the exports.
 * Penalties are only exported when the shootout has already finished, so an
 * unplayed tie does not show a `0-0` shootout.
 */
export const toExportablePlayoffMatch = (
  match: PlayoffMatchRecord,
): ExportablePlayoffMatch => {
  const shootoutCompleted = match.penaltyShootout?.status === MATCH_STATUS.COMPLETED;

  return {
    id: match.id,
    round: match.round,
    group: match.group,
    matchDate: match.matchDate,
    fieldName: match.field?.name ?? null,
    localName: match.local.name,
    visitorName: match.visitor.name,
    localScore: match.localScore,
    visitorScore: match.visitorScore,
    localPenalties: shootoutCompleted ? match.penaltyShootout?.localGoals ?? null : null,
    visitorPenalties: shootoutCompleted ? match.penaltyShootout?.visitorGoals ?? null : null,
    status: match.status as MATCH_STATUS_TYPE,
  };
};
