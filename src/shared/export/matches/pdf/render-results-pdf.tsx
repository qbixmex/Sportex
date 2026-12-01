import { renderToBuffer } from '@react-pdf/renderer';
import { ResultsDocument, type ResultsDocumentProps } from './results-document';

/**
 * Render the game schedule into a PDF buffer that can be consumed from a route handler.
 */
export const renderResultsPdf = async (
  props: ResultsDocumentProps,
): Promise<Buffer> => renderToBuffer(<ResultsDocument {...props} />);
