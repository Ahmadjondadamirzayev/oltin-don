import { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { api } from '../api';
import { t } from '../i18n';
import { ErrorState, Loader } from '../components/States';
import { AdminField, showError, useAdminUI } from './AdminUI';

const tabs = [
  { key: 'general', label: 'admin.settings.tabGeneral' },
  { key: 'hero', label: 'admin.settings.tabHero' },
  { key: 'contact', label: 'admin.settings.tabContact' },
  { key: 'hours', label: 'admin.settings.tabHours' },
];

const textFields = [
  { key: 'cafe_name', label: 'admin.settings.fields.cafeName' },
  { key: 'logo_text', label: 'admin.settings.fields.logoText' },
  { key: 'tagline', label: 'admin.settings.fields.tagline' },
  { key: 'footer_blurb', label: 'admin.settings.fields.footerBlurb' },
  { key: 'about_title', label: 'admin.settings.fields.aboutTitle' },
  { key: 'about_teaser', label: 'admin.settings.fields.aboutTeaser' },
  { key: 'about_story_1', label: 'admin.settings.fields.aboutStory1' },
  { key: 'about_story_2', label: 'admin.settings.fields.aboutStory2' },
  { key: 'about_story_3', label: 'admin.settings.fields.aboutStory3' },
];

export default function SettingsAdmin() {
  const { notify } = useAdminUI();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('general');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setSettings(await api.get('/admin/settings'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const setValue = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
  const setSocial = (key, value) =>
    setSettings((current) => ({ ...current, socials: { ...current.socials, [key]: value } }));
  const setHour = (index, key, value) =>
    setSettings((current) => ({
      ...current,
      hours: current.hours.map((row, i) => (i === index ? { ...row, [key]: value } : row)),
    }));

  const uploadHero = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('image', file);
      const result = await api.upload('/admin/upload', data);
      setValue('hero_image', result.image);
      notify(t('notify.uploaded'));
    } catch (err) {
      showError(notify, err);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const updated = await api.put('/admin/settings', settings);
      setSettings(updated);
      notify(updated.message || t('notify.saved'));
    } catch (err) {
      showError(notify, err);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;
  if (error || !settings) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.settings.title')}</h1><p>{t('admin.settings.subtitle')}</p></div>
      </div>

      <form onSubmit={save}>
        <div className="admin-tabs">
          {tabs.map(({ key, label }) => (
            <button type="button" key={key} className={tab === key ? 'is-active' : ''} onClick={() => setTab(key)}>{t(label)}</button>
          ))}
        </div>

        <section className="admin-panel">
          {tab === 'general' && (
            <div className="admin-form-row admin-form-row--2">
              {textFields.map(({ key, label }) => (
                <AdminField key={key} label={t(label)}>
                  <textarea rows={key.startsWith('about') || key === 'footer_blurb' ? 3 : 1}
                    value={settings[key] || ''} onChange={(e) => setValue(key, e.target.value)} />
                </AdminField>
              ))}
            </div>
          )}

          {tab === 'hero' && (
            <div className="admin-form">
              <AdminField label={t('admin.settings.fields.heroHeadline')}>
                <input value={settings.hero_headline || ''} onChange={(e) => setValue('hero_headline', e.target.value)} />
              </AdminField>
              <AdminField label={t('admin.settings.fields.heroSubheadline')}>
                <textarea rows="3" value={settings.hero_subheadline || ''} onChange={(e) => setValue('hero_subheadline', e.target.value)} />
              </AdminField>
              <AdminField label={t('admin.settings.fields.heroImage')}>
                <input value={settings.hero_image || ''} onChange={(e) => setValue('hero_image', e.target.value)} placeholder="https://…" />
              </AdminField>
              <div className="admin-upload-row">
                <label className="admin-btn admin-btn--ghost">
                  <Upload size={16} /> {uploading ? t('states.loading') : t('admin.settings.fields.uploadHero')}
                  <input type="file" accept="image/*" hidden onChange={uploadHero} />
                </label>
                {settings.hero_image && <img className="admin-image-preview" src={settings.hero_image} alt="" />}
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <div className="admin-form-row admin-form-row--2">
              {[
                ['phone', 'admin.settings.fields.phone'],
                ['email', 'admin.settings.fields.email'],
                ['address', 'admin.settings.fields.address'],
                ['address_line2', 'admin.settings.fields.addressLine2'],
                ['map_query', 'admin.settings.fields.mapQuery'],
              ].map(([key, label]) => (
                <AdminField key={key} label={t(label)}>
                  <input value={settings[key] || ''} onChange={(e) => setValue(key, e.target.value)} />
                </AdminField>
              ))}
              {[
                ['instagram', 'admin.settings.fields.instagram'],
                ['facebook', 'admin.settings.fields.facebook'],
                ['telegram', 'admin.settings.fields.telegram'],
              ].map(([key, label]) => (
                <AdminField key={key} label={t(label)}>
                  <input value={settings.socials?.[key] || ''} onChange={(e) => setSocial(key, e.target.value)} placeholder="https://…" />
                </AdminField>
              ))}
            </div>
          )}

          {tab === 'hours' && (
            <div className="admin-hours-editor">
              {(settings.hours || []).map((row, index) => (
                <div className="admin-hours-row" key={index}>
                  <input value={row.day} onChange={(e) => setHour(index, 'day', e.target.value)} aria-label={t('admin.settings.fields.day')} />
                  <input type="time" value={row.closed ? '' : row.open} disabled={row.closed} onChange={(e) => setHour(index, 'open', e.target.value)} aria-label={t('admin.settings.fields.open')} />
                  <input type="time" value={row.closed ? '' : row.close} disabled={row.closed} onChange={(e) => setHour(index, 'close', e.target.value)} aria-label={t('admin.settings.fields.close')} />
                  <label className="admin-check">
                    <input type="checkbox" checked={Boolean(row.closed)} onChange={(e) => setHour(index, 'closed', e.target.checked)} />
                    {t('admin.settings.fields.closed')}
                  </label>
                </div>
              ))}
            </div>
          )}

          <div className="admin-panel__footer">
            <small>{t('admin.settings.saveHint')}</small>
            <button type="submit" className="admin-btn admin-btn--primary" disabled={busy}>
              <Save size={16} /> {busy ? t('states.loading') : t('actions.save')}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
