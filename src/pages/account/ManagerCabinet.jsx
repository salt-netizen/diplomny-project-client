import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Panel from '../../components/cabinet/Panel.jsx';
import StatCard from '../../components/cabinet/StatCard.jsx';
import InfoRow from '../../components/cabinet/InfoRow.jsx';
import styles from './RoleCabinet.module.css';

const menu = [
  { to: '/manager', label: 'Огляд', end: true },
  { to: '/manager/properties', label: "Об'єкти компанії" },
  { to: '/manager/bookings', label: 'Бронювання' },
  { to: '/manager/team', label: 'Команда' },
  { to: '/manager/analytics', label: 'Аналітика' },
  { to: '/manager/reports', label: 'Звіти' },
  { to: '/manager/settings', label: 'Налаштування' },
];

const mobileMenu = [
  { to: '/manager', label: 'Огляд', end: true },
  { to: '/manager/properties', label: "Об'єкти" },
  { to: '/manager/team', label: 'Команда' },
  { to: '/manager/reports', label: 'Звіти' },
];

const sections = {
  properties: {
    title: "Об'єкти компанії",
    text: "Тут буде керування об'єктами та турами компанії",
  },
  bookings: {
    title: 'Бронювання',
    text: 'Тут будуть бронювання та звернення клієнтів компанії',
  },
  team: {
    title: 'Команда',
    text: 'Тут буде керування ролями та доступом співробітників',
  },
  analytics: {
    title: 'Аналітика',
    text: 'Тут буде аналітика бронювань, заповнюваності та доходів',
  },
  reports: {
    title: 'Звіти',
    text: "Тут будуть операційні звіти за об'єктами компанії",
  },
  settings: {
    title: 'Налаштування',
    text: 'Тут будуть налаштування кабінету менеджера та сповіщень',
  },
};

const tasks = [];

const management = [
  {
    id: 1,
    title: 'Ролі та доступ співробітників',
    mobileText: 'Керування командою',
    linkLabel: 'Переглянути деталі',
    mobileAction: 'Керувати',
    to: '/manager/team',
  },
  {
    id: 2,
    title: "Звіти за об'єктами",
    mobileText: 'Операційні показники',
    linkLabel: 'Відкрити розділ',
    mobileAction: 'Відкрити',
    to: '/manager/reports',
  },
  {
    id: 3,
    title: 'Аналітика бронювань',
    mobileText: 'Заповнюваність і дохід',
    linkLabel: 'Перейти до списку',
    mobileAction: 'Переглянути',
    to: '/manager/analytics',
  },
];

function Overview() {
  return (
    <>
      <div className={styles.stats}>
        <StatCard label="Об'єкти компанії" value={0} />
        <StatCard label="Співробітники" value={0} />
        <StatCard label="Заповнюваність" value="0%" />
      </div>

      <Panel title="Задачі команди">
        {tasks.length > 0 ? (
          tasks.map((item) => (
            <InfoRow
              key={item.id}
              title={item.title}
              text={item.text}
              action={item.action}
              to={item.to}
            />
          ))
        ) : (
          <p className={styles.empty}>Немає активних задач</p>
        )}
      </Panel>

      <Panel title="Керування компанією" className={styles.desktopPanel}>
        <div className={styles.cards}>
          {management.map((item) => (
            <Link key={item.id} to={item.to} className={styles.card}>
              <span className={styles.cardTitle}>{item.title}</span>
              <span className={styles.cardLink}>{item.linkLabel}</span>
            </Link>
          ))}
        </div>
      </Panel>

      <Panel title="Управління компанією" className={styles.mobilePanel}>
        {management.map((item) => (
          <InfoRow
            key={item.id}
            title={item.title}
            text={item.mobileText}
            action={item.mobileAction}
            to={item.to}
          />
        ))}
      </Panel>
    </>
  );
}

export default function ManagerCabinet() {
  const { user } = useAuth();
  const { section } = useParams();
  const current = sections[section];

  if (section && !current) return <Navigate to="/manager" replace />;

  return (
    <CabinetLayout
      title="Панель менеджера компанії"
      subtitle="Операційне управління об'єктами та командою компанії."
      badge="Менеджер"
      name={user?.firstName || user?.email || 'Менеджер компанії'}
      caption="Командний доступ"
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