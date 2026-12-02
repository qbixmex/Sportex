import { renderToBuffer } from '@react-pdf/renderer';
import {
  PlayoffMatchesDocument,
  type PlayoffMatchesDocumentProps,
} from './playoff-matches-document';

/**
 * Render the playoff matches report into a PDF buffer
 * that can be consumed from a route handler.
 *
 * @param props.matches - The list of playoff matches to include in the document.
 * @param props.tournamentName - The name of the tournament associated with the playoff.
 * @param props.categoryName - The name of the category associated with the playoff (optional).
 * @param props.generatedAt - The date and time when the document is generated.
 *
 * @example
 * ```ts
 *  const pdfBuffer = await renderPlayoffMatchesPdf({
 *    matches: playoffMatches,
 *    tournamentName: 'Torneo de Verano',
 *    categoryName: 'Secundaria Varonil',
 *    generatedAt: new Date('2026-06-12T00:00:000Z'),
 *  });
 *  // pdfBuffer will contain the PDF data for the playoff matches report
 *
 * const csvBuffer = await renderPlayoffMatchesCsv({
 *    matches: playoffMatches,
 *    tournamentName: 'Torneo de Verano',
 *    categoryName: 'Secundaria Varonil',
 *    generatedAt: new Date('2026-06-12T00:00:000Z'),
 *  });
 *  // csvBuffer will contain the CSV data for the playoff matches report
 * ```
 *
 * @returns A Promise that resolves to a Buffer containing the rendered PDF data.
 */
export const renderPlayoffMatchesPdf = async (
  props: PlayoffMatchesDocumentProps,
): Promise<Buffer> => renderToBuffer(<PlayoffMatchesDocument {...props} />);
