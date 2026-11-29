import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, Info, Users } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { api } from '../api';
import { t, toInputDate } from '../i18n';

const emptyForm = () => ({
  name: '', phone: '', email: '', date: '', time: '', guests: '2', notes: '',
});

/** Public booking form; submissions are validated again on the server. */
export default function Reservation() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);

  const minDate = toInputDate();
  const timeOptions = useMemo(() => {
    const result = [];
    for (let minutes = 8 * 60; minutes <= 20 * 60; minutes += 30) {
      result.push(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`);
    }
    return result;
  }, []);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = t('validation.nameShort');
    if (form.phone.replace(/\D/g, '').length < 9) next.phone = t('validation.phoneInvalid');
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) {
      next.email = t('validation.emailInvalid');
    }
    if (!form.date) next.date = t('validation.required', { field: t('reservation.fields.date') });
    else if (form.date < minDate) next.date = t('validation.datePast');
    if (!form.time) next.time = t('validation.timeInvalid');
    if (Number(form.guests) < 1 || Number(form.guests) > 20) next.guests = t('validation.guestsInvalid');
    if (form.notes.length > 500) next.notes = t('validation.notesLong');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      await api.post('/reservations', form);
      setSuccess(true);
    } catch (error) {
      setServerError(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SEOHead title={t('meta.reservationTitle')} description={t('reservation.subtitle')} />
      <section className="page-hero page-hero--reserve">
        <div className="container">
          <span className="eyebrow">{t('reservation.eyebrow')}</span>
          <h1>{t('reservation.title')}</h1>
          <p>{t('reservation.subtitle')}</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container reservation-grid">
          <div className="form-card">
            {success ? (
              <div className="success-panel" role="status">
                <CheckCircle2 size={54} aria-hidden="true" />
                <h2>{t('reservation.successTitle')}</h2>
                <p>{t('reservation.successText')}</p>
                <button type="button" className="btn btn--primary" onClick={() => {
                  setForm(emptyForm()); setSuccess(false);
                }}>
                  {t('reservation.another')}
                </button>
              </div>
            ) : (
              <>
                <h2>{t('reservation.formTitle')}</h2>
                <p className="muted">{t('reservation.formText')}</p>
                <form onSubmit={submit} noValidate className="form-grid">
                  <label className="field">
                    <span>{t('reservation.fields.name')} *</span>
                    <input name="name" value={form.name} onChange={update} placeholder={t('reservation.fields.namePlaceholder')} autoComplete="name" />
                    {errors.name && <small className="field__error">{errors.name}</small>}
                  </label>

                  <label className="field">
                    <span>{t('reservation.fields.phone')} *</span>
                    <input name="phone" value={form.phone} onChange={update} placeholder={t('reservation.fields.phonePlaceholder')} inputMode="tel" autoComplete="tel" />
                    {errors.phone && <small className="field__error">{errors.phone}</small>}
                  </label>

                  <label className="field">
                    <span>{t('reservation.fields.email')}</span>
                    <input type="email" name="email" value={form.email} onChange={update} placeholder={t('reservation.fields.emailPlaceholder')} autoComplete="email" />
                    {errors.email && <small className="field__error">{errors.email}</small>}
                  </label>

                  <label className="field">
                    <span>{t('reservation.fields.date')} *</span>
                    <input type="date" name="date" value={form.date} onChange={update} min={minDate} />
                    {errors.date && <small className="field__error">{errors.date}</small>}
                  </label>

                  <label className="field">
                    <span>{t('reservation.fields.time')} *</span>
                    <select name="time" value={form.time} onChange={update}>
                      <option value="">{t('actions.select')}</option>
                      {timeOptions.map((time) => <option key={time} value={time}>{time}</option>)}
                    </select>
                    {errors.time && <small className="field__error">{errors.time}</small>}
                  </label>

                  <label className="field">
                    <span>{t('reservation.fields.guests')} *</span>
                    <select name="guests" value={form.guests} onChange={update}>
                      {Array.from({ length: 20 }, (_, i) => i + 1).map((count) => (
                        <option key={count} value={count}>{t('reservation.guestCount', { count })}</option>
                      ))}
                    </select>
                    {errors.guests && <small className="field__error">{errors.guests}</small>}
                  </label>

                  <label className="field field--full">
                    <span>{t('reservation.fields.notes')}</span>
                    <textarea name="notes" rows="4" value={form.notes} onChange={update} placeholder={t('reservation.fields.notesPlaceholder')} />
                    {errors.notes && <small className="field__error">{errors.notes}</small>}
                  </label>

                  {serverError && <div className="form-error" role="alert">{serverError}</div>}

                  <div className="field--full">
                    <button type="submit" className="btn btn--primary btn--large" disabled={busy}>
                      {busy ? t('states.loading') : t('actions.submit')}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>

          <aside className="info-card">
            <h3>{t('reservation.infoTitle')}</h3>
            <ul>
              <li><CalendarDays size={19} aria-hidden="true" /><span>{t('reservation.info1')}</span></li>
              <li><Clock size={19} aria-hidden="true" /><span>{t('reservation.info2')}</span></li>
              <li><Users size={19} aria-hidden="true" /><span>{t('reservation.info3')}</span></li>
              <li><Info size={19} aria-hidden="true" /><span>{t('reservation.formText')}</span></li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
