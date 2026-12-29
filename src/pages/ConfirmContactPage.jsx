import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import CodeInput from '../components/auth/CodeInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getServerError } from '../api/errors.js';
import styles from '../components/auth/AuthForm.module.css';

const RESEND_SECONDS = 30;

export default function ConfirmContactPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { confirmContact, resendCode } = useAuth();

  const contact = location.state?.contact;
  const resendNow = Boolean(location.state?.resendNow);

  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(
    resendNow ? 0 : RESEND_SECONDS,
  );
  const [codeSent, setCodeSent] = useState(!resendNow);
  const [error, setError] = useState(location.state?.notice || '');
  const [invalid, setInvalid] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (seconds === 0) return;

    const timer = setTimeout(
      () => setSeconds((value) => value - 1),
      1000,
    );

    return () => clearTimeout(timer);
  }, [seconds]);

  if (!contact) {
    return <Navigate to="/register" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setInvalid(true);
      setError('Введіть усі 6 цифр коду');
      return;
    }

    setInvalid(false);
    setError('');
    setSending(true);

    try {
      await confirmContact(contact, code);

      navigate('/register/success', {
        replace: true,
      });
    } catch (err) {
      setInvalid(true);
      setError(getServerError(err, 'Невірний код'));
    } finally {
      setSending(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setCode('');
    setInvalid(false);

    try {
      await resendCode(contact);
      setCodeSent(true);
      setSeconds(RESEND_SECONDS);
    } catch (err) {
      setError(getServerError(err, 'Не вдалося надіслати код'));
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Підтвердження пошти</h1>

      <p className={styles.subtitle}>
        {codeSent
          ? `Ми надіслали 6-значний код на ${contact}`
          : `Натисніть «Надіслати код повторно», щоб отримати код на ${contact}`}
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <CodeInput
          value={code}
          onChange={(value) => {
            setCode(value);
            setInvalid(false);
            setError('');
          }}
          hasError={invalid}
        />

        <p className={styles.hint}>
          Введіть код із 6 цифр. Код дійсний протягом 10 хвилин
        </p>

        <button
          type="button"
          className={styles.resend}
          onClick={handleResend}
          disabled={seconds > 0}
        >
          {seconds > 0
            ? `Надіслати код повторно через 00:${String(seconds).padStart(2, '0')}`
            : 'Надіслати код повторно'}
        </button>

        {error && (
          <p className={styles.serverError} role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className={styles.submit}
          disabled={sending}
        >
          {sending ? 'Зачекайте...' : 'Підтвердити'}
        </button>
      </form>

      <Link to="/register" className={styles.mutedLink}>
        Змінити email
      </Link>
    </div>
  );
}