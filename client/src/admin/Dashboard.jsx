import { useEffect, useState } from 'react';
import { CalendarCheck, Coffee, Image, Mail, Star } from 'lucide-react';
import { api } from '../api';
import { formatDate, t } from '../i18n';
import { ErrorState, Loader } from '../components/States';
import { useAdminUI } from './AdminUI';

const statusKeys = {
  pending: 'admin.reservations.statusPending',
  confirmed: 'admin.reservations.statusConfirmed',
  cancelled: 'admin.reservations.statusCancelled',
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { notify } = useAdminUI();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setData(await api.get('/admin/dashboard'));
    } catch (err) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <Loader />;
  if (error || !data) return <ErrorState message={error} onRetry={load} />;

  const stats = [
    { label: t('admin.dashboard.todayReservations'), value: data.todayReservations, icon: CalendarCheck },
    { label: t('admin.dashboard.newMessages'), value: data.newMessages, icon: Mail },
    { label: t('admin.dashboard.menuItems'), value: data.menuItems, icon: Coffee },
    { label: t('admin.dashboard.pending'), value: data.pendingReservations, icon: Star },
  ];

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.dashboard.title')}</h1><p>{t('admin.dashboard.subtitle')}</p></div>
      </div>

      <div className="admin-stats">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="admin-stat" key={label}>
            <span className="admin-stat__icon"><Icon size={20} /></span>
            <div><strong>{value}</strong><span>{label}</span></div>
          </div>
        ))}
      </div>

      <div className="admin-two-col">
        <section className="admin-panel">
          <div className="admin-panel__head"><h2>{t('admin.dashboard.recentReservations')}</h2></div>
          {data.recentReservations?.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>{t('admin.reservations.table.guest')}</th><th>{t('admin.reservations.table.date')}</th><th>{t('admin.reservations.table.status')}</th></tr></thead>
                <tbody>
                  {data.recentReservations.map((row) => (
                    <tr key={row.id}>
                      <td><strong>{row.name}</strong><small>{row.phone}</small></td>
                      <td>{formatDate(row.date)}, {row.time}</td>
                      <td><span className={`admin-badge admin-badge--${row.status}`}>{t(statusKeys[row.status])}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="admin-empty">{t('admin.dashboard.noReservations')}</p>}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__head"><h2>{t('admin.dashboard.recentMessages')}</h2></div>
          {data.recentMessages?.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>{t('admin.messages.table.sender')}</th><th>{t('admin.messages.table.subject')}</th><th>{t('admin.messages.table.date')}</th></tr></thead>
                <tbody>
                  {data.recentMessages.map((row) => (
                    <tr key={row.id}>
                      <td><strong>{row.name}</strong><small>{!row.is_read && t('admin.messages.unread')}</small></td>
                      <td>{row.subject}</td>
                      <td>{formatDate(row.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="admin-empty">{t('admin.dashboard.noMessages')}</p>}
        </section>
      </div>

      <div className="admin-mini-stats">
        <span><Image size={16} /> {t('admin.dashboard.galleryPhotos')}: {data.galleryPhotos}</span>
        <span><Star size={16} /> {t('admin.reviews.title')}: {data.reviews}</span>
        <span><Image size={16} /> {t('admin.gallery.title')}: {data.galleryPhotos}</span>
      </div>
    </div>
  );
}
