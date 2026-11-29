import { Link } from 'react-router-dom';
import {
  ArrowRight, Armchair, Clock, Coffee, Instagram, MapPin, Star, Users, Wifi,
} from 'lucide-react';
import SEOHead from '../components/SEOHead';
import SectionHeading from '../components/SectionHeading';
import MenuCard from '../components/MenuCard';
import ReviewSlider from '../components/ReviewSlider';
import MapEmbed from '../components/MapEmbed';
import { CardSkeleton, ErrorState, Loader } from '../components/States';
import { useSite } from '../context/SiteContext';
import { useApiData } from '../hooks/useApiData';
import { t } from '../i18n';
import { isOpenNow, todayIndex } from '../utils/hours';

const whyItems = [
  { icon: Coffee, title: 'home.whyItems.beansTitle', text: 'home.whyItems.beansText' },
  { icon: Armchair, title: 'home.whyItems.cozyTitle', text: 'home.whyItems.cozyText' },
  { icon: Wifi, title: 'home.whyItems.wifiTitle', text: 'home.whyItems.wifiText' },
  { icon: Users, title: 'home.whyItems.staffTitle', text: 'home.whyItems.staffText' },
];

export default function Home() {
  const { settings, loading: siteLoading, error: siteError, reload: reloadSite } = useSite();
  const featured = useApiData('/menu?popular=1&limit=4');
  const reviews = useApiData('/reviews?limit=8');
  const gallery = useApiData('/gallery');

  if (siteError && !settings) {
    return <div className="container section"><ErrorState message={siteError} onRetry={reloadSite} /></div>;
  }

  const hours = Array.isArray(settings?.hours) ? settings.hours : [];
  const photos = Array.isArray(gallery.data) ? gallery.data.slice(0, 6) : [];

  return (
    <>
      <SEOHead title={t('meta.homeTitle')} description={t('meta.defaultDescription')} image={settings?.hero_image} />

      {/* Hero */}
      <section className="hero">
        <div className="hero__media">
          <img
            src={settings?.hero_image || ''}
            alt={t('meta.siteName')}
            fetchpriority="high"
          />
        </div>
        <div className="hero__overlay" />
        <div className="container hero__content">
          <span className="hero__badge">{t('home.heroBadge')}</span>
          <h1>{settings?.hero_headline || t('meta.defaultTitle')}</h1>
          <p>{settings?.hero_subheadline || t('meta.defaultDescription')}</p>
          <div className="hero__actions">
            <Link to="/menyu" className="btn btn--primary btn--large">{t('home.heroPrimary')}</Link>
            <Link to="/stol-band-qilish" className="btn btn--ghost btn--large">{t('home.heroSecondary')}</Link>
          </div>
        </div>
        <a className="hero__scroll" href="#biz-haqimizda" aria-label={t('home.heroScroll')}>
          <span />
        </a>
      </section>

      {/* About teaser */}
      <section className="section section--cream" id="biz-haqimizda">
        <div className="container about-teaser">
          <div className="about-teaser__images">
            <img
              src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80"
              alt={t('home.aboutEyebrow')}
              loading="lazy"
            />
            <div className="about-teaser__badge">
              <Coffee size={26} aria-hidden="true" />
              <strong>2016</strong>
            </div>
          </div>
          <div className="about-teaser__text">
            <span className="eyebrow">{t('home.aboutEyebrow')}</span>
            <h2>{settings?.about_title || t('about.title')}</h2>
            <p>{settings?.about_teaser || t('home.aboutEyebrow')}</p>
            <p className="muted">{t('about.storyText2')}</p>
            <Link to="/biz-haqimizda" className="link-arrow">
              {t('home.aboutCta')} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured items */}
      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow={t('home.featuredEyebrow')}
            title={t('home.featuredTitle')}
            description={t('home.featuredSubtitle')}
          />
          {featured.loading ? (
            <div className="grid grid--4">{[1, 2, 3, 4].map((n) => <CardSkeleton key={n} />)}</div>
          ) : featured.error ? (
            <ErrorState message={featured.error} onRetry={featured.reload} />
          ) : (
            <>
              <div className="grid grid--4">
                {featured.data.map((item) => <MenuCard key={item.id} item={item} />)}
              </div>
              <div className="center">
                <Link to="/menyu" className="btn btn--outline">{t('home.featuredAll')}</Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Why choose us */}
      <section className="section section--dark">
        <div className="container">
          <SectionHeading
            eyebrow={t('home.whyEyebrow')}
            title={t('home.whyTitle')}
            description={t('home.whySubtitle')}
            light
          />
          <div className="grid grid--4 why-grid">
            {whyItems.map(({ icon: Icon, title, text }) => (
              <article className="why-card" key={title}>
                <span className="why-card__icon"><Icon size={26} aria-hidden="true" /></span>
                <h3>{t(title)}</h3>
                <p>{t(text)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="section section--cream">
        <div className="container container--narrow">
          <SectionHeading
            eyebrow={t('home.reviewsEyebrow')}
            title={t('home.reviewsTitle')}
            description={t('home.reviewsSubtitle')}
          />
          {reviews.loading ? (
            <Loader />
          ) : reviews.error ? (
            <ErrorState message={reviews.error} onRetry={reviews.reload} />
          ) : (
            <ReviewSlider reviews={reviews.data} />
          )}
        </div>
      </section>

      {/* Hours and location */}
      <section className="section">
        <div className="container hours-location">
          <div className="hours-info">
            <span className="eyebrow">{t('home.hoursEyebrow')}</span>
            <h2>{t('home.hoursTitle')}</h2>
            <p className="muted">{t('home.hoursSubtitle')}</p>

            {siteLoading && !settings && <Loader />}
            <div className="hours-list">
              {hours.map((row, index) => (
                <div className={`hours-row ${index === todayIndex() ? 'is-today' : ''}`} key={index}>
                  <span>{row.day}</span>
                  <span>{row.closed ? t('common.closed') : `${row.open} – ${row.close}`}</span>
                </div>
              ))}
            </div>
            {hours.length > 0 && (
              <span className={`open-badge ${isOpenNow(hours) ? 'is-open' : ''}`}>
                <span className="dot" />
                {isOpenNow(hours) ? t('common.open') : t('common.closed')}
              </span>
            )}

            <ul className="location-list">
              <li><MapPin size={18} aria-hidden="true" /> {settings?.address} {settings?.address_line2}</li>
              <li><Clock size={18} aria-hidden="true" /> {t('common.hours')}</li>
            </ul>
            <Link to="/stol-band-qilish" className="btn btn--primary">
              <Star size={16} aria-hidden="true" /> {t('nav.reserve')}
            </Link>
          </div>
          <div className="map-wrap">
            <MapEmbed query={settings?.map_query} title={t('home.mapTitle')} />
          </div>
        </div>
      </section>

      {/* Gallery preview */}
      <section className="section section--cream">
        <div className="container">
          <SectionHeading
            eyebrow={t('home.galleryEyebrow')}
            title={t('home.galleryTitle')}
            description={t('home.gallerySubtitle')}
          />
          {gallery.loading ? (
            <Loader />
          ) : gallery.error ? (
            <ErrorState message={gallery.error} onRetry={gallery.reload} />
          ) : (
            <>
              <div className="gallery-preview">
                {photos.map((photo, index) => (
                  <Link to="/galereya" key={photo.id} className={`gallery-preview__item item-${index + 1}`}>
                    <img src={photo.image} alt={t('gallery.imageAlt', { title: photo.title })} loading="lazy" />
                    <span><Instagram size={18} aria-hidden="true" /></span>
                  </Link>
                ))}
              </div>
              <div className="center">
                <Link to="/galereya" className="btn btn--outline">{t('home.galleryAll')}</Link>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
