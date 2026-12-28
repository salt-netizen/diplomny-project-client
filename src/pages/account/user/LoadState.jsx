import styles from './cabinet.module.css';

export default function LoadState({ loading, error, onRetry }) {
  if (loading) return <p className={styles.empty}>Завантаження...</p>;
  if (!error) return null;

  return (
    <div className={styles.error} role="alert">
      {error}
      <div className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={onRetry}>
          Спробувати ще раз
        </button>
      </div>
    </div>
  );
}
