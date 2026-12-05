import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Scroll to the top whenever the page (not the query string) changes
export default function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}
