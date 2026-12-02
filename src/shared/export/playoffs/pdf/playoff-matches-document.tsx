import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { formatInTimeZone } from 'date-fns-tz';
import { es } from 'date-fns/locale';
import type { ExportablePlayoffMatch } from '../exportable-playoff-match';
import { formatPlayoffMatchForExport } from '../format-playoff-match-for-export';

const TIME_ZONE = 'America/Mexico_City';
const ROWS_PER_PAGE = 24;

const COLUMNS = [
  { label: 'Ronda', width: 96, align: 'left' },
  { label: 'Grupo', width: 50, align: 'center' },
  { label: 'Fecha', width: 58, align: 'left' },
  { label: 'Hora', width: 46, align: 'center' },
  { label: 'Sede', width: 120, align: 'left' },
  { label: 'Local', width: 140, align: 'right' },
  { label: 'Marcador', width: 68, align: 'center' },
  { label: 'Visitante', width: 140, align: 'left' },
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

export type PlayoffMatchesDocumentProps = {
  matches: ExportablePlayoffMatch[];
  tournamentName: string;
  categoryName: string | null;
  /** Document heading. Defaults to the playoff report title. */
  title?: string;
  /** Line printed under the heading with the tournament and category. */
  subtitle?: string;
  generatedAt: Date;
};

const DEFAULT_TITLE = 'Reporte de Encuentros de Liguilla';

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

const buildCells = (match: ExportablePlayoffMatch): string[] => {
  const row = formatPlayoffMatchForExport(match);
  const score = row.localScore || row.visitorScore
    ? `${row.localScore || '-'} - ${row.visitorScore || '-'}`
    : '-';

  const penalties = row.localPenalties || row.visitorPenalties
    ? ` (${row.localPenalties || '-'}-${row.visitorPenalties || '-'})`
    : '';

  return [
    row.round,
    row.group,
    row.date === 'No definida' ? '—' : row.date,
    row.time === 'No definida' ? '—' : row.time,
    truncate(row.field === 'No definida' ? '—' : row.field, 26),
    truncate(row.local, 30),
    `${score}${penalties}`,
    truncate(row.visitor, 30),
    row.status,
  ];
};

export const PlayoffMatchesDocument = ({
  matches,
  tournamentName,
  categoryName,
  title = DEFAULT_TITLE,
  subtitle,
  generatedAt,
}: PlayoffMatchesDocumentProps) => {
  const pages = chunk(matches, ROWS_PER_PAGE);
  const generatedLabel = formatInTimeZone(
    generatedAt,
    TIME_ZONE,
    "dd 'de' LLLL 'de' y, HH:mm 'hrs'",
    { locale: es },
  );

  return (
    <Document
      title={`${title} - ${tournamentName} - ${categoryName ?? 'Sin categoría'}`}
      author="Sportex"
      subject="Encuentros de liguilla"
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
                    ...(cellIndex === 5 || cellIndex === 6 || cellIndex === 7
                      ? [styles.cellBold]
                      : []),
                  ]}
                >
                  {value}
                </Text>
              ))}
            </View>
          ))}

          {matches.length === 0 && (
            <Text style={styles.empty}>
              No hay encuentros de liguilla registrados.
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

export default PlayoffMatchesDocument;
