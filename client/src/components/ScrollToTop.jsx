import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Reset scroll position on route changes (except hash links). */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}
