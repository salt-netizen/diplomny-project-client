import { Link } from 'react-router-dom';
import styles from '../components/auth/AuthForm.module.css';

export default function RegisterSuccessPage() {
  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Реєстрацію успішно завершено</h1>
      <p className={styles.successText}>
        Ваш акаунт MERYDIAN створено. Тепер можна увійти, шукати помешкання та керувати
        бронюваннями
      </p>

      <svg
        className={styles.successIcon}
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="31" stroke="var(--color-success)" strokeWidth="2" />
        <path
          d="M20 33l8 8 16-17"
          stroke="var(--color-success)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <Link to="/login" className={styles.submit}>
        Увійти до акаунта
      </Link>
      <Link to="/" className={styles.mutedLink}>
        На головну
      </Link>
    </div>
  );
}