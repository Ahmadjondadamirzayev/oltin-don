import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import MenuCard from '../components/MenuCard';
import { CardSkeleton, EmptyState, ErrorState } from '../components/States';
import { useApiData } from '../hooks/useApiData';
import { t } from '../i18n';

export default function Menu() {
  const [active, setActive] = useState('all');
  const [query, setQuery] = useState('');
  const categories = useApiData('/categories');
  const menu = useApiData('/menu');

  const filtered = useMemo(() => {
    const items = Array.isArray(menu.data) ? menu.data : [];
    const term = query.trim().toLocaleLowerCase('uz');
    return items.filter((item) => {
      const matchesCategory = active === 'all' || item.category_slug === active;
      const haystack = `${item.name} ${item.description} ${item.category_name || ''}`.toLocaleLowerCase('uz');
      return matchesCategory && (!term || haystack.includes(term));
    });
  }, [menu.data, active, query]);

  return (
    <>
      <SEOHead title={t('meta.menuTitle')} description={t('menu.subtitle')} />
      <section className="page-hero page-hero--menu">
        <div className="container">
          <span className="eyebrow">{t('menu.eyebrow')}</span>
          <h1>{t('menu.title')}</h1>
          <p>{t('menu.subtitle')}</p>
        </div>
      </section>

      <section className="section section--cream menu-section">
        <div className="container">
          <div className="menu-toolbar">
            <div className="category-tabs" role="tablist" aria-label={t('nav.menu')}>
              <button
                type="button"
                role="tab"
                aria-selected={active === 'all'}
                className={active === 'all' ? 'is-active' : ''}
                onClick={() => setActive('all')}
              >
                {t('menu.categoryAll')}
              </button>
              {(categories.data || []).map((category) => (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active === category.slug}
                  className={active === category.slug ? 'is-active' : ''}
                  onClick={() => setActive(category.slug)}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <label className="search-box">
              <Search size={18} aria-hidden="true" />
              <span className="sr-only">{t('actions.search')}</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('menu.searchPlaceholder')}
              />
            </label>
          </div>

          {menu.loading ? (
            <div className="grid grid--3">{[1, 2, 3, 4, 5, 6].map((n) => <CardSkeleton key={n} />)}</div>
          ) : menu.error ? (
            <ErrorState message={menu.error} onRetry={menu.reload} />
          ) : filtered.length ? (
            <>
              <p className="results-count">{t('menu.results', { count: filtered.length })}</p>
              <div className="grid grid--3">
                {filtered.map((item) => <MenuCard key={item.id} item={item} />)}
              </div>
            </>
          ) : (
            <EmptyState title={t('menu.emptyTitle')} text={t('menu.emptyText')} icon={Search} />
          )}
        </div>
      </section>
    </>
  );
}
