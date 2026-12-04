import { Link } from 'react-router-dom';
import styles from './InfoRow.module.css';

export default function InfoRow({ title, text, action, to }) {
  return (
    <div className={styles.row}>
      <p className={styles.title}>{title}</p>
      {text && <p className={styles.text}>{text}</p>}
      {action &&
        (to ? (
          <Link to={to} className={styles.action}>
            {action}
          </Link>
        ) : (
          <span className={styles.action}>{action}</span>
        ))}
    </div>
  );
}