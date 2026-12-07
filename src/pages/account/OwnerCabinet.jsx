import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Panel from '../../components/cabinet/Panel.jsx';
import StatCard from '../../components/cabinet/StatCard.jsx';
import InfoRow from '../../components/cabinet/InfoRow.jsx';
import styles from './RoleCabinet.module.css';

const menu = [
  { to: '/owner', label: 'Огляд', end: true },
  { to: '/owner/properties', label: 'Мої помешкання' },
  { to: '/owner/bookings', label: 'Бронювання' },
  { to: '/owner/calendar', label: 'Календар' },
  { to: '/owner/finances', label: 'Фінанси' },
  { to: '/owner/reviews', label: 'Відгуки' },
  { to: '/owner/settings', label: 'Налаштування' },
];

const mobileMenu = [
  { to: '/owner', label: 'Огляд', end: true },
  { to: '/owner/properties', label: "Об'єкти" },
  { to: '/owner/calendar', label: 'Календар' },
  { to: '/owner/settings', label: 'Меню' },
];

const sections = {
  properties: {
    title: 'Мої помешкання',
    text: 'Тут буде список ваших оголошень, додавання та редагування житла',
  },
  bookings: {
    title: 'Бронювання',
    text: 'Тут будуть запити гостей, підтвердження та відхилення бронювань',
  },
  calendar: {
    title: 'Календар',
    text: 'Тут буде календар доступності та ручне блокування дат',
  },
  finances: {
    title: 'Фінанси',
    text: 'Тут буде статистика доходів і виплат за помешканнями',
  },
  reviews: {
    title: 'Відгуки',
    text: 'Тут будуть відгуки гостей і відповіді власника',
  },
  settings: {
    title: 'Налаштування',
    text: 'Тут будуть налаштування профілю власника та сповіщень',
  },
};

const bookings = [];
const properties = [];

function Overview() {
  return (
    <>
      <div className={styles.stats}>
        <StatCard label="Опубліковані помешкання" value={properties.length} />
        <StatCard label="Підтверджені бронювання" value={0} />
        <StatCard label="Очікує підтвердження" value={0} />
      </div>

      <Panel title="Останні бронювання">
        {bookings.length > 0 ? (
          bookings.map((item) => (
            <InfoRow
              key={item.id}
              title={item.title}
              text={item.text}
              action={item.action}
              to={item.to}
            />
          ))
        ) : (
          <p className={styles.empty}>Немає бронювань</p>
        )}
      </Panel>

      <Panel title="Мої помешкання · статус та зайняті дати" className={styles.desktopPanel}>
        {properties.length > 0 ? (
          <div className={styles.cards}>
            {properties.map((item) => (
              <Link key={item.id} to={item.to} className={styles.card}>
                <span className={styles.cardHead}>
                  <span className={styles.cardTitle}>{item.title}</span>
                  <span className={styles.cardSub}>{item.status}</span>
                </span>
                <span className={styles.cardLink}>{item.linkLabel}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className={styles.empty}>Немає опублікованих помешкань</p>
        )}
      </Panel>

      <Panel title="Мої помешкання" className={styles.mobilePanel}>
        {properties.length > 0 ? (
          properties.map((item) => (
            <InfoRow
              key={item.id}
              title={item.title}
              text={item.status}
              action={item.mobileAction}
              to={item.to}
            />
          ))
        ) : (
          <p className={styles.empty}>Немає опублікованих помешкань</p>
        )}
      </Panel>
    </>
  );
}

export default function OwnerCabinet() {
  const { user } = useAuth();
  const { section } = useParams();
  const current = sections[section];

  if (section && !current) return <Navigate to="/owner" replace />;

  return (
    <CabinetLayout
      title="Кабінет власника житла"
      subtitle="Керуйте оголошеннями, запитами гостей і доступністю номерів."
      badge="Партнер платформи"
      name={user?.firstName || user?.email || 'Власник помешкань'}
      caption="Профіль власника"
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