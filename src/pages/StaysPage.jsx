import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getCities } from '../api/tours.js';
import { getProperties, getPlaceholderGradient } from '../api/properties.js';
import { formatPrice } from '../api/tourBookings.js';
import { getServerError } from '../api/errors.js';
import styles from './Tours.module.css';
import extra from './Stays.module.css';

const guestOptions = [1, 2, 3, 4, 5, 6];

export default function StaysPage() {
  const [searchParams] = useSearchParams();
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const [cities, setCities] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [cityId, setCityId] = useState(searchParams.get('cityId') || '');
  const [guests, setGuests] = useState(searchParams.get('guests') || '2');
  const [sortBy, setSortBy] = useState('rating');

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

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getProperties({
          cityId: cityId || undefined,
          query,
          guests,
        });
        if (active) setItems(data);
      } catch (err) {
        if (active) setError(getServerError(err, 'Не вдалося завантажити список житла'));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [cityId, query, guests]);

  const sorted = useMemo(() => {
    const list = [...items];
    if (sortBy === 'price-asc') return list.sort((a, b) => a.minPricePerNight - b.minPricePerNight);
    if (sortBy === 'price-desc') return list.sort((a, b) => b.minPricePerNight - a.minPricePerNight);
    return list.sort((a, b) => b.rating - a.rating);
  }, [items, sortBy]);

  const detailsQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    params.set('guests', guests);
    return params.toString();
  }, [checkIn, checkOut, guests]);

  const handleReset = () => {
    setQuery('');
    setCityId('');
    setGuests('2');
    setSortBy('rating');
  };

  return (
    <section className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Пошук житла</h1>
          <p className={styles.subtitle}>
            {checkIn && checkOut
              ? `Дати: ${checkIn} - ${checkOut}`
              : 'Готелі, апартаменти й затишні будинки'}
          </p>
        </div>
        <Link to="/account/bookings" className={styles.buttonSecondary}>
          Мої бронювання
        </Link>
      </div>

      <div className={styles.filters}>
        <div className={styles.field}>
          <label htmlFor="stay-search" className={styles.label}>
            Пошук за назвою або містом
          </label>
          <input
            id="stay-search"
            type="text"
            className={styles.input}
            placeholder="Наприклад: Софія, Львів..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="stay-city" className={styles.label}>
            Місто
          </label>
          <select
            id="stay-city"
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
          <label htmlFor="stay-guests" className={styles.label}>
            Гості
          </label>
          <select
            id="stay-guests"
            className={styles.select}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
          >
            {guestOptions.map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="stay-sort" className={styles.label}>
            Сортування
          </label>
          <select
            id="stay-sort"
            className={styles.select}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="rating">За рейтингом</option>
            <option value="price-asc">Спочатку дешевші</option>
            <option value="price-desc">Спочатку дорожчі</option>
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
        <p className={styles.subtitle}>Завантаження житла...</p>
      ) : sorted.length === 0 ? (
        <div className={styles.empty}>За обраними параметрами житла не знайдено</div>
      ) : (
        <div className={styles.grid}>
          {sorted.map((item) => (
            <article key={item.id} className={styles.card}>
              <div
                className={`${styles.cardMedia} ${extra.placeholder}`}
                style={item.mainPhoto ? undefined : { background: getPlaceholderGradient(item.id) }}
              >
                {item.mainPhoto ? <img src={item.mainPhoto} alt={item.name} /> : <span>{item.cityName}</span>}
              </div>

              <div className={styles.cardBody}>
                <div className={styles.metaRow}>
                  <span>{item.cityName}</span>
                  <span>★ {item.rating.toFixed(1).replace('.', ',')}</span>
                  <span>{item.reviewsCount} відгуків</span>
                </div>

                <h2 className={styles.cardTitle}>{item.name}</h2>
                {item.freeCancellation && (
                  <span className={extra.freeCancel}>Безкоштовне скасування</span>
                )}

                <div className={styles.cardFooter}>
                  <div className={styles.price}>
                    від {formatPrice(item.minPricePerNight)}
                    <span className={styles.priceSub}>за ніч</span>
                  </div>

                  <Link to={`/property/${item.id}?${detailsQuery}`} className={styles.button}>
                    Переглянути
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}