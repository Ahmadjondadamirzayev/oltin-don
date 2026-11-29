import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { t } from '../i18n';

/** Full-screen gallery viewer with keyboard navigation. */
export default function Lightbox({ photos, index, onClose, onIndexChange }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onIndexChange((index - 1 + photos.length) % photos.length);
      if (event.key === 'ArrowRight') onIndexChange((index + 1) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, photos.length, onClose, onIndexChange]);

  if (index < 0 || !photos[index]) return null;
  const photo = photos[index];

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.title}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <button type="button" className="lightbox__close" onClick={onClose} aria-label={t('actions.close')}>
        <X size={26} aria-hidden="true" />
      </button>
      {photos.length > 1 && (
        <button type="button" className="lightbox__nav lightbox__nav--prev"
          onClick={() => onIndexChange((index - 1 + photos.length) % photos.length)}
          aria-label={t('actions.previous')}>
          <ChevronLeft size={30} aria-hidden="true" />
        </button>
      )}
      <figure className="lightbox__figure" onClick={(event) => event.stopPropagation()}>
        <img src={photo.image} alt={t('gallery.imageAlt', { title: photo.title })} />
        <figcaption>
          <span>{photo.title}</span>
          <small>{index + 1} / {photos.length}</small>
        </figcaption>
      </figure>
      {photos.length > 1 && (
        <button type="button" className="lightbox__nav lightbox__nav--next"
          onClick={() => onIndexChange((index + 1) % photos.length)}
          aria-label={t('actions.next')}>
          <ChevronRight size={30} aria-hidden="true" />
        </button>
      )}
      <span className="lightbox__hint">{t('gallery.lightboxHint')}</span>
    </div>
  );
}
