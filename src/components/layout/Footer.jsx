import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import styles from './Footer.module.css';

const links = [
  { to: '/about', label: 'Про нас' },
  { to: '/help', label: 'Допомога' },
  { to: '/contacts', label: 'Контакти' },
  { to: '/terms', label: 'Умови користування' },
  { to: '/privacy', label: 'Політика конфіденційності' },
];

export default function Footer({ compact = false }) {
  return (
    <footer className={compact ? `${styles.footer} ${styles.compact}` : styles.footer}>
      <nav className={styles.links}>
        {links.map((link) => (
          <Link key={link.to} to={link.to}>
            {link.label}
          </Link>
        ))}
      </nav>
      <Logo small={compact} />
    </footer>
  );
}