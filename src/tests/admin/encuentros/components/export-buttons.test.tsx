import { render, screen } from '@testing-library/react';
import { ExportButtons } from '@/app/admin/encuentros/(components)/export-buttons';
import { MATCH_MODE, MATCH_STATUS } from '@/shared/enums';
import { ROUTES } from '@/shared/constants/routes';

const getLink = (name: RegExp) => screen.getByRole('link', { name });

describe('Test on <ExportButtons /> admin component', () => {
  test('Should build both links with the required filters', () => {
    render(
      <ExportButtons tournament="copa" category="2017" />,
    );

    const pdfParams = new URL(getLink(/pdf/i).getAttribute('href') ?? '', 'http://localhost').searchParams;
    const csvParams = new URL(getLink(/csv/i).getAttribute('href') ?? '', 'http://localhost').searchParams;

    expect(getLink(/pdf/i)).toHaveAttribute('download');
    expect(getLink(/csv/i)).toHaveAttribute('download');

    expect(pdfParams.get('formato')).toBe('pdf');
    expect(csvParams.get('formato')).toBe('csv');
    expect(pdfParams.get('tournament')).toBe('copa');
    expect(pdfParams.get('category')).toBe('2017');
    expect(getLink(/pdf/i).getAttribute('href')).toContain(ROUTES.ADMIN_MATCHES_EXPORT);
  });

  test('Should forward every optional filter to the export URL', () => {
    render(
      <ExportButtons
        tournament="copa"
        category="2017"
        query="chivas vs atlas"
        status={MATCH_STATUS.COMPLETED}
        mode={MATCH_MODE.LEAGUE}
        sortWeek="desc"
        sortMatchDate="desc"
      />,
    );

    const params = new URL(
      getLink(/pdf/i).getAttribute('href') ?? '',
      'http://localhost',
    ).searchParams;

    expect(params.get('query')).toBe('chivas vs atlas');
    expect(params.get('status')).toBe(MATCH_STATUS.COMPLETED);
    expect(params.get('mode')).toBe(MATCH_MODE.LEAGUE);
    expect(params.get('sort-week')).toBe('desc');
    expect(params.get('sort-match-date')).toBe('desc');
  });

  test('Should omit the filters that are not present', () => {
    render(<ExportButtons tournament="copa" category="2017" />);

    const params = new URL(
      getLink(/csv/i).getAttribute('href') ?? '',
      'http://localhost',
    ).searchParams;

    expect(params.has('query')).toBe(false);
    expect(params.has('status')).toBe(false);
    expect(params.has('mode')).toBe(false);
    expect(params.has('sort-week')).toBe(false);
    expect(params.has('sort-match-date')).toBe(false);
  });
});
