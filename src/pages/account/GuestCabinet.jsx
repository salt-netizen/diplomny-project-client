import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DatePicker, { registerLocale } from 'react-datepicker';
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Panel from '../../components/cabinet/Panel.jsx';
import InfoRow from '../../components/cabinet/InfoRow.jsx';
import styles from './GuestCabinet.module.css';

registerLocale('uk', uk);

const menu = [
  { to: '/account', label: 'Огляд', end: true },
  { to: '/search', label: 'Пошук житла' },
  { to: '/login', label: 'Збережене' },
  { to: '/login', label: 'Бронювання' },
  { to: '/help', label: 'Допомога' },
];

const mobileMenu = [
  { to: '/search', label: 'Пошук' },
  { to: '/login', label: 'Увійти' },
  { to: '/help', label: 'Допомога' },
];

const features = [
  {
    title: 'Пошук житла',
    text: 'Перегляд міст, дат та доступних помешкань',
    note: 'Доступно без реєстрації',
    action: 'Переглянути',
    to: '/search',
    icon: <path d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM20 20l-4.5-4.5" />,
  },
  {
    title: 'Збережені варіанти',
    text: 'Після входу можна додавати обране',
    note: 'Потрібен обліковий запис',
    action: 'Увійти',
    to: '/login',
    icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  },
  {
    title: 'Мої бронювання',
    text: 'Історія подорожей після реєстрації',
    note: 'Потрібен обліковий запис',
    action: 'Увійти',
    to: '/login',
    icon: <path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4" />,
  },
];

export default function GuestCabinet() {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [dates, setDates] = useState([null, null]);
  const [checkIn, checkOut] = dates;

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams({ type: 'property' });
    if (city.trim()) params.set('city', city.trim());
    if (checkIn) params.set('checkIn', format(checkIn, 'yyyy-MM-dd'));
    if (checkOut) params.set('checkOut', format(checkOut, 'yyyy-MM-dd'));
    navigate(`/search?${params}`);
  };

  return (
    <CabinetLayout
      title="Гостьовий режим"
      subtitle="Знайдіть житло та відкрийте більше можливостей після входу"
      badge="Обмежений доступ"
      name="Гість платформи"
      caption="Без реєстрації"
      menu={menu}
      mobileMenu={mobileMenu}
    >
      <Panel className={styles.hero}>
        <h2 className={styles.heroTitle}>Плануйте наступну подорож</h2>
        <p className={styles.heroText}>
          Переглядайте житло без облікового запису. Після реєстрації можна зберігати обране,
          керувати бронюваннями та писати власникам
        </p>
        <div className={styles.actions}>
          <Link to="/register" className={styles.primary}>
            Створити обліковий запис
          </Link>
          <Link to="/login" className={styles.secondary}>
            Увійти
          </Link>
        </div>
        <p className={styles.note}>Для гостей доступний перегляд пропозицій та пошук</p>
      </Panel>

      <div className={styles.features}>
        {features.map((item) => (
          <div key={item.title} className={styles.feature}>
            <span className={styles.icon}>
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {item.icon}
              </svg>
            </span>
            <h3 className={styles.featureTitle}>{item.title}</h3>
            <p className={styles.featureText}>{item.text}</p>
          </div>
        ))}
      </div>

      <Panel>
        <h2 className={styles.searchTitle}>Знайти помешкання</h2>
        <form className={styles.search} onSubmit={handleSearch}>
          <div className={styles.field}>
            <label htmlFor="guest-city" className={styles.label}>
              Куди вирушаєте?
            </label>
            <input
              id="guest-city"
              className={styles.input}
              placeholder="Місто або регіон"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="guest-dates" className={styles.label}>
              Дата поїздки
            </label>
            <DatePicker
              id="guest-dates"
              selectsRange
              startDate={checkIn}
              endDate={checkOut}
              onChange={setDates}
              minDate={new Date()}
              locale="uk"
              dateFormat="dd.MM.yyyy"
              placeholderText="Заїзд - виїзд"
              className={styles.input}
              wrapperClassName={styles.picker}
            />
          </div>
          <button type="submit" className={styles.primary}>
            Шукати житло
          </button>
        </form>
        <p className={styles.note}>
          Зареєструйтеся, щоб отримати доступ до всіх можливостей MERYDIAN
        </p>
      </Panel>

      <Panel title="Гостьові можливості" className={styles.mobilePanel}>
        {features.map((item) => (
          <InfoRow
            key={item.title}
            title={item.title}
            text={item.note}
            action={item.action}
            to={item.to}
          />
        ))}
      </Panel>
    </CabinetLayout>
  );
}