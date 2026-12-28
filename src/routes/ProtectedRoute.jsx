import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getRoleHome } from './roleHome.js';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, isAuth, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="container">Завантаження...</p>;

  if (!isAuth) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const role = user?.role?.toLowerCase();
  // Власник житла може мати role = Client з прапорцем isOwner
  const isAllowed =
    allowedRoles?.includes(role) || (user?.isOwner && allowedRoles?.includes('owner'));

  if (allowedRoles && !isAllowed) {
    return <Navigate to={getRoleHome(user)} replace />;
  }

  return <Outlet />;
}