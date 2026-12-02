import { render, screen } from '@testing-library/react';
import { ExportButtons } from '@/app/admin/estadisticas/(components)/export-buttons';
import { ROUTES } from '@/shared/constants/routes';

const props = {
  tournament: 'liga-de-prueba',
  category: 'sub-17',
};

const getLink = (name: RegExp) => screen.getByRole('link', { name });

describe('Test on <ExportButtons /> admin standings component', () => {
  test('Should build both links with the tournament, category and format', () => {
    render(<ExportButtons {...props} />);

    const pdfHref = getLink(/pdf/i).getAttribute('href') ?? '';
    const csvHref = getLink(/csv/i).getAttribute('href') ?? '';

    expect(getLink(/pdf/i)).toHaveAttribute('download');
    expect(getLink(/csv/i)).toHaveAttribute('download');

    expect(pdfHref).toContain(ROUTES.ADMIN_STANDINGS_EXPORT);
    expect(csvHref).toContain(ROUTES.ADMIN_STANDINGS_EXPORT);
    expect(pdfHref).toContain('formato=pdf');
    expect(csvHref).toContain('formato=csv');
    expect(pdfHref).toContain(`tournament=${props.tournament}`);
    expect(csvHref).toContain(`category=${props.category}`);
  });
});
