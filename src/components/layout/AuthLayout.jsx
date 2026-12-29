import { Link, Outlet } from 'react-router-dom';
import Footer from './Footer.jsx';
import Logo from './Logo.jsx';
import styles from './AuthLayout.module.css';

export default function AuthLayout() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo />
        <Link to="/" className={styles.back}>
          <span className={styles.backFull}>Повернутися на головну</span>
          <span className={styles.backShort}>На головну</span>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <path d="M9 21v-8h6v8" />
          </svg>
        </Link>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <Footer compact />
    </div>
  );
}