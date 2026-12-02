import { Document, Page, Text, View } from '@react-pdf/renderer';
import type { ExportableStanding } from '../exportable-standing';
import {
  buildStandingCells,
  chunk,
  formatGeneratedAt,
} from './standings-document.helpers';
import { styles } from './standings-document.styles';

/**
 * Maximum number of standings rows rendered per page.
 * Keeps the table within the usable height of an A4 landscape page.
 */
const ROWS_PER_PAGE = 24;

/**
 * Table columns in display order, including the width and alignment used by
 * both the header and the body cells. Widths are tuned to fit the usable width
 * of an A4 landscape page.
 */
const COLUMNS = [
  { label: 'Pos', width: 40, align: 'center' },
  { label: 'Equipo', width: 290, align: 'left' },
  { label: 'JJ', width: 44, align: 'center' },
  { label: 'JG', width: 44, align: 'center' },
  { label: 'JE', width: 44, align: 'center' },
  { label: 'JP', width: 44, align: 'center' },
  { label: 'GF', width: 44, align: 'center' },
  { label: 'GC', width: 44, align: 'center' },
  { label: 'DIF', width: 48, align: 'center' },
  { label: 'PTS', width: 48, align: 'center' },
  { label: 'PTA', width: 48, align: 'center' },
  { label: 'PTT', width: 50, align: 'center' },
] as const;

/** Legend that expands the abbreviations used by the table columns. */
const LEGEND =
  'JJ: Juegos jugados · JG: Juegos ganados · JE: Juegos empatados · ' +
  'JP: Juegos perdidos · GF: Goles a favor · GC: Goles en contra · ' +
  'DIF: Diferencia de goles · PTS: Puntos · PTA: Puntos adicionales · ' +
  'PTT: Puntos totales';

/**
 * Props required to render the standings PDF.
 */
export type StandingsDocumentProps = {
  /** Standings rows to render, already sorted by the query. */
  standings: ExportableStanding[];
  /** Tournament associated with the standings. */
  tournamentName: string;
  /** Category associated with the standings. */
  categoryName: string | null;
  /** Document heading. Defaults to the standings report title. */
  title?: string;
  /** Line printed under the heading with the tournament and category. */
  subtitle?: string;
  /** Date and time used for the generated-at label. */
  generatedAt: Date;
};

/** Heading used when the caller does not provide a custom title. */
const DEFAULT_TITLE = 'Tabla de Posiciones';

/**
 * Standings report rendered with `@react-pdf/renderer`.
 *
 * The document uses A4 landscape pages, repeats the table header on every page,
 * paginates the standings and prints a legend with the column abbreviations.
 *
 * @param props.standings - The standings rows to include, already sorted.
 * @param props.tournamentName - The tournament associated with the standings.
 * @param props.categoryName - The category associated with the standings.
 * @param props.title - Optional document heading.
 * @param props.subtitle - Optional line printed under the heading.
 * @param props.generatedAt - Date and time used for the generated-at label.
 *
 * @example
 * ```tsx
 * <StandingsDocument
 *   standings={standings}
 *   tournamentName="Liga de Prueba"
 *   categoryName="Sub-17"
 *   subtitle="Liga de Prueba · Sub-17"
 *   generatedAt={new Date()}
 * />
 * ```
 *
 * @returns The React PDF document tree.
 */
export const StandingsDocument = ({
  standings,
  tournamentName,
  categoryName,
  title = DEFAULT_TITLE,
  subtitle,
  generatedAt,
}: StandingsDocumentProps) => {
  const pages = chunk(standings, ROWS_PER_PAGE);
  const generatedLabel = formatGeneratedAt(generatedAt);

  return (
    <Document
      title={`${title} - ${tournamentName} - ${categoryName ?? 'Sin categoría'}`}
      author="Sportex"
      subject="Tabla de posiciones"
    >
      {pages.map((pageStandings, pageIndex) => (
        <Page
          key={`page-${pageIndex}`}
          size="A4"
          orientation="landscape"
          style={styles.page}
        >
          <View>
            <Text style={styles.title}>{title}</Text>
            {subtitle && (
              <Text style={styles.subtitle}>{subtitle}</Text>
            )}
            <Text style={styles.generatedAt}>
              {`Generado el ${generatedLabel}`}
            </Text>
            <Text style={styles.legend}>{LEGEND}</Text>
          </View>

          <View style={styles.tableHeader}>
            {COLUMNS.map((column) => (
              <Text
                key={column.label}
                style={[
                  styles.cell,
                  { width: column.width, textAlign: column.align },
                ]}
              >
                {column.label}
              </Text>
            ))}
          </View>

          {pageStandings.map((standing, rowIndex) => {
            const absoluteIndex = pageIndex * ROWS_PER_PAGE + rowIndex;

            return (
              <View
                key={standing.id}
                style={[
                  styles.row,
                  ...(rowIndex % 2 === 1 ? [styles.rowAlt] : []),
                ]}
                wrap={false}
              >
                {buildStandingCells(standing, absoluteIndex).map((value, cellIndex) => (
                  <Text
                    key={COLUMNS[cellIndex].label}
                    style={[
                      styles.cell,
                      {
                        width: COLUMNS[cellIndex].width,
                        textAlign: COLUMNS[cellIndex].align,
                      },
                      ...(cellIndex === 1 || cellIndex === 11
                        ? [styles.cellBold]
                        : []),
                    ]}
                  >
                    {value}
                  </Text>
                ))}
              </View>
            );
          })}

          {standings.length === 0 && (
            <Text style={styles.empty}>
              No hay estadísticas registradas para este torneo y categoría.
            </Text>
          )}

          <Text
            style={styles.footer}
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`}
          />
        </Page>
      ))}
    </Document>
  );
};

export default StandingsDocument;
