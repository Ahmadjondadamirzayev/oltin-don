import { createContext, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { t } from '../i18n';

const UIContext = createContext(null);

/** Toast notifications, modal and confirmation dialog helpers for the admin UI. */
export function AdminUIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmation, setConfirmation] = useState(null);

  const notify = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4000);
  };

  const confirm = (message) =>
    new Promise((resolve) => {
      setConfirmation({ message, resolve });
    });

  const finishConfirm = (answer) => {
    confirmation?.resolve(answer);
    setConfirmation(null);
  };

  return (
    <UIContext.Provider value={{ notify, confirm }}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => {
          const Icon = toast.type === 'success' ? CheckCircle2 : AlertCircle;
          return (
            <div key={toast.id} className={`toast toast--${toast.type}`}>
              <Icon size={18} aria-hidden="true" />
              <span>{toast.message}</span>
              <button type="button" onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} aria-label={t('actions.close')}>
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
      {confirmation && (
        <div className="admin-modal-backdrop" onClick={() => finishConfirm(false)}>
          <div className="admin-modal admin-modal--small" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <h3>{t('admin.confirm.title')}</h3>
            <p>{confirmation.message}</p>
            <div className="admin-modal__actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => finishConfirm(false)}>{t('admin.confirm.cancel')}</button>
              <button type="button" className="admin-btn admin-btn--danger" onClick={() => finishConfirm(true)}>{t('admin.confirm.confirm')}</button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  );
}

export function useAdminUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error('useAdminUI must be used inside AdminUIProvider');
  return context;
}

export function AdminModal({ title, onClose, children, wide = false }) {
  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className={`admin-modal ${wide ? 'admin-modal--wide' : ''}`} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="admin-modal__head">
          <h3>{title}</h3>
          <button type="button" className="admin-icon-btn" onClick={onClose} aria-label={t('actions.close')}><X size={18} /></button>
        </div>
        <div className="admin-modal__body">{children}</div>
      </div>
    </div>
  );
}

export function AdminField({ label, children, hint }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export const showError = (notify, error) =>
  notify(error?.message || t('notify.saveError'), 'error');
