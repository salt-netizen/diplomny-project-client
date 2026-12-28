import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getRoleHome } from '../../routes/roleHome.js';
import ProfileMenu from './ProfileMenu.jsx';
import { getProfileLinks } from './profileLinks.js';
import styles from './Header.module.css';

const links = [
  { to: '/stays', label: 'Житло' },
  { to: '/search', label: 'Напрями' },
  { to: '/account/bookings', label: 'Мої бронювання' },
];

export default function Header() {
  const { user, isAuth, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo} onClick={closeMenu}>
        MERYDIAN
      </Link>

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
          {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>

      <nav className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}>
        <div className={styles.links}>
          {links.map((link) => (
            <Link key={link.label} to={link.to} onClick={closeMenu}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className={styles.right}>
          <Link
            to={isAuth ? getRoleHome(user) : '/account'}
            className={styles.cabinet}
            onClick={closeMenu}
          >
            Кабінет
          </Link>
          {isAuth ? (
            <>
              <ProfileMenu user={user} onLogout={handleLogout} />
              <div className={styles.mobileProfile}>
                {getProfileLinks(user).map((item) => (
                  <Link key={item.to} to={item.to} onClick={closeMenu}>
                    {item.label}
                  </Link>
                ))}
                <button type="button" className={styles.logout} onClick={handleLogout}>
                  Вийти з акаунта
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className={styles.icon} aria-label="Увійти" onClick={closeMenu}>
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>
              </Link>
              <Link to="/login" className={styles.mobileItem} onClick={closeMenu}>
                Увійти
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}