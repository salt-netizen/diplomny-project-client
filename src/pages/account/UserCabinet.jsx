import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Overview from './user/Overview.jsx';
import Bookings from './user/Bookings.jsx';
import Favorites from './user/Favorites.jsx';
import Messages from './user/Messages.jsx';
import Notifications from './user/Notifications.jsx';
import Profile from './user/Profile.jsx';
import Security from './user/Security.jsx';
import Payments from './user/Payments.jsx';
import Reviews from './user/Reviews.jsx';

const sections = [
  { path: '', label: 'Огляд', short: 'Огляд', Component: Overview },
  { path: 'bookings', label: 'Мої бронювання', short: 'Бронювання', Component: Bookings },
  { path: 'favorites', label: 'Обране', short: 'Обране', Component: Favorites },
  { path: 'messages', label: 'Повідомлення', short: 'Чати', Component: Messages },
  { path: 'notifications', label: 'Сповіщення', short: 'Сповіщення', Component: Notifications },
  { path: 'reviews', label: 'Відгуки', short: 'Відгуки', Component: Reviews },
  { path: 'payments', label: 'Способи оплати', short: 'Оплата', Component: Payments },
  { path: 'profile', label: 'Особисті дані', short: 'Профіль', Component: Profile },
  { path: 'security', label: 'Безпека', short: 'Безпека', Component: Security },
];

const toMenu = (labelKey) =>
  sections.map((item) => ({
    to: item.path ? `/account/${item.path}` : '/account',
    label: item[labelKey],
    end: !item.path,
  }));

const menu = toMenu('label');
const tabPaths = ['/account', '/account/bookings', '/account/favorites', '/account/profile'];
const mobileMenu = toMenu('short').filter((item) => tabPaths.includes(item.to));

export default function UserCabinet() {
  const { user } = useAuth();
  const { section = '' } = useParams();
  const current = sections.find((item) => item.path === section);

  if (section === 'settings') return <Navigate to="/account/security" replace />;
  if (!current) return <Navigate to="/account" replace />;

  const { Component } = current;

  return (
    <CabinetLayout
      title="Мій кабінет"
      subtitle="Ваші подорожі, збережені помешкання та особисті дані"
      badge="Зареєстрований користувач"
      name={[user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email}
      caption="Особистий профіль"
      menu={menu}
      mobileMenu={mobileMenu}
    >
      <Component />
    </CabinetLayout>
  );
}
