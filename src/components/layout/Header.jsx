import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import ProfileMenu from './ProfileMenu.jsx';
import { getProfileLinks } from './profileLinks.js';
import styles from './Header.module.css';

const links = [
  { to: '/stays', label: 'Житло', sections: ['/stays', '/property'] },
  { to: '/search', label: 'Напрями', sections: ['/search', '/tour'] },
  { to: '/account/bookings', label: 'Мої бронювання', sections: ['/account/bookings'] },
];

function isActiveLink(link, pathname) {
  if (pathname === '/') return link.to === '/stays';
  return link.sections.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export default function Header() {
  const { user, isAuth, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className={styles.header}>
      <Logo onClick={closeMenu} />

      <nav className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}>
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={
              isActiveLink(link, pathname) ? `${styles.link} ${styles.active}` : styles.link
            }
            onClick={closeMenu}
          >
            {link.label}
          </Link>
        ))}

        {isAuth && (
          <div className={styles.mobileProfile}>
            {getProfileLinks(user)
              .filter((item) => item.to !== '/account/bookings')
              .map((item) => (
                <Link key={item.to} to={item.to} className={styles.link} onClick={closeMenu}>
                  {item.label}
                </Link>
              ))}
            <Link to="/help" className={styles.link} onClick={closeMenu}>
              Довідка
            </Link>
            <button type="button" className={styles.logout} onClick={handleLogout}>
              Вийти з акаунта
            </button>
          </div>
        )}
      </nav>

      <div className={styles.right}>
        {isAuth && (
          <>
            <Link to="/help" className={styles.help}>
              Довідка
            </Link>
            <ProfileMenu user={user} onLogout={handleLogout} />
          </>
        )}
        {!isAuth && !loading && (
          <Link to="/login" className={styles.login} onClick={closeMenu}>
            Авторизуватись
          </Link>
        )}
      </div>

      <button
        type="button"
        className={styles.burger}
        aria-label="Меню"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M2 4h20M2 12h20M2 20h20" />}
        </svg>
      </button>
    </header>
  );
}