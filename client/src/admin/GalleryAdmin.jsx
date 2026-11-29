import { useCallback, useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { api } from '../api';
import { t } from '../i18n';
import { ErrorState, Loader } from '../components/States';
import { AdminField, showError, useAdminUI } from './AdminUI';

export default function GalleryAdmin() {
  const { notify, confirm } = useAdminUI();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setPhotos(await api.get('/admin/gallery'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const data = new FormData();
      data.append('image', file);
      data.append('title', title);
      await api.upload('/admin/gallery/upload', data);
      notify(t('notify.uploaded'));
      setTitle('');
      load();
    } catch (err) {
      showError(notify, err);
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  const remove = async (photo) => {
    if (!(await confirm(t('admin.gallery.deleteQuestion')))) return;
    try {
      await api.delete(`/admin/gallery/${photo.id}`);
      notify(t('notify.deleted'));
      load();
    } catch (err) {
      showError(notify, err);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div><h1>{t('admin.gallery.title')}</h1><p>{t('admin.gallery.subtitle')}</p></div>
      </div>

      <section className="admin-panel">
        <div className="admin-upload-panel">
          <AdminField label={t('admin.gallery.fields.title')}>
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t('gallery.title')} />
          </AdminField>
          <label className="admin-btn admin-btn--primary">
            <Upload size={16} /> {busy ? t('states.loading') : t('actions.upload')}
            <input type="file" accept="image/*" hidden onChange={upload} />
          </label>
        </div>
      </section>

      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <section className="admin-panel">
          {photos.length ? (
            <div className="admin-photo-grid">
              {photos.map((photo) => (
                <figure key={photo.id} className="admin-photo-card">
                  <img src={photo.image} alt={photo.title} loading="lazy" />
                  <figcaption>
                    <span>{photo.title}</span>
                    <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => remove(photo)} aria-label={t('actions.delete')}><Trash2 size={16} /></button>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : <p className="admin-empty">{t('admin.gallery.empty')}</p>}
        </section>
      )}
    </div>
  );
}
