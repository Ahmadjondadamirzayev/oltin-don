import { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { t } from '../i18n';

/** Simple, accessible review carousel (one review at a time on all screens). */
export default function ReviewSlider({ reviews = [] }) {
  const [index, setIndex] = useState(0);
  if (!reviews.length) return null;

  const go = (direction) =>
    setIndex((current) => (current + direction + reviews.length) % reviews.length);
  const review = reviews[index];

  return (
    <div className="review-slider">
      <div className="review-card" aria-live="polite">
        <Quote className="review-card__quote" size={34} aria-hidden="true" />
        <div className="review-card__stars" aria-label={`${review.rating}/5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={17} fill={i < review.rating ? 'currentColor' : 'none'} aria-hidden="true" />
          ))}
        </div>
        <p className="review-card__text">“{review.text}”</p>
        <div className="review-card__author">
          {review.avatar && <img src={review.avatar} alt="" loading="lazy" />}
          <div>
            <strong>{review.name}</strong>
            {review.role && <span>{review.role}</span>}
          </div>
        </div>
      </div>

      <div className="slider-controls">
        <button type="button" onClick={() => go(-1)} aria-label={t('actions.previous')}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="slider-dots">
          {reviews.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={i === index ? 'is-active' : ''}
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}`}
              aria-current={i === index}
            />
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label={t('actions.next')}>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
