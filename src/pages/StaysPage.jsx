import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DatePicker, { registerLocale } from 'react-datepicker';
import { format, parseISO } from 'date-fns';
import { uk } from 'date-fns/locale';
import { countNights, getPlaceholderGradient, getProperties } from '../api/properties.js';
import { getServerError } from '../api/errors.js';
import { countries, getCountryName } from '../data/countries.js';
import form from './HomePage.module.css';
import styles from './StaysSearch.module.css';

registerLocale('uk', uk);

const guestOptions = [1, 2, 3, 4, 5, 6];

const typeLabels = {
  Hotel: 'Готель',
  Apartment: 'Апартаменти',
  House: 'Будинок',
  Hostel: 'Хостел',
};

const priceRanges = [
  { value: 'low', label: 'До 2 000', min: 0, max: 2000 },
  { value: 'middle', label: '2 000 - 4 000', min: 2000, max: 4000 },
  { value: 'high', label: '4 000 - 8 000', min: 4000, max: 8000 },
  { value: 'top', label: 'Від 8 000', min: 8000, max: Infinity },
];

const ratingOptions = [
  { value: '4.8', label: 'Від 4,8' },
  { value: '4.5', label: 'Від 4,5' },
  { value: '4', label: 'Від 4,0' },
];

const typeOptions = Object.entries(typeLabels).map(([value, label]) => ({ value, label }));
const cancelOptions = [{ value: 'free', label: 'Без доплат' }];
const emptyFilters = { price: [], type: [], amenity: [], rating: [], cancel: [] };

function plural(count, one, few, many) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo > 10 && lastTwo < 20) return many;
  if (last === 1) return one;
  if (last > 1 && last < 5) return few;
  return many;
}

function guestsLabel(count) {
  return count === 1 ? '1 дорослий · 1 номер' : `${count} дорослих · 1 номер`;
}

function formatUah(value) {
  return `UAH ${Number(value).toLocaleString('uk-UA')}`;
}

function amenityName(item) {
  return typeof item === 'string' ? item : item.name;
}

function findCountry(code, query) {
  const text = query.trim().toLowerCase();
  return countries.find((item) => item.code === code || item.name.toLowerCase() === text);
}

function matchesFilters(item, filters) {
  const names = item.amenities.map(amenityName);

  return (
    (filters.price.length === 0 ||
      priceRanges.some(
        (range) =>
          filters.price.includes(range.value) &&
          item.minPricePerNight >= range.min &&
          item.minPricePerNight <= range.max,
      )) &&
    (filters.type.length === 0 || filters.type.includes(item.type)) &&
    filters.amenity.every((name) => names.includes(name)) &&
    (filters.rating.length === 0 || filters.rating.some((value) => item.rating >= Number(value))) &&
    (filters.cancel.length === 0 || item.freeCancellation)
  );
}

