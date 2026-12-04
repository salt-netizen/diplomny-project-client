import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Panel from '../../components/cabinet/Panel.jsx';
import StatCard from '../../components/cabinet/StatCard.jsx';
import InfoRow from '../../components/cabinet/InfoRow.jsx';
import styles from './UserCabinet.module.css';

const menu = [
  { to: '/account', label: 'Огляд', end: true },
  { to: '/account/bookings', label: 'Мої бронювання' },
  { to: '/account/favorites', label: 'Обране' },
  { to: '/account/messages', label: 'Повідомлення' },
  { to: '/account/profile', label: 'Особисті дані' },
  { to: '/account/settings', label: 'Налаштування' },
];

const mobileMenu = [
  { to: '/account', label: 'Огляд', end: true },
  { to: '/account/bookings', label: 'Бронювання' },
  { to: '/account/favorites', label: 'Обране' },
  { to: '/account/profile', label: 'Профіль' },
];

const sections = {
  bookings: { title: 'Мої бронювання', text: 'Тут буде список ваших бронювань' },
  favorites: { title: 'Обране', text: 'Тут будуть збережені помешкання' },
  messages: { title: 'Повідомлення', text: 'Тут буде листування з власниками житла' },
  profile: { title: 'Особисті дані', text: "Тут можна буде змінити ім'я, контакти та пароль" },
  settings: { title: 'Налаштування', text: 'Тут будуть налаштування сповіщень і безпеки' },
};

const booking = {
  title: 'Апартаменти «Львів»',
  city: 'Львів',
  dates: '12-15 грудня',
  guests: '2 гості',
  nights: '3 ночі',
};

const saved = [
  { id: 1, title: 'Київ · Апартаменти в центрі' },
  { id: 2, title: 'Карпати · Будиночок з видом' },
  { id: 3, title: 'Одеса · Студія біля моря' },
];

function Overview() {
  return (
    <>
      <div className={styles.stats}>
        <StatCard
          label="Майбутні бронювання"
          value={1}
          note={`${booking.city} · ${booking.dates}`}
        />
        <StatCard label="Збережені помешкання" value={saved.length} note="2 нові пропозиції" />
        <StatCard label="Повідомлення" value={1} note="Потребує відповіді" />
      </div>

      <Panel title="Найближче бронювання">
        <div className={styles.booking}>
          <div className={styles.photo}>Фото помешкання</div>
          <div>
            <h3 className={styles.bookingTitle}>{booking.title}</h3>
            <p className={styles.bookingInfo}>
              {booking.city} · {booking.dates} · {booking.guests}
            </p>
            <p className={styles.status}>Статус: підтверджено</p>
            <Link to="/account/bookings" className={styles.button}>
              Переглянути бронювання
            </Link>
          </div>
        </div>

        <div className={styles.bookingRows}>
          <InfoRow
            title={booking.title}
            text={`${booking.city} · ${booking.dates}`}
            action="Підтверджено"
          />
          <InfoRow
            title="Деталі заселення"
            text={`${booking.guests} · ${booking.nights}`}
            action="Переглянути"
            to="/account/bookings"
          />
          <InfoRow
            title="Зв'язатися з власником"
            text="Повідомлення щодо заїзду"
            action="Відкрити чат"
            to="/account/messages"
          />
        </div>
      </Panel>

      <Panel title="Ваші збережені помешкання" className={styles.desktopPanel}>
        <div className={styles.saved}>
          {saved.map((item) => (
            <Link key={item.id} to="/account/favorites" className={styles.place}>
              <span className={styles.placeTitle}>{item.title}</span>
              <span className={styles.placeLink}>Переглянути деталі</span>
            </Link>
          ))}
        </div>
      </Panel>

      <Panel title="Особисті можливості" className={styles.mobilePanel}>
        <InfoRow
          title="Редагувати дані"
          text="Контакти та безпека"
          action="Перейти"
          to="/account/profile"
        />
        <InfoRow
          title="Збережене житло"
          text={`${saved.length} помешкання у списку`}
          action="Переглянути"
          to="/account/favorites"
        />
        <InfoRow
          title="Історія поїздок"
          text="Попередні бронювання"
          action="Відкрити"
          to="/account/bookings"
        />
      </Panel>
    </>
  );
}

export default function UserCabinet() {
  const { user } = useAuth();
  const { section } = useParams();
  const current = sections[section];

  if (section && !current) return <Navigate to="/account" replace />;

  return (
    <CabinetLayout
      title="Мій кабінет"
      subtitle="Ваші подорожі, збережені помешкання та особисті дані"
      badge="Зареєстрований користувач"
      name={user?.firstName || user?.email || 'Мій профіль'}
      caption="Особистий профіль"
      menu={menu}
      mobileMenu={mobileMenu}
    >
      {current ? (
        <Panel title={current.title}>
          <p className={styles.empty}>{current.text}</p>
        </Panel>
      ) : (
        <Overview />
      )}
    </CabinetLayout>
  );
}