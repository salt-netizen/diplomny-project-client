import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Button from './Button.jsx';
import Modal from './Modal.jsx';
import styles from './MobileTabs.module.css';

/* Нижнє меню кабінету на телефоні. Розділи, яких немає у вкладках, відкриває «Ще». */
export default function MobileTabs({ items, menu, onLogout }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const rest = menu.filter((item) => !items.some((tab) => tab.to === item.to));
  const restActive = rest.some((item) => item.to === pathname);

  return (
    <>
      <nav className={styles.bar} aria-label="Розділи кабінету">
        {items.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              isActive ? `${styles.tab} ${styles.active}` : styles.tab
            }
          >
            {item.label}
          </NavLink>
        ))}
        {rest.length > 0 && (
          <button
            type="button"
            className={restActive ? `${styles.tab} ${styles.active}` : styles.tab}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            Ще
          </button>
        )}
      </nav>

      {open && (
        <Modal title="Ще" onClose={() => setOpen(false)}>
          <ul className={styles.list}>
            {rest.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  className={
                    item.to === pathname ? `${styles.item} ${styles.itemActive}` : styles.item
                  }
                  aria-current={item.to === pathname ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {onLogout && (
            <Button variant="secondary" size="sm" className={styles.logout} onClick={onLogout}>
              Вийти з акаунта
            </Button>
          )}
        </Modal>
      )}
    </>
  );
}
