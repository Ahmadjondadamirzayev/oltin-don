import { useCallback, useEffect, useState } from 'react';
import { Eye, MailOpen, Trash2 } from 'lucide-react';
import { api } from '../api';
import { formatDate, t } from '../i18n';
import { ErrorState, Loader } from '../components/States';
import { AdminModal, useAdminUI } from './AdminUI';

export default function MessagesAdmin() {
  const { notify, confirm } = useAdminUI();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewing, setViewing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRows(await api.get(`/admin/messages${unreadOnly ? '?unread=1' : ''}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => { load(); }, [load]);

  const toggleRead = async (row) => {
    try {
      await api.patch(`/admin/messages/${row.id}`, { is_read: !row.is_read });
      notify(t('notify.readUpdated'));
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const remove = async (row) => {
    if (!(await confirm(t('admin.messages.deleteQuestion')))) return;
    try {
      await api.delete(`/admin/messages/${row.id}`);
      notify(t('notify.deleted'));
      if (viewing?.id === row.id) setViewing(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.messages.title')}</h1><p>{t('admin.messages.subtitle')}</p></div>
        <label className="admin-check admin-check--switch">
          <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} />
          {t('admin.messages.unreadOnly')}
        </label>
      </div>

      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <section className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.messages.table.sender')}</th>
                  <th>{t('admin.messages.table.subject')}</th>
                  <th>{t('admin.messages.table.message')}</th>
                  <th>{t('admin.messages.table.date')}</th>
                  <th>{t('admin.messages.table.status')}</th>
                  <th>{t('admin.messages.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className={row.is_read ? '' : 'admin-row--unread'}>
                    <td><strong>{row.name}</strong><small>{row.email}</small></td>
                    <td>{row.subject}</td>
                    <td><small>{row.message.slice(0, 70)}…</small></td>
                    <td>{formatDate(row.created_at)}</td>
                    <td><span className={`admin-badge ${row.is_read ? '' : 'admin-badge--pending'}`}>
                      {row.is_read ? t('admin.messages.read') : t('admin.messages.unread')}
                    </span></td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" onClick={() => setViewing(row)} aria-label={t('actions.details')}><Eye size={16} /></button>
                        <button className="admin-icon-btn" onClick={() => toggleRead(row)} aria-label={row.is_read ? t('admin.messages.markUnread') : t('admin.messages.markRead')}><MailOpen size={16} /></button>
                        <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => remove(row)} aria-label={t('actions.delete')}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="admin-empty">{t('admin.messages.empty')}</p>}
          </div>
        </section>
      )}

      {viewing && (
        <AdminModal title={viewing.subject} onClose={() => setViewing(null)}>
          <div className="admin-message-view">
            <p><strong>{viewing.name}</strong> — {viewing.email}</p>
            {viewing.phone && <p>{viewing.phone}</p>}
            <p>{viewing.message}</p>
            <small>{formatDate(viewing.created_at)}</small>
          </div>
          <div className="admin-modal__actions">
            <button className="admin-btn admin-btn--ghost" onClick={() => setViewing(null)}>{t('actions.close')}</button>
            <button className="admin-btn admin-btn--primary" onClick={() => { toggleRead(viewing); setViewing(null); }}>
              {viewing.is_read ? t('admin.messages.markUnread') : t('admin.messages.markRead')}
            </button>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
