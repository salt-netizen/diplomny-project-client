import { useAuth } from '../context/AuthContext.jsx';
import GuestCabinet from './account/GuestCabinet.jsx';
import UserCabinet from './account/UserCabinet.jsx';

export default function AccountPage() {
  const { isAuth, loading } = useAuth();

  if (loading) return <p className="container">Завантаження...</p>;

  return isAuth ? <UserCabinet /> : <GuestCabinet />;
}