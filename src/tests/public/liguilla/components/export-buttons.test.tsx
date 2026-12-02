import { render, screen } from '@testing-library/react';
import { ExportButtons } from '@/app/(public)/liguilla/(components)/export-buttons';
import { ROUTES } from '@/shared/constants/routes';

const props = {
  tournament: 'copa-febrero',
  category: '2017',
};

const getLink = (name: RegExp) => screen.getByRole('link', { name });

describe('Test on <ExportButtons /> public playoff matches component', () => {
  test('Should build both links with the tournament, category and format', () => {
    render(<ExportButtons {...props} />);

    const pdfHref = getLink(/pdf/i).getAttribute('href') ?? '';
    const csvHref = getLink(/csv/i).getAttribute('href') ?? '';
    const pdfParams = new URL(pdfHref, 'http://localhost').searchParams;
    const csvParams = new URL(csvHref, 'http://localhost').searchParams;

    expect(getLink(/pdf/i)).toHaveAttribute('download');
    expect(getLink(/csv/i)).toHaveAttribute('download');

    expect(pdfParams.get('format')).toBe('pdf');
    expect(csvParams.get('format')).toBe('csv');
    expect(pdfParams.get('tournament')).toBe(props.tournament);
    expect(pdfParams.get('category')).toBe(props.category);
    expect(csvParams.get('tournament')).toBe(props.tournament);
    expect(csvParams.get('category')).toBe(props.category);

    expect(pdfHref).toContain(ROUTES.PUBLIC_PLAYOFFS_EXPORT);
    expect(csvHref).toContain(ROUTES.PUBLIC_PLAYOFFS_EXPORT);
  });
});
