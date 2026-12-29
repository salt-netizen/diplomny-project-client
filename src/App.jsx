import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import AuthLayout from './components/layout/AuthLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import StaysPage from './pages/StaysPage.jsx';
import PropertyPage from './pages/PropertyPage.jsx';
import PropertyReviewsPage from './pages/PropertyReviewsPage.jsx';
import TourPage from './pages/TourPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ConfirmContactPage from './pages/ConfirmContactPage.jsx';
import RegisterSuccessPage from './pages/RegisterSuccessPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import BookingPage from './pages/BookingPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import OwnerCabinet from './pages/account/OwnerCabinet.jsx';
import ManagerCabinet from './pages/account/ManagerCabinet.jsx';
import AdminCabinet from './pages/account/AdminCabinet.jsx';
import TermsPage from './pages/TermsPage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/register/confirm" element={<ConfirmContactPage />} />
        <Route path="/register/success" element={<RegisterSuccessPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/stays" element={<StaysPage />} />
        <Route path="/property/:id" element={<PropertyPage />} />
        <Route path="/property/:id/reviews" element={<PropertyReviewsPage />} />
        <Route path="/tour/:id" element={<TourPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/booking/:type/:id" element={<BookingPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/account/:section" element={<AccountPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['owner', 'admin']} />}>
          <Route path="/owner" element={<OwnerCabinet />} />
          <Route path="/owner/:section" element={<OwnerCabinet />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['touristcompanymanager', 'admin']} />}>
          <Route path="/manager" element={<ManagerCabinet />} />
          <Route path="/manager/:section" element={<ManagerCabinet />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminCabinet />} />
          <Route path="/admin/:section" element={<AdminCabinet />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}