import { useState } from 'react';
import { Facebook, Instagram, Mail, MapPin, Phone, Send, Clock } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import MapEmbed from '../components/MapEmbed';
import { api } from '../api';
import { useSite } from '../context/SiteContext';
import { t } from '../i18n';

const socialIcons = { instagram: Instagram, facebook: Facebook, telegram: Send };
const emptyForm = () => ({ name: '', email: '', phone: '', subject: '', message: '' });

export default function Contact() {
  const { settings } = useSite();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const hours = Array.isArray(settings?.hours) ? settings.hours : [];
  const socials = settings?.socials || {};

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = t('validation.nameShort');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) next.email = t('validation.emailInvalid');
    if (form.phone && form.phone.replace(/\D/g, '').length < 9) next.phone = t('validation.phoneInvalid');
    if (form.subject.trim().length < 3) next.subject = t('validation.subjectShort');
    if (form.message.trim().length < 10) next.message = t('validation.messageShort');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      await api.post('/contact', form);
      setSuccess(true);
      setForm(emptyForm());
    } catch (error) {
      setServerError(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SEOHead title={t('meta.contactTitle')} description={t('contact.subtitle')} />
      <section className="page-hero page-hero--contact">
        <div className="container">
          <span className="eyebrow">{t('contact.eyebrow')}</span>
          <h1>{t('contact.title')}</h1>
          <p>{t('contact.subtitle')}</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container contact-grid">
          <div className="contact-info">
            <h2>{t('contact.infoTitle')}</h2>
            <div className="contact-item">
              <span className="contact-item__icon"><MapPin size={20} aria-hidden="true" /></span>
              <div><h3>{t('contact.addressTitle')}</h3><p>{settings?.address}<br />{settings?.address_line2}</p></div>
            </div>
            {settings?.phone && (
              <div className="contact-item">
                <span className="contact-item__icon"><Phone size={20} aria-hidden="true" /></span>
                <div><h3>{t('contact.phoneTitle')}</h3><a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a></div>
              </div>
            )}
            {settings?.email && (
              <div className="contact-item">
                <span className="contact-item__icon"><Mail size={20} aria-hidden="true" /></span>
                <div><h3>{t('contact.emailTitle')}</h3><a href={`mailto:${settings.email}`}>{settings.email}</a></div>
              </div>
            )}
            <div className="contact-item">
              <span className="contact-item__icon"><Clock size={20} aria-hidden="true" /></span>
              <div>
                <h3>{t('contact.hoursTitle')}</h3>
                {hours.map((row, index) => (
                  <p key={index}>{row.day}: {row.closed ? t('common.closed') : `${row.open} – ${row.close}`}</p>
                ))}
              </div>
            </div>

            <h3 className="contact-social-title">{t('contact.socialTitle')}</h3>
            <div className="footer-socials">
              {Object.entries(socials).map(([network, url]) => {
                const Icon = socialIcons[network] || Send;
                if (!url) return null;
                return <a key={network} href={url} target="_blank" rel="noreferrer noopener" aria-label={t('footer.socialAlt', { network })}><Icon size={18} /></a>;
              })}
            </div>
          </div>

          <div className="form-card">
            {success ? (
              <div className="success-panel" role="status">
                <Send size={48} aria-hidden="true" />
                <h2>{t('contact.successTitle')}</h2>
                <p>{t('contact.successText')}</p>
                <button type="button" className="btn btn--outline" onClick={() => setSuccess(false)}>{t('actions.close')}</button>
              </div>
            ) : (
              <>
                <h2>{t('contact.formTitle')}</h2>
                <p className="muted">{t('contact.formText')}</p>
                <form onSubmit={submit} noValidate className="form-grid">
                  <label className="field">
                    <span>{t('contact.fields.name')} *</span>
                    <input name="name" value={form.name} onChange={update} placeholder={t('contact.fields.namePlaceholder')} />
                    {errors.name && <small className="field__error">{errors.name}</small>}
                  </label>
                  <label className="field">
                    <span>{t('contact.fields.email')} *</span>
                    <input type="email" name="email" value={form.email} onChange={update} placeholder={t('contact.fields.emailPlaceholder')} />
                    {errors.email && <small className="field__error">{errors.email}</small>}
                  </label>
                  <label className="field">
                    <span>{t('contact.fields.phone')}</span>
                    <input name="phone" value={form.phone} onChange={update} placeholder={t('contact.fields.phonePlaceholder')} inputMode="tel" />
                    {errors.phone && <small className="field__error">{errors.phone}</small>}
                  </label>
                  <label className="field">
                    <span>{t('contact.fields.subject')} *</span>
                    <input name="subject" value={form.subject} onChange={update} placeholder={t('contact.fields.subjectPlaceholder')} />
                    {errors.subject && <small className="field__error">{errors.subject}</small>}
                  </label>
                  <label className="field field--full">
                    <span>{t('contact.fields.message')} *</span>
                    <textarea name="message" rows="5" value={form.message} onChange={update} placeholder={t('contact.fields.messagePlaceholder')} />
                    {errors.message && <small className="field__error">{errors.message}</small>}
                  </label>
                  {serverError && <div className="form-error" role="alert">{serverError}</div>}
                  <div className="field--full">
                    <button type="submit" className="btn btn--primary btn--large" disabled={busy}>
                      {busy ? t('states.loading') : t('actions.send')}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section section--compact">
        <div className="container">
          <div className="map-wrap map-wrap--wide">
            <MapEmbed query={settings?.map_query} title={t('contact.mapTitle')} />
          </div>
        </div>
      </section>
    </>
  );
}
