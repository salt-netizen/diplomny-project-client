import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <section className={`container ${styles.content}`}>
      <h1 className={styles.code}>404</h1>
      <p className={styles.text}>Упс... На жаль, сталася помилка</p>
      <Link to="/" className={styles.button}>
        Повернутися на головну
      </Link>
    </section>
  );
}