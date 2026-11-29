import { useCallback, useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { api } from '../api';
import { formatDate, t } from '../i18n';
import { ErrorState, Loader } from '../components/States';
import { useAdminUI } from './AdminUI';

const statusKeys = {
  pending: 'admin.reservations.statusPending',
  confirmed: 'admin.reservations.statusConfirmed',
  cancelled: 'admin.reservations.statusCancelled',
};

export default function ReservationsAdmin() {
  const { notify, confirm } = useAdminUI();
  const [filters, setFilters] = useState({ date: '', status: '' });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (filters.date) params.set('date', filters.date);
    if (filters.status) params.set('status', filters.status);
    try {
      setRows(await api.get(`/admin/reservations?${params.toString()}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const setStatus = async (row, status) => {
    const question = status === 'confirmed'
      ? t('admin.reservations.confirmQuestion')
      : t('admin.reservations.cancelQuestion');
    if (!(await confirm(question))) return;
    try {
      await api.patch(`/admin/reservations/${row.id}`, { status });
      notify(t('notify.statusUpdated'));
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const remove = async (row) => {
    if (!(await confirm(t('admin.reservations.deleteQuestion')))) return;
    try {
      await api.delete(`/admin/reservations/${row.id}`);
      notify(t('notify.deleted'));
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.reservations.title')}</h1><p>{t('admin.reservations.subtitle')}</p></div>
      </div>

      <div className="admin-filters">
        <label className="admin-field">
          <span>{t('admin.reservations.filterDate')}</span>
          <input type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
        </label>
        <label className="admin-field">
          <span>{t('admin.reservations.filterStatus')}</span>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">{t('admin.reservations.statusAll')}</option>
            <option value="pending">{t('admin.reservations.statusPending')}</option>
            <option value="confirmed">{t('admin.reservations.statusConfirmed')}</option>
            <option value="cancelled">{t('admin.reservations.statusCancelled')}</option>
          </select>
        </label>
        <button className="admin-btn admin-btn--ghost" onClick={() => setFilters({ date: '', status: '' })}>{t('actions.refresh')}</button>
      </div>

      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <section className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.reservations.table.guest')}</th>
                  <th>{t('admin.reservations.table.contact')}</th>
                  <th>{t('admin.reservations.table.date')}</th>
                  <th>{t('admin.reservations.table.guests')}</th>
                  <th>{t('admin.reservations.table.notes')}</th>
                  <th>{t('admin.reservations.table.status')}</th>
                  <th>{t('admin.reservations.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td><strong>{row.name}</strong></td>
                    <td><small>{row.phone}</small>{row.email && <small>{row.email}</small>}</td>
                    <td>{formatDate(row.date)}, {row.time}</td>
                    <td>{row.guests}</td>
                    <td><small>{row.notes || '—'}</small></td>
                    <td><span className={`admin-badge admin-badge--${row.status}`}>{t(statusKeys[row.status])}</span></td>
                    <td>
                      <div className="admin-row-actions">
                        {row.status !== 'confirmed' && (
                          <button className="admin-icon-btn admin-icon-btn--success" onClick={() => setStatus(row, 'confirmed')} aria-label={t('admin.reservations.confirmAction')}><Check size={16} /></button>
                        )}
                        {row.status !== 'cancelled' && (
                          <button className="admin-icon-btn" onClick={() => setStatus(row, 'cancelled')} aria-label={t('admin.reservations.cancelAction')}><X size={16} /></button>
                        )}
                        <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => remove(row)} aria-label={t('actions.delete')}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="admin-empty">{t('admin.reservations.empty')}</p>}
          </div>
        </section>
      )}
    </div>
  );
}
