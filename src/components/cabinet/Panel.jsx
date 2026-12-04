import styles from './Panel.module.css';

export default function Panel({ title, className = '', children }) {
  return (
    <section className={`${styles.panel} ${className}`}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {children}
    </section>
  );
}