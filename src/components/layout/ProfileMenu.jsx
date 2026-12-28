import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Avatar from '../cabinet/Avatar.jsx';
import { getProfileLinks } from './profileLinks.js';
import styles from './ProfileMenu.module.css';

export default function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const { pathname } = useLocation();
  const [openedAt, setOpenedAt] = useState(pathname);

  // Закриваємо меню після переходу на іншу сторінку
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return undefined;

    const handlePointer = (event) => {
      if (!rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current.focus();
    };

    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.trigger}
        aria-label="Меню профілю"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Avatar user={user} size={36} />
      </button>

      {open && (
        <div className={styles.dropdown}>
          <p className={styles.name}>
            {[user.firstName, user.lastName].filter(Boolean).join(' ') || user.email}
          </p>
          <p className={styles.email}>{user.email}</p>
          {getProfileLinks(user).map((item) => (
            <Link key={item.to} to={item.to} className={styles.item} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <button type="button" className={styles.logout} onClick={onLogout}>
            Вийти з акаунта
          </button>
        </div>
      )}
    </div>
  );
}
