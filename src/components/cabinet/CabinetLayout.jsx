import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import MobileTabs from './MobileTabs.jsx';
import './tokens.css';
import styles from './CabinetLayout.module.css';

/* Email переносимо лише перед «@», щоб не рвати його посеред слова */
function DisplayName({ name }) {
  const at = typeof name === 'string' ? name.indexOf('@') : -1;

  if (at < 1) {
    return <p className={styles.name}>{name}</p>;
  }

  return (
    <p className={styles.name} title={name}>
      <span className={styles.namePart}>{name.slice(0, at)}</span>
      <span className={styles.namePart}>{name.slice(at)}</span>
    </p>
  );
}

export default function CabinetLayout({
  title,
  subtitle,
  badge,
  name,
  caption,
  menu,
  mobileMenu,
  children,
}) {
  const { user, isAuth, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className={styles.cabinet}>
      <div className={styles.head}>
        <div>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
        {badge && <span className={styles.badge}>{badge}</span>}
      </div>

      <div className={styles.body}>
        <aside className={styles.sidebar}>
          <div className={styles.profile}>
            <Avatar user={user} />
            <div className={styles.identity}>
              <DisplayName name={name} />
              <p className={styles.caption}>{caption}</p>
            </div>
          </div>

          <nav className={styles.menu}>
            {menu.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? `${styles.item} ${styles.active}` : styles.item
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.help}>
            <p className={styles.helpTitle}>Потрібна допомога?</p>
            <Link to="/help" className={styles.helpLink}>
              Центр підтримки MERYDIAN
            </Link>
            {isAuth && (
              <button type="button" className={styles.logout} onClick={handleLogout}>
                Вийти з акаунта
              </button>
            )}
          </div>
        </aside>

        <div className={styles.content}>{children}</div>
      </div>

      <MobileTabs items={mobileMenu} menu={menu} onLogout={isAuth ? handleLogout : undefined} />
    </div>
  );
}
