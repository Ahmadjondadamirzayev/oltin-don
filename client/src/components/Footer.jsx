import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone, Send } from 'lucide-react';
import { t } from '../i18n';
import { useSite } from '../context/SiteContext';

const socialIcons = { instagram: Instagram, facebook: Facebook, telegram: Send };

export default function Footer() {
  const { settings } = useSite();
  const hours = Array.isArray(settings?.hours) ? settings.hours : [];
  const socials = settings?.socials || {};
  const name = settings?.cafe_name || t('meta.siteName');

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand brand--footer">
            <span className="brand__mark">{settings?.logo_text || 'OD'}</span>
            <span className="brand__name">{name}</span>
          </Link>
          <p>{settings?.footer_blurb || t('footer.tagline')}</p>
          <div className="footer-socials">
            {Object.entries(socials).map(([network, url]) => {
              const Icon = socialIcons[network] || Send;
              if (!url) return null;
              return (
                <a key={network} href={url} target="_blank" rel="noreferrer noopener"
                  aria-label={t('footer.socialAlt', { network })}>
                  <Icon size={18} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="footer-col">
          <h3>{t('footer.quickLinks')}</h3>
          <ul>
            <li><Link to="/">{t('nav.home')}</Link></li>
            <li><Link to="/menyu">{t('nav.menu')}</Link></li>
            <li><Link to="/biz-haqimizda">{t('nav.about')}</Link></li>
            <li><Link to="/galereya">{t('nav.gallery')}</Link></li>
            <li><Link to="/aloga">{t('nav.contact')}</Link></li>
            <li><Link to="/stol-band-qilish">{t('nav.reserve')}</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>{t('footer.visitUs')}</h3>
          <ul className="footer-contact">
            <li><MapPin size={16} aria-hidden="true" /> <span>{settings?.address} {settings?.address_line2}</span></li>
            {settings?.phone && (
              <li><Phone size={16} aria-hidden="true" /> <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a></li>
            )}
            {settings?.email && (
              <li><Mail size={16} aria-hidden="true" /> <a href={`mailto:${settings.email}`}>{settings.email}</a></li>
            )}
          </ul>
        </div>

        <div className="footer-col">
          <h3>{t('common.hours')}</h3>
          <ul className="footer-hours">
            {hours.map((row, index) => (
              <li key={index}>
                <span>{row.day}</span>
                <span>{row.closed ? t('common.closed') : `${row.open}–${row.close}`}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {name}. {t('footer.rights')}</span>
        <span>{settings?.tagline}</span>
      </div>
    </footer>
  );
}
