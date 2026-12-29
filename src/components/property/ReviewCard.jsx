import { format, parseISO } from 'date-fns';
import styles from './ReviewCard.module.css';

export default function ReviewCard({ review }) {
  const name = review.authorName?.trim() || 'Гість MERYDIAN';

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <span className={styles.avatar} aria-hidden="true">
          {name.charAt(0)}
        </span>
        <div>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.meta}>
            ★ {review.rating} · {format(parseISO(review.createdAt), 'dd.MM.yyyy')}
          </p>
        </div>
      </div>
      <p className={styles.text}>{review.text}</p>
    </article>
  );
}