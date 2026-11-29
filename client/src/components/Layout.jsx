import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';
import { t } from '../i18n';

/** Public site shell. The admin panel has its own layout. */
export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">{t('nav.skipToContent')}</a>
      <ScrollToTop />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
