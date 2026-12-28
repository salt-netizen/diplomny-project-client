import { getRoleHome } from '../../routes/roleHome.js';

const ownerLink = { to: '/owner', label: 'Кабінет власника' };
const profile = { to: '/account/profile', label: 'Особисті дані' };
const security = { to: '/account/security', label: 'Безпека' };

const guestLinks = [
  { to: '/account', label: 'Огляд' },
  { to: '/account/bookings', label: 'Мої бронювання' },
  { to: '/account/favorites', label: 'Обране' },
  { to: '/account/messages', label: 'Повідомлення' },
  { to: '/account/notifications', label: 'Сповіщення' },
  { to: '/account/reviews', label: 'Відгуки' },
  { to: '/account/payments', label: 'Способи оплати' },
  profile,
  security,
];

export function getProfileLinks(user) {
  // Адміністратора, менеджера та role = Owner AccountPage не пускає в /account/*
  if (user?.role?.toLowerCase() !== 'client') {
    return [{ to: getRoleHome(user), label: 'Мій кабінет' }];
  }

  if (user.isOwner && !user.isClient) return [ownerLink, profile, security];

  return user.isOwner ? [...guestLinks, ownerLink] : guestLinks;
}
