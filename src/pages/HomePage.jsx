import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCities, getTours } from '../api/tours.js';
import { formatPrice } from '../api/tourBookings.js';
import styles from './HomePage.module.css';

const cityGradients = [
  'linear-gradient(135deg, #7aa7d9, #e7b5d0)',
  'linear-gradient(135deg, #54b7c4, #e6deba)',
  'linear-gradient(135deg, #8b8ad1, #f2c1b6)',
  'linear-gradient(135deg, #5f9ea0, #b7d7c7)',
];

const guestOptions = [1, 2, 3, 4, 5, 6];

function guestsLabel(count) {
  if (count === 1) return '1 гість';
  if (count < 5) return `${count} гості`;
  return `${count} гостей`;
}

function Icon({ children }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const benefits = [
  {
    title: 'Безкоштовне скасування',
    text: 'Позначка на кожному варіанті, де плани можна змінити без доплат',
    icon: (
      <Icon>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4" />
      </Icon>
    ),
  },
  {
    title: 'Оцінки справжніх гостей',
    text: 'Відгуки залишають лише ті, хто вже жив у помешканні',
    icon: (
      <Icon>
        <path d="M4 5h16v11H9l-5 4z" />
        <path d="M12 8l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L9 10.3 11 10z" />
      </Icon>
    ),
  },
  {
    title: 'Ціна в гривнях',
    text: 'Підсумкова сума без прихованих зборів одразу в результатах пошуку',
    icon: (
      <Icon>
        <rect x="3" y="6" width="18" height="12" rx="3" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6 12h.01M18 12h.01" />
      </Icon>
    ),
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [tours, setTours] = useState([]);
  const [where, setWhere] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2');

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;

    getCities()
      .then((data) => {
        if (active) setCities(data);
      })
      .catch(() => {});

    getTours()
      .then((data) => {
        if (active) setTours(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const recommended = useMemo(
    () =>
      [...tours]
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, 6),
    [tours],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (where.trim()) params.set('query', where.trim());
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    params.set('guests', guests);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className={styles.page}>
      <section className={`container ${styles.hero}`}>
        <h1 className={styles.title}>Знайдіть місце для наступної подорожі</h1>
        <p className={styles.subtitle}>Готелі, апартаменти й затишні будинки</p>

        <div className={styles.heroMedia}>
          <form className={styles.search} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label htmlFor="home-where" className={styles.label}>
                Куди
              </label>
              <input
                id="home-where"
                type="text"
                className={styles.input}
                placeholder="Місто, регіон або готель"
                value={where}
                onChange={(e) => setWhere(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Дати</span>
              <div className={styles.dates}>
                <input
                  type="date"
                  className={styles.input}
                  aria-label="Заїзд"
                  min={today}
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                />
                <input
                  type="date"
                  className={styles.input}
                  aria-label="Виїзд"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="home-guests" className={styles.label}>
                Гості
              </label>
              <select
                id="home-guests"
                className={styles.input}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              >
                {guestOptions.map((count) => (
                  <option key={count} value={count}>
                    {guestsLabel(count)}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className={styles.submit}>
              Знайти житло
            </button>
          </form>
        </div>
      </section>

      {cities.length > 0 && (
        <section className={`container ${styles.section}`}>
          <h2 className={styles.sectionTitle}>Де бажаєте зупинитися?</h2>
          <div className={`${styles.scrollRow} ${styles.cities}`}>
            {cities.map((city, index) => (
              <Link
                key={city.id}
                to={`/search?cityId=${city.id}`}
                className={styles.cityCard}
                  style={{
                    background: city.imageUrl
                    ? `linear-gradient(180deg, rgba(36, 35, 74, 0) 45%, rgba(36, 35, 74, 0.45) 100%), url(${city.imageUrl}) center / cover`
                    : cityGradients[index % cityGradients.length],
                }}
              >
                <span className={styles.cityName}>{city.name}</span>
                <span className={styles.arrow}>
                  <ArrowIcon />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recommended.length > 0 && (
        <section className={`container ${styles.section}`}>
          <h2 className={styles.sectionTitle}>Рекомендації від гостей</h2>
          <div className={`${styles.scrollRow} ${styles.recommended}`}>
            {recommended.map((tour) => {
              const photo = tour.photos?.find((p) => p.isMain)?.url || tour.photos?.[0]?.url;
              const rating = Number(tour.rating);

              return (
                <Link key={tour.id} to={`/tour/${tour.id}`} className={styles.tourCard}>
                  <div className={styles.tourMedia}>
                    {photo ? <img src={photo} alt={tour.name} /> : <span>{tour.city?.name}</span>}
                    {rating > 0 && (
                      <span className={styles.rating}>
                        ★ {rating.toFixed(1).replace('.', ',')}
                      </span>
                    )}
                    <span className={`${styles.arrow} ${styles.tourArrow}`}>
                      <ArrowIcon />
                    </span>
                  </div>
                  <div className={styles.tourInfo}>
                    <div>
                      <h3 className={styles.tourName}>{tour.name}</h3>
                      {tour.city?.name && <p className={styles.tourCity}>{tour.city.name}</p>}
                    </div>
                    <p className={styles.tourPrice}>від {formatPrice(tour.pricePerPerson)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className={`container ${styles.section}`}>
        <div className={styles.benefits}>
          {benefits.map((item) => (
            <div key={item.title} className={styles.benefit}>
              <span className={styles.benefitIcon}>{item.icon}</span>
              <h3 className={styles.benefitTitle}>{item.title}</h3>
              <p className={styles.benefitText}>{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}