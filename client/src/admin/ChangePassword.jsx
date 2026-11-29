import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { api } from '../api';
import { t } from '../i18n';
import { AdminField, showError, useAdminUI } from './AdminUI';

export default function ChangePassword() {
  const { notify } = useAdminUI();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await api.post('/admin/change-password', form);
      notify(result.message || t('notify.passwordChanged'));
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showError(notify, err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.password.title')}</h1><p>{t('admin.password.subtitle')}</p></div>
      </div>
      <section className="admin-panel admin-panel--narrow">
        <form className="admin-form" onSubmit={submit}>
          <span className="admin-form-icon"><KeyRound size={26} /></span>
          <AdminField label={t('admin.password.current')}>
            <input type="password" required autoComplete="current-password" value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
          </AdminField>
          <AdminField label={t('admin.password.new')}>
            <input type="password" required minLength="8" autoComplete="new-password" value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
          </AdminField>
          <AdminField label={t('admin.password.confirm')}>
            <input type="password" required minLength="8" autoComplete="new-password" value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          </AdminField>
          <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
            {busy ? t('states.loading') : t('admin.password.button')}
          </button>
        </form>
      </section>
    </div>
  );
}
