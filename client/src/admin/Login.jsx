import { useState } from 'react';
import { Coffee, Lock } from 'lucide-react';
import { api } from '../api';
import { t } from '../i18n';
import SEOHead from '../components/SEOHead';

export default function Login({ onSuccess }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const admin = await api.post('/admin/login', form);
      onSuccess(admin);
    } catch (err) {
      setError(err.message || t('admin.login.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login-page">
      <SEOHead noindex title={t('meta.adminTitle')} description={t('admin.login.subtitle')} />
      <form className="admin-login-card" onSubmit={submit}>
        <span className="admin-login-card__icon"><Coffee size={30} aria-hidden="true" /></span>
        <h1>{t('admin.login.title')}</h1>
        <p>{t('admin.login.subtitle')}</p>

        <label className="admin-field">
          <span>{t('admin.login.username')}</span>
          <input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })}
            placeholder={t('admin.login.usernamePlaceholder')} autoComplete="username" required />
        </label>
        <label className="admin-field">
          <span>{t('admin.login.password')}</span>
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder={t('admin.login.passwordPlaceholder')} autoComplete="current-password" required />
        </label>

        {error && <div className="admin-form-error" role="alert"><Lock size={15} /> {error}</div>}
        <button type="submit" className="admin-btn admin-btn--primary admin-btn--full" disabled={busy}>
          {busy ? t('states.loading') : t('admin.login.button')}
        </button>
      </form>
    </div>
  );
}
