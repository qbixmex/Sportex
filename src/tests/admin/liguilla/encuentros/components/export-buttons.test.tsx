import { render, screen } from '@testing-library/react';
import { ExportButtons } from '@/app/admin/liguilla/[playoff_id]/encuentros/(components)/export-buttons';
import { ROUTES } from '@/shared/constants/routes';
import { playoffId } from '../mocks/playoff.mock';

const getLink = (name: RegExp) => screen.getByRole('link', { name });

describe('Test on <ExportButtons /> playoff matches component', () => {
  test('Should build both links with the playoff id and the format', () => {
    render(<ExportButtons playoffId={playoffId} />);

    const pdfHref = getLink(/pdf/i).getAttribute('href') ?? '';
    const csvHref = getLink(/csv/i).getAttribute('href') ?? '';
    const pdfParams = new URL(pdfHref, 'http://localhost').searchParams;
    const csvParams = new URL(csvHref, 'http://localhost').searchParams;

    expect(getLink(/pdf/i)).toHaveAttribute('download');
    expect(getLink(/csv/i)).toHaveAttribute('download');

    expect(pdfParams.get('format')).toBe('pdf');
    expect(csvParams.get('format')).toBe('csv');

    expect(pdfHref).toContain(ROUTES.ADMIN_PLAYOFFS_MATCHES_EXPORT(playoffId));
    expect(csvHref).toContain(ROUTES.ADMIN_PLAYOFFS_MATCHES_EXPORT(playoffId));

    expect(Array.from(pdfParams.keys())).toEqual(['format']);
    expect(Array.from(csvParams.keys())).toEqual(['format']);
  });
});
