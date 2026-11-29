import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  ArrowLeft, CalendarCheck, Coffee, Images, KeyRound, LayoutDashboard,
  LogOut, Mail, Menu, Settings, Star, X,
} from 'lucide-react';
import { api } from '../api';
import { adminPath } from '../adminPath';
import { t } from '../i18n';
import SEOHead from '../components/SEOHead';
import { useAdminUI } from './AdminUI';

const navItems = [
  { to: adminPath, key: 'admin.sidebar.dashboard', icon: LayoutDashboard, end: true },
  { to: 'menyu', key: 'admin.sidebar.menu', icon: Coffee },
  { to: 'band-qilishlar', key: 'admin.sidebar.reservations', icon: CalendarCheck },
  { to: 'xabarlar', key: 'admin.sidebar.messages', icon: Mail },
  { to: 'galereya', key: 'admin.sidebar.gallery', icon: Images },
  { to: 'sharhlar', key: 'admin.sidebar.reviews', icon: Star },
  { to: 'sozlamalar', key: 'admin.sidebar.settings', icon: Settings },
  { to: 'parol', key: 'admin.sidebar.password', icon: KeyRound },
];

export default function AdminLayout({ admin, onLogout, children }) {
  const [open, setOpen] = useState(false);
  const { notify } = useAdminUI();

  const logout = async () => {
    try {
      await api.post('/admin/logout');
      notify(t('notify.loggedOut'));
      onLogout();
    } catch (error) {
      notify(error.message, 'error');
      onLogout();
    }
  };

  return (
    <div className="admin-shell">
      <SEOHead title={t('meta.adminTitle')} description={t('meta.defaultDescription')} noindex />

      <aside className={`admin-sidebar ${open ? 'is-open' : ''}`}>
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__mark">OD</span>
          <div><strong>{t('admin.brand')}</strong><small>{t('meta.siteName')}</small></div>
          <button type="button" className="admin-sidebar__close" onClick={() => setOpen(false)} aria-label={t('actions.close')}><X size={20} /></button>
        </div>
        <nav>
          {navItems.map(({ to, key, icon: Icon, end }) => (
            <NavLink key={key} to={to} end={end} onClick={() => setOpen(false)}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'is-active' : ''}`}>
              <Icon size={18} aria-hidden="true" /> {t(key)}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__bottom">
          <Link to="/" className="admin-nav-link"><ArrowLeft size={18} /> {t('admin.sidebar.backToSite')}</Link>
          <button type="button" className="admin-nav-link" onClick={logout}><LogOut size={18} /> {t('admin.sidebar.logout')}</button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-menu-btn" onClick={() => setOpen(true)} aria-label={t('nav.openMenu')}>
            <Menu size={22} />
          </button>
          <div className="admin-topbar__title">
            <strong>{t('admin.brand')}</strong>
            <span>{t('admin.dashboard.welcome', { name: admin.username })}</span>
          </div>
          <span className="admin-avatar">{admin.username.slice(0, 2).toUpperCase()}</span>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
