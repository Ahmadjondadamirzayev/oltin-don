import { useCallback, useEffect, useState } from 'react';
import { Edit2, EyeOff, Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import { formatDate, t } from '../i18n';
import { ErrorState, Loader } from '../components/States';
import { AdminField, AdminModal, showError, useAdminUI } from './AdminUI';

const emptyReview = () => ({ name: '', role: '', rating: 5, text: '', avatar: '', hidden: false });

export default function ReviewsAdmin() {
  const { notify, confirm } = useAdminUI();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyReview());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRows(await api.get('/admin/reviews'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, []);

  const openForm = (review) => {
    setEditing(review || null);
    setForm(review ? {
      name: review.name, role: review.role, rating: review.rating,
      text: review.text, avatar: review.avatar || '', hidden: Boolean(review.hidden),
    } : emptyReview());
    setOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    try {
      const payload = { ...form, rating: Number(form.rating) };
      if (editing) await api.put(`/admin/reviews/${editing.id}`, payload);
      else await api.post('/admin/reviews', payload);
      notify(t('notify.saved'));
      setOpen(false);
      load();
    } catch (err) {
      showError(notify, err);
    }
  };

  const toggleHidden = async (review) => {
    try {
      await api.put(`/admin/reviews/${review.id}`, {
        name: review.name, role: review.role, rating: review.rating,
        text: review.text, avatar: review.avatar, hidden: !review.hidden,
      });
      notify(t('notify.saved'));
      load();
    } catch (err) {
      showError(notify, err);
    }
  };

  const remove = async (review) => {
    if (!(await confirm(t('admin.reviews.deleteQuestion')))) return;
    try {
      await api.delete(`/admin/reviews/${review.id}`);
      notify(t('notify.deleted'));
      load();
    } catch (err) {
      showError(notify, err);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.reviews.title')}</h1><p>{t('admin.reviews.subtitle')}</p></div>
        <button className="admin-btn admin-btn--primary" onClick={() => openForm(null)}><Plus size={16} /> {t('admin.reviews.newReview')}</button>
      </div>

      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <section className="admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t('admin.reviews.table.author')}</th>
                  <th>{t('admin.reviews.table.rating')}</th>
                  <th>{t('admin.reviews.table.text')}</th>
                  <th>{t('admin.reviews.table.status')}</th>
                  <th>{t('admin.reviews.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((review) => (
                  <tr key={review.id}>
                    <td><strong>{review.name}</strong><small>{review.role}</small></td>
                    <td>{'★'.repeat(review.rating)}<span className="muted">{'☆'.repeat(5 - review.rating)}</span></td>
                    <td><small>{review.text.slice(0, 90)}…</small></td>
                    <td>
                      <span className={`admin-badge ${review.hidden ? 'admin-badge--pending' : 'admin-badge--confirmed'}`}>
                        {review.hidden ? t('admin.menu.hidden') : t('admin.menu.visible')}
                      </span>
                      <small>{formatDate(review.created_at)}</small>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="admin-icon-btn" onClick={() => openForm(review)} aria-label={t('actions.edit')}><Edit2 size={16} /></button>
                        <button className="admin-icon-btn" onClick={() => toggleHidden(review)} aria-label={review.hidden ? t('actions.details') : t('admin.reviews.fields.hidden')}><EyeOff size={16} /></button>
                        <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => remove(review)} aria-label={t('actions.delete')}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="admin-empty">{t('admin.reviews.empty')}</p>}
          </div>
        </section>
      )}

      {open && (
        <AdminModal title={editing ? t('admin.reviews.editReview') : t('admin.reviews.newReview')} onClose={() => setOpen(false)} wide>
          <form className="admin-form" onSubmit={save}>
            <div className="admin-form-row">
              <AdminField label={t('admin.reviews.fields.name')}>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </AdminField>
              <AdminField label={t('admin.reviews.fields.role')}>
                <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
              </AdminField>
            </div>
            <div className="admin-form-row">
              <AdminField label={t('admin.reviews.fields.rating')}>
                <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
                  {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </AdminField>
              <AdminField label={t('admin.reviews.fields.avatar')}>
                <input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="https://…" />
              </AdminField>
            </div>
            <AdminField label={t('admin.reviews.fields.text')}>
              <textarea rows="4" required value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
            </AdminField>
            <label className="admin-check">
              <input type="checkbox" checked={form.hidden} onChange={(e) => setForm({ ...form, hidden: e.target.checked })} />
              {t('admin.reviews.fields.hidden')}
            </label>
            <div className="admin-modal__actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setOpen(false)}>{t('actions.cancel')}</button>
              <button type="submit" className="admin-btn admin-btn--primary">{t('actions.save')}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
