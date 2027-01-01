import { useState } from 'react';
import './tokens.css';
import styles from './Avatar.module.css';

export default function Avatar({ user, size = 52 }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const url = user?.avatarUrl;

  return (
    <span className={styles.avatar} style={{ width: size, height: size }}>
      {url && url !== failedUrl ? (
        <img src={url} alt="" onError={() => setFailedUrl(url)} />
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="7" r="4" />
          <path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2" />
        </svg>
      )}
    </span>
  );
}