function SearchForm({ initial, onSearch }) {
  const [where, setWhere] = useState(initial.where);
  const [guests, setGuests] = useState(initial.guests);
  const [dates, setDates] = useState([
    initial.checkIn ? parseISO(initial.checkIn) : null,
    initial.checkOut ? parseISO(initial.checkOut) : null,
  ]);
  const [checkIn, checkOut] = dates;

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (where.trim()) params.set('query', where.trim());
    if (checkIn && checkOut) {
      params.set('checkIn', format(checkIn, 'yyyy-MM-dd'));
      params.set('checkOut', format(checkOut, 'yyyy-MM-dd'));
    }
    params.set('guests', guests);
    onSearch(params);
  };

  return (
    <form className={styles.search} onSubmit={handleSubmit}>
      <div className={form.field}>
        <label htmlFor="stay-where" className={form.label}>
          Куди
        </label>
        <input
          id="stay-where"
          type="text"
          className={form.input}
          placeholder="Місто, регіон або готель"
          value={where}
          onChange={(event) => setWhere(event.target.value)}
        />
      </div>

      <div className={form.field}>
        <label htmlFor="stay-dates" className={form.label}>
          Дати
        </label>
        <DatePicker
          id="stay-dates"
          locale="uk"
          dateFormat="dd.MM.yyyy"
          selectsRange
          startDate={checkIn}
          endDate={checkOut}
          minDate={new Date()}
          onChange={setDates}
          placeholderText="Заїзд - виїзд"
          autoComplete="off"
          className={form.input}
          wrapperClassName={form.dateWrapper}
          popperClassName={form.datePopper}
        />
      </div>

      <div className={form.field}>
        <label htmlFor="stay-guests" className={form.label}>
          Гості
        </label>
        <select
          id="stay-guests"
          className={`${form.input} ${form.select}`}
          value={guests}
          onChange={(event) => setGuests(event.target.value)}
        >
          {guestOptions.map((count) => (
            <option key={count} value={count}>
              {guestsLabel(count)}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className={form.submit}>
        Пошук
      </button>
    </form>
  );
}

function FilterGroup({ title, options, selected, onToggle }) {
  if (options.length === 0) return null;

  return (
    <fieldset className={styles.group}>
      <legend className={styles.groupTitle}>{title}</legend>
      {options.map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="checkbox"
            checked={selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}

export default function StaysPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('query') || '';
  const guests = searchParams.get('guests') || '2';
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const country = findCountry(searchParams.get('country'), query);
  const place = country ? country.name : query.charAt(0).toUpperCase() + query.slice(1);
  const nights = countNights(checkIn, checkOut);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getProperties({ guests });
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
  }, [guests]);

  const amenityOptions = useMemo(() => {
    const names = items.flatMap((item) => item.amenities.map(amenityName));
    return [...new Set(names)].sort().map((name) => ({ value: name, label: name }));
  }, [items]);

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();

    const list = items.filter((item) => {
      const inPlace = country
        ? item.country === country.serverName
        : ` ${item.name} ${item.cityName} ${item.address}`.toLowerCase().includes(` ${text}`);
      return inPlace && matchesFilters(item, filters);
    });

    if (sortBy === 'cheap') return list.sort((a, b) => a.minPricePerNight - b.minPricePerNight);
    if (sortBy === 'expensive') return list.sort((a, b) => b.minPricePerNight - a.minPricePerNight);
    return list.sort((a, b) => b.rating - a.rating);
  }, [items, query, country, filters, sortBy]);

  const hasFilters = Object.values(filters).some((values) => values.length > 0);

  const toggleFilter = (group) => (value) => {
    setFilters((current) => ({
      ...current,
      [group]: current[group].includes(value)
        ? current[group].filter((item) => item !== value)
        : [...current[group], value],
    }));
  };

  const details = new URLSearchParams({ guests });
  if (nights > 0) {
    details.set('checkIn', checkIn);
    details.set('checkOut', checkOut);
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>{place ? `Результати пошуку: ${place}` : 'Пошук житла'}</h1>

      <SearchForm
        key={searchParams.toString()}
        initial={{ where: place, guests, checkIn, checkOut }}
        onSearch={setSearchParams}
      />

      <div className={styles.layout}>
        <aside className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>Фільтри</h2>
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              {filtersOpen ? 'Згорнути' : 'Показати'}
            </button>
          </div>

          <div className={filtersOpen ? `${styles.groups} ${styles.groupsOpen}` : styles.groups}>
            <FilterGroup
              title="Ціна за ніч, UAH"
              options={priceRanges}
              selected={filters.price}
              onToggle={toggleFilter('price')}
            />
            <FilterGroup
              title="Тип помешкання"
              options={typeOptions}
              selected={filters.type}
              onToggle={toggleFilter('type')}
            />
            <FilterGroup
              title="Зручності"
              options={amenityOptions}
              selected={filters.amenity}
              onToggle={toggleFilter('amenity')}
            />
            <FilterGroup
              title="Оцінка гостей"
              options={ratingOptions}
              selected={filters.rating}
              onToggle={toggleFilter('rating')}
            />
            <FilterGroup
              title="Безкоштовне скасування"
              options={cancelOptions}
              selected={filters.cancel}
              onToggle={toggleFilter('cancel')}
            />
            {hasFilters && (
              <button
                type="button"
                className={styles.reset}
                onClick={() => setFilters(emptyFilters)}
              >
                Скинути фільтри
              </button>
            )}
          </div>
        </aside>

        <section className={styles.results}>
          <div className={styles.resultsHead}>
            <h2 className={styles.found}>
              {loading ? 'Шукаємо помешкання' : `Знайдено помешкань: ${results.length}`}
            </h2>
            <select
              aria-label="Сортування"
              className={styles.sort}
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="recommended">Сортування: рекомендовані</option>
              <option value="cheap">Спочатку дешевші</option>
              <option value="expensive">Спочатку дорожчі</option>
            </select>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          {!loading && !error && results.length === 0 && (
            <div className={styles.empty}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="8.5" />
                <path d="M16.2 16.2 23 23" />
              </svg>
              <p>
                На жаль, не знайдено помешкань за вашим пошуковим запитом
                <br />
                Спробуйте його змінити
              </p>
            </div>
          )}

          {!loading &&
            results.map((item) => (
              <article key={item.id} className={styles.card}>
                <div
                  className={styles.media}
                  style={{ background: getPlaceholderGradient(item.id) }}
                >
                  {item.mainPhoto && <img src={item.mainPhoto} alt="" />}
                </div>

                <div className={styles.info}>
                  <h3 className={styles.name}>{item.name}</h3>
                  <p className={styles.place}>
                    {item.cityName}, {getCountryName(item.country)}
                  </p>
                  <p className={styles.type}>{typeLabels[item.type] || item.type}</p>
                  {item.freeCancellation && <p className={styles.free}>Безкоштовне скасування</p>}
                </div>

                <div className={styles.side}>
                  <div className={styles.score}>
                    <span>
                      {item.reviewsCount}{' '}
                      {plural(item.reviewsCount, 'відгук', 'відгуки', 'відгуків')}
                    </span>
                    {item.rating > 0 && (
                      <span className={styles.rating}>
                        ★ {item.rating.toFixed(1).replace('.', ',')}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className={styles.price}>від {formatUah(item.minPricePerNight)} / ніч</p>
                    {nights > 0 && (
                      <p className={styles.total}>
                        {formatUah(item.minPricePerNight * nights)} за {nights}{' '}
                        {plural(nights, 'ніч', 'ночі', 'ночей')}
                      </p>
                    )}
                  </div>
                  <Link to={`/property/${item.id}?${details}`} className={styles.open}>
                    Переглянути
                  </Link>
                </div>
              </article>
            ))}
        </section>
      </div>
    </div>
  );
}