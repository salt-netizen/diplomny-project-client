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
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getRoleHome(user)} replace />;
  }

  return <Outlet />;
}