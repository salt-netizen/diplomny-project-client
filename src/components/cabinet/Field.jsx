import { useId, useState } from 'react';
import './tokens.css';
import styles from './Field.module.css';

/* Поле форми. Пропси register() з react-hook-form передаються в input як є. */
export default function Field({ label, error, hint, type = 'text', id, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  const noteId = `${inputId}-note`;
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>

      <div className={styles.control}>
        <input
          id={inputId}
          type={isPassword && visible ? 'text' : type}
          className={isPassword ? `${styles.input} ${styles.withToggle}` : styles.input}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? noteId : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            aria-label={visible ? 'Приховати пароль' : 'Показати пароль'}
            aria-pressed={visible}
            onClick={() => setVisible((value) => !value)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M4 20L20 4" />}
            </svg>
          </button>
        )}
      </div>

      {(error || hint) && (
        <p id={noteId} className={error ? styles.error : styles.hint}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
