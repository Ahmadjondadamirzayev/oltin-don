import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Leaf, ShieldCheck, Smile } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import SectionHeading from '../components/SectionHeading';
import { useSite } from '../context/SiteContext';
import { t } from '../i18n';

const teamImages = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
];

const values = [
  { icon: ShieldCheck, title: 'about.values.qualityTitle', text: 'about.values.qualityText' },
  { icon: Heart, title: 'about.values.communityTitle', text: 'about.values.communityText' },
  { icon: Smile, title: 'about.values.honestyTitle', text: 'about.values.honestyText' },
  { icon: Leaf, title: 'about.values.careTitle', text: 'about.values.careText' },
];

export default function About() {
  const { settings } = useSite();
  const paragraphs = [
    settings?.about_story_1 || t('about.storyText1'),
    settings?.about_story_2 || t('about.storyText2'),
    settings?.about_story_3 || t('about.storyText3'),
  ];

  return (
    <>
      <SEOHead title={t('meta.aboutTitle')} description={t('about.subtitle')} />
      <section className="page-hero page-hero--about">
        <div className="container">
          <span className="eyebrow">{t('about.eyebrow')}</span>
          <h1>{t('about.title')}</h1>
          <p>{t('about.subtitle')}</p>
        </div>
      </section>

      <section className="section">
        <div className="container story-grid">
          <div className="story-grid__visual">
            <img
              src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=80"
              alt={t('about.eyebrow')}
              loading="lazy"
            />
            <div className="story-stats">
              <div><strong>2 400+</strong><span>{t('about.statsCups')}</span></div>
              <div><strong>10</strong><span>{t('about.statsYears')}</span></div>
              <div><strong>600+</strong><span>{t('about.statsGuests')}</span></div>
            </div>
          </div>
          <div className="story-grid__text">
            <span className="eyebrow">{t('about.storyTitle')}</span>
            <h2>{settings?.about_title || t('about.title')}</h2>
            {paragraphs.map((text, index) => <p key={index}>{text}</p>)}
            <Link to="/aloga" className="link-arrow">
              {t('about.ctaText')} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionHeading title={t('about.teamTitle')} description={t('about.teamSubtitle')} />
          <div className="grid grid--4 team-grid">
            {[1, 2, 3, 4].map((index) => (
              <article className="team-card" key={index}>
                <img src={teamImages[index - 1]} alt={t(`about.team.${index}.name`)} loading="lazy" />
                <div>
                  <h3>{t(`about.team.${index}.name`)}</h3>
                  <span>{t(`about.team.${index}.role`)}</span>
                  <p>{t(`about.team.${index}.text`)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <SectionHeading title={t('about.valuesTitle')} light />
          <div className="grid grid--4 why-grid">
            {values.map(({ icon: Icon, title, text }) => (
              <article className="why-card" key={title}>
                <span className="why-card__icon"><Icon size={26} aria-hidden="true" /></span>
                <h3>{t(title)}</h3>
                <p>{t(text)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
