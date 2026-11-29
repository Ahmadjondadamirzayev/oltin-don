import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CalendarCheck, Menu as MenuIcon, X } from 'lucide-react';
import { t } from '../i18n';
import { useSite } from '../context/SiteContext';

const links = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/menyu', key: 'nav.menu' },
  { to: '/biz-haqimizda', key: 'nav.about' },
  { to: '/galereya', key: 'nav.gallery' },
  { to: '/aloga', key: 'nav.contact' },
];

/** Sticky, mobile-first header with an accessible hamburger menu. */
export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { settings } = useSite();
  const name = settings?.cafe_name || t('meta.siteName');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label={name}>
          <span className="brand__mark">{settings?.logo_text || 'OD'}</span>
          <span className="brand__name">{name}</span>
        </Link>

        <button
          type="button"
          className="hamburger"
          aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={24} /> : <MenuIcon size={24} />}
        </button>

        <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label={t('nav.menu')}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `main-nav__link ${isActive ? 'is-active' : ''}`}
            >
              {t(link.key)}
            </NavLink>
          ))}
          <Link to="/stol-band-qilish" className="btn btn--small btn--primary nav-reserve">
            <CalendarCheck size={16} aria-hidden="true" /> {t('nav.reserve')}
          </Link>
        </nav>
      </div>
    </header>
  );
}
