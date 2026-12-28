import { useState } from 'react';
import styles from './Avatar.module.css';

function getInitials(user) {
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`;
  return (initials || user?.email?.[0] || '').toUpperCase();
}

export default function Avatar({ user, size = 52 }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const url = user?.avatarUrl;

  return (
    <span className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {url && url !== failedUrl ? (
        <img src={url} alt="" onError={() => setFailedUrl(url)} />
      ) : (
        getInitials(user)
      )}
    </span>
  );
}
