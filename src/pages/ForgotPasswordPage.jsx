import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getServerError } from '../api/errors.js';
import styles from '../components/auth/AuthForm.module.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setFieldError('Введіть електронну пошту');
      return;
    }

    if (!EMAIL_RE.test(trimmed)) {
      setFieldError('Введіть коректну електронну пошту');
      return;
    }

    setFieldError('');
    setServerError('');
    setSending(true);

    try {
      await forgotPassword(trimmed);
      navigate('/reset-password', { state: { email: trimmed } });
    } catch (err) {
      setServerError(getServerError(err, 'Не вдалося надіслати код'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Відновлення пароля</h1>
      <p className={styles.subtitle}>
        Вкажіть електронну пошту, прив’язану до акаунта.
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor="forgot-email" className={styles.label}>
            Електронна пошта
          </label>
          <input
            id="forgot-email"
            type="email"
            className={fieldError ? styles.inputError : styles.input}
            placeholder="Введіть email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldError) setFieldError('');
            }}
            autoComplete="email"
          />
          {fieldError && <p className={styles.error}>{fieldError}</p>}
        </div>

        {serverError && <p className={styles.serverError}>{serverError}</p>}

        <button type="submit" className={styles.submit} disabled={sending}>
          {sending ? 'Зачекайте...' : 'Надіслати код'}
        </button>
      </form>

      <Link to="/login" className={styles.mutedLink}>
        Повернутися до входу
      </Link>
    </div>
  );
}