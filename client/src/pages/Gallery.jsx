import { useState } from 'react';
import { ImageIcon } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import Lightbox from '../components/Lightbox';
import { EmptyState, ErrorState, Loader } from '../components/States';
import { useApiData } from '../hooks/useApiData';
import { t } from '../i18n';

export default function Gallery() {
  const [activeIndex, setActiveIndex] = useState(-1);
  const { data, loading, error, reload } = useApiData('/gallery');
  const photos = Array.isArray(data) ? data : [];

  return (
    <>
      <SEOHead title={t('meta.galleryTitle')} description={t('gallery.subtitle')} />
      <section className="page-hero page-hero--gallery">
        <div className="container">
          <span className="eyebrow">{t('gallery.eyebrow')}</span>
          <h1>{t('gallery.title')}</h1>
          <p>{t('gallery.subtitle')}</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          {loading ? (
            <Loader />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : photos.length ? (
            <div className="gallery-grid">
              {photos.map((photo, index) => (
                <button
                  type="button"
                  className="gallery-grid__item"
                  key={photo.id}
                  onClick={() => setActiveIndex(index)}
                  aria-label={t('gallery.imageAlt', { title: photo.title })}
                >
                  <img src={photo.image} alt={t('gallery.imageAlt', { title: photo.title })} loading="lazy" />
                  <span className="gallery-grid__caption">{photo.title}</span>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState title={t('gallery.emptyTitle')} text={t('gallery.emptyText')} icon={ImageIcon} />
          )}
        </div>
      </section>

      {activeIndex >= 0 && (
        <Lightbox
          photos={photos}
          index={activeIndex}
          onIndexChange={setActiveIndex}
          onClose={() => setActiveIndex(-1)}
        />
      )}
    </>
  );
}
