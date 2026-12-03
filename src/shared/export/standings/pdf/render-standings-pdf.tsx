import { renderToBuffer } from '@react-pdf/renderer';
import {
  StandingsDocument,
  type StandingsDocumentProps,
} from './standings-document';

/**
 * Renders the standings report into a PDF buffer.
 *
 * This wrapper keeps the document definition separated from the route handlers,
 * which can respond with the buffer using the `application/pdf` content type.
 * The document paginates the rows automatically and still produces a valid PDF
 * when the standings list is empty.
 *
 * @param props.standings - The standings rows to include in the document.
 * @param props.tournamentName - The tournament associated with the standings.
 * @param props.categoryName - The category associated with the standings.
 * @param props.title - Optional document heading. Defaults to
 * "Tabla de Posiciones".
 * @param props.subtitle - Optional line printed under the heading with the
 * tournament and category.
 * @param props.generatedAt - The date and time when the document is generated.
 *
 * @example
 * ```ts
 * const pdf = await renderStandingsPdf({
 *   standings,
 *   tournamentName: 'Liga de Prueba',
 *   categoryName: 'Sub-17',
 *   subtitle: 'Liga de Prueba · Sub-17',
 *   generatedAt: new Date(),
 * });
 * // pdf contains the PDF data ready to be returned from a route handler
 * ```
 *
 * @returns A Promise that resolves to a Buffer containing the rendered PDF data.
 */
export const renderStandingsPdf = async (
  props: StandingsDocumentProps,
): Promise<Buffer> => renderToBuffer(<StandingsDocument {...props} />);
