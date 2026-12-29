import { useEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import styles from './Layout.module.css';

const compactFooterSections = ['/account', '/owner', '/manager', '/admin', '/stays', '/search'];

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const compactFooter = compactFooterSections.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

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