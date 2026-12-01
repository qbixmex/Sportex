import { MATCH_STATUS, type MATCH_STATUS_TYPE } from '@/shared/enums';

/**
 * Transforms the match status into the label printed in the exported files.
 * Unlike other status helpers, this one knows the `inReview` status, which is
 * only visible from the admin pages.
 */
export const getExportStatusLabel = (status: MATCH_STATUS_TYPE): string => {
  switch (status) {
    case MATCH_STATUS.IN_REVIEW:
      return 'En Revisión';
    case MATCH_STATUS.SCHEDULED:
      return 'Programado';
    case MATCH_STATUS.IN_PROGRESS:
      return 'En Curso';
    case MATCH_STATUS.COMPLETED:
      return 'Finalizado';
    case MATCH_STATUS.POST_POSED:
      return 'Pospuesto';
    case MATCH_STATUS.CANCELED:
      return 'Cancelado';
    default:
      return 'Desconocido';
  }
};
