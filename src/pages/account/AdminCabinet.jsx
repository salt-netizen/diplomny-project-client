import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Panel from '../../components/cabinet/Panel.jsx';
import StatCard from '../../components/cabinet/StatCard.jsx';
import InfoRow from '../../components/cabinet/InfoRow.jsx';
import styles from './RoleCabinet.module.css';

const menu = [
  { to: '/admin', label: 'Огляд платформи', end: true },
  { to: '/admin/users', label: 'Користувачі' },
  { to: '/admin/properties', label: 'Помешкання' },
  { to: '/admin/moderation', label: 'Модерація' },
  { to: '/admin/complaints', label: 'Скарги' },
  { to: '/admin/analytics', label: 'Аналітика' },
  { to: '/admin/settings', label: 'Налаштування' },
];

const mobileMenu = [
  { to: '/admin', label: 'Огляд', end: true },
  { to: '/admin/moderation', label: 'Модерація' },
  { to: '/admin/users', label: 'Користувачі' },
];

const sections = {
  users: {
    title: 'Користувачі',
    text: 'Тут буде список користувачів, зміна ролей і блокування акаунтів',
  },
  properties: {
    title: 'Помешкання',
    text: 'Тут буде каталог усіх оголошень і довідники платформи',
  },
  moderation: {
    title: 'Модерація',
    text: 'Тут буде черга модерації нових оголошень, турів і власників',
  },
  complaints: {
    title: 'Скарги',
    text: 'Тут будуть скарги та звернення користувачів платформи',
  },
  analytics: {
    title: 'Аналітика',
    text: 'Тут буде загальна статистика платформи та журнал дій адміністратора',
  },
  settings: {
    title: 'Налаштування',
    text: 'Тут будуть системні налаштування безпеки та платформи',
  },
};

const moderationQueue = [];

const controls = [
  {
    id: 1,
    title: 'Права доступу користувачів',
    mobileText: 'Користувачі та ролі',
    linkLabel: 'Переглянути деталі',
    mobileAction: 'Керувати',
    to: '/admin/users',
  },
  {
    id: 2,
    title: 'Скарги та звернення',
    mobileText: 'Центр підтримки',
    linkLabel: 'Відкрити розділ',
    mobileAction: 'Відкрити',
    to: '/admin/complaints',
  },
  {
    id: 3,
    title: 'Журнал дій адміністратора',
    mobileText: 'Події та безпека',
    linkLabel: 'Перейти до списку',
    mobileAction: 'Переглянути',
    to: '/admin/analytics',
  },
];

function Overview() {
  return (
    <>
      <div className={styles.stats}>
        <StatCard label="Користувачі" value={0} note="Усі ролі" />
        <StatCard label="Опубліковані об'єкти" value={0} note="Активні оголошення" />
        <StatCard
          label="На модерації"
          value={moderationQueue.length}
          note="Потребують перевірки"
        />
      </div>

      <Panel title="Черга модерації">
        {moderationQueue.length > 0 ? (
          moderationQueue.map((item) => (
            <InfoRow
              key={item.id}
              title={item.title}
              text={item.text}
              action={item.action}
              to={item.to}
            />
          ))
        ) : (
          <p className={styles.empty}>Черга модерації порожня</p>
        )}
      </Panel>

      <Panel title="Системне керування" className={styles.desktopPanel}>
        <div className={styles.cards}>
          {controls.map((item) => (
            <Link key={item.id} to={item.to} className={styles.card}>
              <span className={styles.cardTitle}>{item.title}</span>
              <span className={styles.cardLink}>{item.linkLabel}</span>
            </Link>
          ))}
        </div>
      </Panel>

      <Panel title="Системне керування" className={styles.mobilePanel}>
        {controls.map((item) => (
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

export default function AdminCabinet() {
  const { user } = useAuth();
  const { section } = useParams();
  const current = sections[section];

  if (section && !current) return <Navigate to="/admin" replace />;

  return (
    <CabinetLayout
      title="Панель адміністратора"
      subtitle="Контроль користувачів, оголошень та безпеки платформи."
      badge="Адміністратор"
      name={user?.firstName || user?.email || 'Адміністрація'}
      caption="Системний доступ"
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