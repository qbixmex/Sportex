/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';

export const useMediaQuery = (query: string) => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const matchMedia = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    matchMedia.addEventListener('change', onChange);
    setMatches(matchMedia.matches);

    return () => {
      return matchMedia.removeEventListener('change', onChange);
    };
  }, [query]);

  return matches;
};
