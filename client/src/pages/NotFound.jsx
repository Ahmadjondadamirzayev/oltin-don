import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { t } from '../i18n';

export default function NotFound() {
  return (
    <>
      <SEOHead title={t('meta.notFoundTitle')} description={t('notFound.text')} />
      <section className="not-found">
        <div className="container not-found__inner">
          <span className="not-found__code">{t('notFound.code')}</span>
          <h1>{t('notFound.title')}</h1>
          <p>{t('notFound.text')}</p>
          <div className="not-found__actions">
            <Link to="/" className="btn btn--primary btn--large">{t('notFound.button')}</Link>
            <Link to="/menyu" className="btn btn--outline btn--large">{t('notFound.menuButton')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
