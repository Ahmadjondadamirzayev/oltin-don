import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { t } from '../i18n';

export function Loader({ label = t('states.loading') }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <AlertCircle size={30} aria-hidden="true" />
      <h3>{t('states.errorTitle')}</h3>
      <p>{message || t('states.errorText')}</p>
      {onRetry && (
        <button type="button" className="btn btn--outline" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> {t('actions.retry')}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, text, icon: Icon = Inbox }) {
  return (
    <div className="state state--empty">
      <Icon size={30} aria-hidden="true" />
      <h3>{title || t('states.emptyTitle')}</h3>
      <p>{text || t('states.emptyText')}</p>
    </div>
  );
}

/** Skeleton card used while menu/gallery data is loading. */
export function CardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton--image" />
      <div className="skeleton skeleton--line" />
      <div className="skeleton skeleton--line short" />
      <div className="skeleton skeleton--line tiny" />
    </div>
  );
}
