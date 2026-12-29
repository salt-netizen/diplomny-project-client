import { Link } from 'react-router-dom';
import styles from './Logo.module.css';

export default function Logo({ small = false, onClick }) {
  return (
    <Link
      to="/"
      className={small ? `${styles.logo} ${styles.small}` : styles.logo}
      onClick={onClick}
    >
      <img src="/images/logo-emblem.png" alt="" className={styles.emblem} />
      <span>MERYDIAN</span>
    </Link>
  );
}