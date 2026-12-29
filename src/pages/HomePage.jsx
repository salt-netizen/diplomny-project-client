import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DatePicker, { registerLocale } from 'react-datepicker';
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';
import { getCities } from '../api/tours.js';
import { getPlaceholderGradient, getProperties } from '../api/properties.js';
import { countries, getCountryName } from '../data/countries.js';
import styles from './HomePage.module.css';

registerLocale('uk', uk);

const guestOptions = [1, 2, 3, 4, 5, 6];

function guestsLabel(count) {
  if (count === 1) return '1 гість';
  if (count < 5) return `${count} гості`;
  return `${count} гостей`;
}

function Icon({ size = 38, width = 1.8, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const benefits = [
  {
    title: 'Безкоштовне скасування',
    text: 'Позначка на кожному варіанті, де плани можна змінити без доплат',
    icon: (
      <path d="M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8.5 14.5l2.5 2.5 4.5-4.5" />
    ),
  },
  {
    title: 'Оцінки справжніх гостей',
    text: 'Відгуки залишають лише ті, хто вже жив у помешканні',
    icon: (
      <path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM12 6.2l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" />
    ),
  },
  {
    title: 'Ціна в гривнях',
    text: 'Підсумкова сума без прихованих зборів одразу в результатах пошуку',
    icon: (
      <path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 9.5h20M12 11a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6zM5.5 14h.01M18.5 14h.01" />
    ),
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [where, setWhere] = useState('');
  const [dates, setDates] = useState([null, null]);
  const [guests, setGuests] = useState('2');
  const [checkIn, checkOut] = dates;

  useEffect(() => {
    let active = true;

    getCities()
      .then((data) => {
        if (active) setCities(data);
      })
      .catch(() => {});

    getProperties()
      .then((data) => {
        if (active) setHotels(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const recommended = useMemo(
    () => [...hotels].sort((a, b) => b.rating - a.rating).slice(0, 6),
    [hotels],
  );

  const kyivPhoto = cities.find((city) => city.name === 'Київ')?.imageUrl;

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (where.trim()) params.set('query', where.trim());
    if (checkIn && checkOut) {
      params.set('checkIn', format(checkIn, 'yyyy-MM-dd'));
      params.set('checkOut', format(checkOut, 'yyyy-MM-dd'));
    }
    params.set('guests', guests);
    navigate(`/stays?${params.toString()}`);
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.intro}>
        <h1 className={styles.title}>Знайдіть місце для наступної подорожі</h1>
        <p className={styles.subtitle}>
          Готелі, апартаменти й затишні будинки
          <span className={styles.subtitleMore}>
            {' '}
            з оцінками справжніх гостей і чесною ціною в гривнях
          </span>
        </p>
      </div>

      <section className={styles.hero}>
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
              onChange={(event) => setWhere(event.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="home-dates" className={styles.label}>
              Дати
            </label>
            <DatePicker
              id="home-dates"
              locale="uk"
              dateFormat="dd.MM.yyyy"
              selectsRange
              startDate={checkIn}
              endDate={checkOut}
              minDate={new Date()}
              onChange={setDates}
              placeholderText="Заїзд - виїзд"
              autoComplete="off"
              className={styles.input}
              wrapperClassName={styles.dateWrapper}
              popperClassName={styles.datePopper}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="home-guests" className={styles.label}>
              Гості
            </label>
            <select
              id="home-guests"
              className={`${styles.input} ${styles.select}`}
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

          <button type="submit" className={styles.submit}>
            Знайти житло
          </button>
        </form>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>Де бажаєте зупинитися?</h2>
          <Link to="/stays" className={styles.allLink}>
            Усі напрями →
          </Link>
        </div>

        <div className={`${styles.row} ${styles.countries}`}>
          {countries.map((country) => {
            const photo = country.photo || kyivPhoto;

            return (
              <Link
                key={country.code}
                to={`/stays?country=${country.code}`}
                className={styles.country}
              >
                {photo && <img src={photo} alt="" className={styles.photo} />}
                <span className={styles.countryInfo}>
                  <span className={styles.countryName}>{country.name}</span>
                  <span className={styles.countryCities}>{country.cities}</span>
                </span>
                <span className={styles.arrow}>
                  <Icon size={26} width={2}>
                    <path d="M4 12h16M13 5l7 7-7 7" />
                  </Icon>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {recommended.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Рекомендації від гостей</h2>

          <div className={`${styles.row} ${styles.hotels}`}>
            {recommended.map((hotel) => (
              <Link key={hotel.id} to={`/property/${hotel.id}`} className={styles.hotel}>
                <span
                  className={styles.hotelMedia}
                  style={{ background: getPlaceholderGradient(hotel.id) }}
                >
                  {hotel.mainPhoto && <img src={hotel.mainPhoto} alt="" className={styles.photo} />}
                  {hotel.rating > 0 && (
                    <span className={styles.rating}>
                      ★ {hotel.rating.toFixed(1).replace('.', ',')}
                    </span>
                  )}
                </span>
                <span className={styles.hotelTop}>
                  <span className={styles.hotelName}>{hotel.name}</span>
                  <span className={styles.hotelPrice}>
                    від UAH {hotel.minPricePerNight.toLocaleString('uk-UA')} / ніч
                  </span>
                </span>
                <span className={styles.hotelCity}>
                  {hotel.cityName}, {getCountryName(hotel.country)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.benefits}>
        {benefits.map((item) => (
          <div key={item.title}>
            <span className={styles.benefitIcon}>
              <Icon>{item.icon}</Icon>
            </span>
            <h3 className={styles.benefitTitle}>{item.title}</h3>
            <p className={styles.benefitText}>{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}