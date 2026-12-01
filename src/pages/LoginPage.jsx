import AuthForm from '../components/auth/AuthForm.jsx';

export default function LoginPage() {
  return (
    <section className="container">
      <AuthForm mode="login" />
    </section>
  );
}