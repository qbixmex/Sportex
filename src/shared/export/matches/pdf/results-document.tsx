import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { formatInTimeZone } from 'date-fns-tz';
import { es } from 'date-fns/locale';
import type { ExportableMatch } from '../exportable-match';
import { formatMatchForExport } from '../format-match-for-export';
import { sortMatchesForExport, type ExportSortOptions } from '../sort-matches-for-export';

const TIME_ZONE = 'America/Mexico_City';
const ROWS_PER_PAGE = 24;

const COLUMNS = [
  { label: 'Jornada', width: 50, align: 'center' },
  { label: 'Fecha', width: 60, align: 'left' },
  { label: 'Hora', width: 50, align: 'center' },
  { label: 'Sede', width: 118, align: 'left' },
  { label: 'Local', width: 160, align: 'right' },
  { label: 'Marcador', width: 62, align: 'center' },
  { label: 'Visitante', width: 160, align: 'left' },
  { label: 'Modalidad', width: 62, align: 'center' },
  { label: 'Estado', width: 70, align: 'center' },
] as const;

const styles = StyleSheet.create({
  page: {
    paddingTop: 24,
    paddingBottom: 34,
    paddingHorizontal: 24,
    fontSize: 8,
    fontFamily: 'Helvetica',
    color: '#1e293b',
  },
  title: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#059669',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 8.5,
    color: '#334155',
    marginBottom: 2,
  },
  filterSummary: {
    fontSize: 7.5,
    color: '#334155',
    marginBottom: 2,
  },
  generatedAt: {
    fontSize: 7,
    color: '#64748b',
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#065f46',
    color: '#ecfdf5',
    fontFamily: 'Helvetica-Bold',
    fontSize: 7.5,
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: '#cbd5e1',
    paddingVertical: 3,
    minHeight: 16,
  },
  rowAlt: {
    backgroundColor: '#f1f5f9',
  },
  cell: {
    paddingHorizontal: 3,
  },
  cellBold: {
    fontFamily: 'Helvetica-Bold',
  },
  empty: {
    marginTop: 24,
    fontSize: 9,
    color: '#64748b',
  },
  footer: {
    position: 'absolute',
    bottom: 16,
    left: 24,
    right: 24,
    fontSize: 7,
    color: '#64748b',
    textAlign: 'center',
  },
});

export type ResultsDocumentProps = {
  matches: ExportableMatch[];
  tournamentName: string;
  categoryName: string;
  /** Document heading. Defaults to the public report title. */
  title?: string;
  /** Line printed under the heading with the tournament, category and scope. */
  subtitle?: string;
  /** Extra line describing the filters applied to the export. */
  filterSummary?: string;
  sortOptions?: ExportSortOptions;
  generatedAt: Date;
};

const DEFAULT_TITLE = 'Rol de Juegos y Resultados';

const truncate = (value: string, max: number): string =>
  value.length > max ? `${value.slice(0, max - 3)}...` : value;

function chunk<T>(items: T[], size: number): T[][] {
  if (items.length === 0) return [[]];

  const pages: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    pages.push(items.slice(index, index + size));
  }

  return pages;
}

const buildCells = (match: ExportableMatch): string[] => {
  const row = formatMatchForExport(match);
  const score = row.localScore || row.visitorScore
    ? `${row.localScore || '-'} - ${row.visitorScore || '-'}`
    : '-';

  const penalties = row.localPenalties || row.visitorPenalties
    ? ` (${row.localPenalties || '-'}-${row.visitorPenalties || '-'})`
    : '';

  return [
    row.week === 'Sin jornada' ? '—' : row.week,
    row.date === 'No definida' ? '—' : row.date,
    row.time === 'No definida' ? '—' : row.time,
    truncate(row.field === 'No definida' ? '—' : row.field, 26),
    truncate(row.local, 30),
    `${score}${penalties}`,
    truncate(row.visitor, 30),
    row.mode,
    row.status,
  ];
};

export const ResultsDocument = ({
  matches,
  tournamentName,
  categoryName,
  title = DEFAULT_TITLE,
  subtitle,
  filterSummary,
  sortOptions,
  generatedAt,
}: ResultsDocumentProps) => {
  const sorted = sortMatchesForExport(matches, sortOptions);
  const pages = chunk(sorted, ROWS_PER_PAGE);
  const generatedLabel = formatInTimeZone(
    generatedAt,
    TIME_ZONE,
    "dd 'de' LLLL 'de' y, HH:mm 'hrs'",
    { locale: es },
  );

  return (
    <Document
      title={`${title} - ${tournamentName} - ${categoryName}`}
      author="Sportex"
      subject="Rol de Juegos y Resultados"
    >
      {pages.map((pageMatches, pageIndex) => (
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
            {filterSummary && (
              <Text style={styles.filterSummary}>{filterSummary}</Text>
            )}
            <Text style={styles.generatedAt}>
              {`Generado el ${generatedLabel}`}
            </Text>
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

          {pageMatches.map((match, rowIndex) => (
            <View
              key={match.id}
              style={[
                styles.row,
                ...(rowIndex % 2 === 1 ? [styles.rowAlt] : []),
              ]}
              wrap={false}
            >
              {buildCells(match).map((value, cellIndex) => (
                <Text
                  key={COLUMNS[cellIndex].label}
                  style={[
                    styles.cell,
                    {
                      width: COLUMNS[cellIndex].width,
                      textAlign: COLUMNS[cellIndex].align,
                    },
                    ...(cellIndex === 5 || cellIndex === 4 || cellIndex === 6
                      ? [styles.cellBold]
                      : []),
                  ]}
                >
                  {value}
                </Text>
              ))}
            </View>
          ))}

          {sorted.length === 0 && (
            <Text style={styles.empty}>
              No hay encuentros registrados con los filtros seleccionados.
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

export default ResultsDocument;
