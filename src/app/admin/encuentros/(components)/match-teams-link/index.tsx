'use client';

import type { FC, ReactNode } from 'react';
import Link from 'next/link';
import { ROUTES } from '@/shared/constants/routes';
import { useMediaQuery } from '@/hooks/use-media-query';

type Props = Readonly<{
  matchId: string;
  localName: string;
  visitorName: string;
  children: ReactNode;
}>;

// From md (tablet) up, the score inputs are editable and the details button is
// available, so the whole cell must not be a link. On mobile the cell is the
// only way to reach the match details.
export const MatchTeamsLink: FC<Props> = ({
  matchId,
  localName,
  visitorName,
  children,
}) => {
  const isTabletUp = useMediaQuery('(min-width: 768px)');

  if (isTabletUp) {
    return (
      <>{children}</>
    );
  }

  return (
    <Link
      href={ROUTES.ADMIN_MATCHES_SHOW(matchId)}
      aria-label={`Ver detalles del encuentro entre ${localName} y ${visitorName}`}
    >
      {children}
    </Link>
  );
};
