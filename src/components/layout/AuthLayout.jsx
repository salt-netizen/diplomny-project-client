import { Link, Outlet } from 'react-router-dom';
import styles from './AuthLayout.module.css';

export default function AuthLayout() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          MERYDIAN
        </Link>
        <Link to="/" className={styles.back}>
          <span className={styles.backFull}>Повернутися на головну</span>
          <span className={styles.backShort}>На головну</span>
        </Link>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <span className={styles.footerLogo}>MERYDIAN</span>
        <nav className={styles.links}>
          <Link to="/about">Про нас</Link>
          <Link to="/help">Допомога</Link>
          <Link to="/contacts">Контакти</Link>
          <Link to="/terms">Умови користування</Link>
        </nav>
        <p className={styles.copy}>
          © {new Date().getFullYear()} MERYDIAN · <Link to="/help">Допомога</Link>
        </p>
      </footer>
    </div>
  );
}