import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import styles from './Layout.module.css';

const compactFooterSections = ['/account', '/owner', '/manager', '/admin', '/stays', '/search'];

export default function Layout() {
  const { pathname } = useLocation();
  const compactFooter = compactFooterSections.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer compact={compactFooter} />
    </div>
  );
}