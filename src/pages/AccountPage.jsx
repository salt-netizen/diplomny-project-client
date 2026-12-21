import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import GuestCabinet from './account/GuestCabinet.jsx';
import UserCabinet from './account/UserCabinet.jsx';

const roleRoutes = {
  owner: '/owner',
  touristcompanymanager: '/manager',
  admin: '/admin',
};

export default function AccountPage() {
  const { user, isAuth, loading } = useAuth();

  if (loading) return <p className="container">Завантаження...</p>;
  if (!isAuth) return <GuestCabinet />;

  const roleRoute = roleRoutes[user?.role?.toLowerCase()];
  if (roleRoute) return <Navigate to={roleRoute} replace />;

  return <UserCabinet />;
}