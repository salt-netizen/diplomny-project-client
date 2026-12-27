import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getCities, getTours, TOUR_TYPE_LABELS } from '../api/tours.js';
import { formatPrice } from '../api/tourBookings.js';
import { getServerError } from '../api/errors.js';
import styles from './Tours.module.css';

export default function SearchPage() {
  const [cities, setCities] = useState([]);
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [cityId, setCityId] = useState(searchParams.get('cityId') || '');
  const [type, setType] = useState(searchParams.get('tourType') || '');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    let active = true;
    getCities()
      .then((data) => {
        if (active) setCities(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadTours() {
      setLoading(true);
      setError('');
      try {
        const data = await getTours({
          cityId: cityId || undefined,
          type: type || undefined,
        });
        if (active) setTours(data);
      } catch (err) {
        if (active) setError(getServerError(err, 'Не вдалося завантажити список турів'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTours();
    return () => {
      active = false;
    };
  }, [cityId, type]);

  const filteredTours = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    let list = tours;

    if (normalized) {
      list = list.filter((tour) => {
        const haystack = [tour.name, tour.description, tour.city?.name]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalized);
      });
    }

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    }
    if (sortBy === 'duration') {
      return [...list].sort((a, b) => a.durationDays - b.durationDays);
    }

    return list;
  }, [tours, query, sortBy]);

  const handleReset = () => {
    setQuery('');
    setCityId('');
    setType('');
    setSortBy('newest');
  };

  return (
    <section className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Пошук турів</h1>
          <p className={styles.subtitle}>
            Оберіть тур, перегляньте доступні дати виїзду та оформіть бронювання
          </p>
        </div>
        <Link to="/account/bookings" className={styles.buttonSecondary}>
          Мої бронювання
        </Link>
      </div>

      <div className={styles.filters}>
        <div className={styles.field}>
          <label htmlFor="tour-search" className={styles.label}>
            Пошук за назвою або містом
          </label>
          <input
            id="tour-search"
            type="text"
            className={styles.input}
            placeholder="Наприклад: Карпати, Львів..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="tour-city" className={styles.label}>
            Місто
          </label>
          <select
            id="tour-city"
            className={styles.select}
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
          >
            <option value="">Усі міста</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="tour-type" className={styles.label}>
            Тип туру
          </label>
          <select
            id="tour-type"
            className={styles.select}
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Усі типи</option>
            {Object.entries(TOUR_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="tour-sort" className={styles.label}>
            Сортування
          </label>
          <select
            id="tour-sort"
            className={styles.select}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Спочатку нові</option>
            <option value="price-asc">Спочатку дешевші</option>
            <option value="price-desc">Спочатку дорожчі</option>
            <option value="duration">За тривалістю</option>
          </select>
        </div>

        <div className={styles.field} style={{ justifyContent: 'flex-end' }}>
          <button type="button" className={styles.buttonSecondary} onClick={handleReset}>
            Скинути
          </button>
        </div>
      </div>

      {error && <div className={styles.alertError}>{error}</div>}

      {loading ? (
        <p className={styles.subtitle}>Завантаження турів...</p>
      ) : filteredTours.length === 0 ? (
        <div className={styles.empty}>
          Опублікованих турів за обраними параметрами не знайдено.
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredTours.map((tour) => {
            const mainPhoto =
              tour.photos?.find((p) => p.isMain)?.url || tour.photos?.[0]?.url;

            return (
              <article key={tour.id} className={styles.card}>
                <div className={styles.cardMedia}>
                  {mainPhoto ? (
                    <img src={mainPhoto} alt={tour.name} />
                  ) : (
                    <span>{tour.city?.name || 'Фото туру'}</span>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.metaRow}>
                    <span className={styles.badge}>
                      {TOUR_TYPE_LABELS[tour.type] || tour.type}
                    </span>
                    {tour.city?.name && <span>{tour.city.name}</span>}
                    <span>{tour.durationDays} дн.</span>
                    {Number(tour.rating) > 0 && <span>★ {tour.rating}</span>}
                  </div>

                  <h2 className={styles.cardTitle}>{tour.name}</h2>
                  <p className={styles.cardDesc}>{tour.description}</p>

                  <div className={styles.cardFooter}>
                    <div className={styles.price}>
                      {formatPrice(tour.pricePerPerson)}
                      <span className={styles.priceSub}>за 1 учасника</span>
                    </div>

                    <Link to={`/tour/${tour.id}`} className={styles.button}>
                      Обрати дату
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}