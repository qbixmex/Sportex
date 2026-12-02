import { StyleSheet } from '@react-pdf/renderer';

/** Shared styles for the page layout, table header, rows and footer. */
export const styles = StyleSheet.create({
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
    marginBottom: 4,
  },
  legend: {
    fontSize: 6.5,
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
