import { render, screen } from '@testing-library/react';
import { MatchTeamsLink } from '@/app/admin/encuentros/(components)/match-teams-link';
import { ROUTES } from '@/shared/constants/routes';

const matchId = '0251b9bf-55e5-48fb-ae2c-6fcdad308d13';
const localName = 'Equipo local';
const visitorName = 'Equipo visitante';

const mockMatchMedia = (matches: boolean) => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
};

describe('Tests on <MatchTeamsLink /> component', () => {
  const renderComponent = () => {
    render(
      <MatchTeamsLink
        matchId={matchId}
        localName={localName}
        visitorName={visitorName}
      >
        <span>marcador</span>
      </MatchTeamsLink>,
    );

    return {
      link: () => screen.queryByRole('link', {
        name: `Ver detalles del encuentro entre ${localName} y ${visitorName}`,
      }),
    };
  };

  beforeEach(() => {
    mockMatchMedia(false);
  });

  test('Should wrap its content in a link to the match details on mobile', () => {
    const { link } = renderComponent();

    expect(link()).toBeInTheDocument();
    expect(link()).toHaveAttribute('href', ROUTES.ADMIN_MATCHES_SHOW(matchId));
    expect(screen.getByText('marcador')).toBeInTheDocument();
  });

  test('Should render its content without a link from tablet width up', () => {
    mockMatchMedia(true);

    const { link } = renderComponent();

    expect(link()).not.toBeInTheDocument();
    expect(screen.getByText('marcador')).toBeInTheDocument();
  });
});
