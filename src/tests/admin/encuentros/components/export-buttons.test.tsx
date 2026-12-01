import { render, screen } from '@testing-library/react';
import { ExportButtons } from '@/app/admin/encuentros/(components)/export-buttons';
import { ROUTES } from '@/shared/constants/routes';

const getLink = (name: RegExp) => screen.getByRole('link', { name });

describe('Test on <ExportButtons /> admin component', () => {
  test('Should build both links with only the tournament and category', () => {
    render(
      <ExportButtons tournament="copa" category="2017" />,
    );

    const pdfHref = getLink(/pdf/i).getAttribute('href') ?? '';
    const csvHref = getLink(/csv/i).getAttribute('href') ?? '';
    const pdfParams = new URL(pdfHref, 'http://localhost').searchParams;
    const csvParams = new URL(csvHref, 'http://localhost').searchParams;

    expect(getLink(/pdf/i)).toHaveAttribute('download');
    expect(getLink(/csv/i)).toHaveAttribute('download');

    expect(pdfParams.get('formato')).toBe('pdf');
    expect(csvParams.get('formato')).toBe('csv');
    expect(pdfParams.get('tournament')).toBe('copa');
    expect(pdfParams.get('category')).toBe('2017');
    expect(pdfHref).toContain(ROUTES.ADMIN_MATCHES_EXPORT);

    expect(Array.from(pdfParams.keys())).toEqual(['formato', 'tournament', 'category']);
    expect(Array.from(csvParams.keys())).toEqual(['formato', 'tournament', 'category']);
  });
});
