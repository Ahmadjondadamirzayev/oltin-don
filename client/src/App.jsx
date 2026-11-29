import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { Loader } from './components/States';
import { SiteProvider } from './context/SiteContext';
import { t } from './i18n';
import Home from './pages/Home';
import Menu from './pages/Menu';
import About from './pages/About';
import Gallery from './pages/Gallery';
import Reservation from './pages/Reservation';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import { adminPath } from './adminPath';

// Split the private area into its own chunk; the public UI has no link to it.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <SiteProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/menyu" element={<Menu />} />
          <Route path="/biz-haqimizda" element={<About />} />
          <Route path="/galereya" element={<Gallery />} />
          <Route path="/stol-band-qilish" element={<Reservation />} />
          <Route path="/aloga" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path={adminPath}
          element={<Suspense fallback={<Loader label={t('states.loading')} />}><AdminApp /></Suspense>}
        />
        <Route
          path={`${adminPath}/*`}
          element={<Suspense fallback={<Loader label={t('states.loading')} />}><AdminApp /></Suspense>}
        />
      </Routes>
    </SiteProvider>
  );
}
