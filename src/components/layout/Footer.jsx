import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const links = [
  { to: '/about', label: 'Про компанію' },
  { to: '/help', label: 'Допомога' },
  { to: '/contacts', label: 'Контакти' },
  { to: '/terms', label: 'Умови користування' },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Link to="/" className={styles.logo}>
        MERYDIAN
      </Link>

      <nav className={styles.links}>
        {links.map((link) => (
          <Link key={link.to} to={link.to}>
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}