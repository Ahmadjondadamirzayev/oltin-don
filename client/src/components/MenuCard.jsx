import { Leaf, Sparkles, Star } from 'lucide-react';
import { formatPrice, t } from '../i18n';

const tagMeta = {
  vegan: { label: 'menu.tagVegan', icon: Leaf, className: 'tag--vegan' },
  new: { label: 'menu.tagNew', icon: Sparkles, className: 'tag--new' },
  popular: { label: 'menu.tagPopular', icon: Star, className: 'tag--popular' },
};

export default function MenuCard({ item }) {
  const tags = Array.isArray(item.tags) ? item.tags : [];
  return (
    <article className="menu-card">
      <div className="menu-card__image-wrap">
        {item.image ? (
          <img src={item.image} alt={t('menu.imageAlt', { name: item.name })} loading="lazy" />
        ) : (
          <div className="menu-card__placeholder" aria-hidden="true">☕</div>
        )}
        {!item.available && <span className="menu-card__unavailable">{t('menu.unavailable')}</span>}
      </div>
      <div className="menu-card__body">
        <div className="menu-card__head">
          <h3>{item.name}</h3>
          <span className="menu-card__price">{formatPrice(item.price)}</span>
        </div>
        <p>{item.description}</p>
        {tags.length > 0 && (
          <div className="menu-card__tags">
            {tags.map((tag) => {
              const meta = tagMeta[tag];
              if (!meta) return null;
              const Icon = meta.icon;
              return (
                <span key={tag} className={`tag ${meta.className}`}>
                  <Icon size={12} aria-hidden="true" /> {t(meta.label)}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
