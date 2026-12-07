import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getServerError } from '../api/errors.js';
import styles from '../components/auth/AuthForm.module.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{10,}$/;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { forgotPassword } = useAuth();

  const [contact, setContact] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = contact.trim();

    if (!trimmed) {
      setFieldError('Введіть номер телефону або електронну пошту');
      return;
    }

    if (!EMAIL_RE.test(trimmed) && !PHONE_RE.test(trimmed)) {
      setFieldError('Введіть коректний номер телефону або email');
      return;
    }

    setFieldError('');
    setServerError('');
    setSending(true);

    try {
      await forgotPassword(trimmed);
      navigate('/reset-password', { state: { contact: trimmed } });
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
        Вкажіть номер телефону або електронну пошту, прив’язані до акаунта.
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor="forgot-contact" className={styles.label}>
            Номер телефону або електронна пошта
          </label>
          <input
            id="forgot-contact"
            type="text"
            className={fieldError ? styles.inputError : styles.input}
            placeholder="Введіть номер або email"
            value={contact}
            onChange={(event) => {
              setContact(event.target.value);
              if (fieldError) setFieldError('');
            }}
            autoComplete="username"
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