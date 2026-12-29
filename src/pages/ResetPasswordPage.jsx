import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import CodeInput from '../components/auth/CodeInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getServerError } from '../api/errors.js';
import styles from '../components/auth/AuthForm.module.css';

const RESEND_SECONDS = 30;

export default function ResetPasswordPage() {
  const location = useLocation();

  const { resetPassword, forgotPassword } = useAuth();

  const email = location.state?.email;

  const [step, setStep] = useState('code');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [codeError, setCodeError] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (step !== 'code' || seconds === 0) return;

    const timer = setTimeout(
      () => setSeconds((value) => value - 1),
      1000,
    );

    return () => clearTimeout(timer);
  }, [step, seconds]);

  if (!email) {
    return <Navigate to="/forgot-password" replace />;
  }

  const handleCodeSubmit = (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setCodeError('Введіть усі 6 цифр коду');
      return;
    }

    setCodeError('');
    setServerError('');
    setStep('password');
  };

  const handleResend = async () => {
    setCodeError('');
    setServerError('');
    setCode('');

    try {
      await forgotPassword(email);
      setSeconds(RESEND_SECONDS);
    } catch (err) {
      setServerError(
        getServerError(err, 'Не вдалося надіслати код'),
      );
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (password.length < 8 || !/\d/.test(password)) {
      nextErrors.password =
        'Пароль має містити щонайменше 8 символів та одну цифру';
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Паролі не співпадають';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setServerError('');
    setSending(true);

    try {
      await resetPassword(email, code, password);
      setStep('success');
    } catch (err) {
      setServerError(
        getServerError(err, 'Не вдалося змінити пароль'),
      );
    } finally {
      setSending(false);
    }
  };

  if (step === 'success') {
    return (
      <div className={styles.card}>
        <h1 className={styles.title} style={{ textAlign: 'center' }}>
          Пароль успішно змінено
        </h1>

        <p className={styles.successText}>
          Тепер ви можете увійти до акаунта з новим паролем
        </p>

        <svg
          className={styles.successIcon}
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="32"
            cy="32"
            r="31"
            stroke="var(--color-success)"
            strokeWidth="2"
          />

          <path
            d="M20 33l8 8 16-17"
            stroke="var(--color-success)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <Link to="/login" className={styles.submit}>
          Перейти до входу
        </Link>

        <Link to="/" className={styles.mutedLink}>
          Повернутися до головної
        </Link>
      </div>
    );
  }

  if (step === 'password') {
    return (
      <div className={styles.card}>
        <h1 className={styles.title}>Створіть новий пароль</h1>

        <p className={styles.subtitle}>
          Придумайте новий пароль для свого акаунта MERYDIAN
        </p>

        <form
          className={styles.form}
          onSubmit={handlePasswordSubmit}
          noValidate
        >
          <div className={styles.field}>
            <label htmlFor="reset-password" className={styles.label}>
              Новий пароль
            </label>

            <input
              id="reset-password"
              type="password"
              className={errors.password ? styles.inputError : styles.input}
              placeholder="Введіть новий пароль"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);

                if (errors.password) {
                  setErrors((prev) => ({
                    ...prev,
                    password: '',
                  }));
                }
              }}
              autoComplete="new-password"
            />

            {errors.password && (
              <p className={styles.error}>{errors.password}</p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="reset-confirm" className={styles.label}>
              Підтвердження нового пароля
            </label>

            <input
              id="reset-confirm"
              type="password"
              className={
                errors.confirmPassword ? styles.inputError : styles.input
              }
              placeholder="Повторіть новий пароль"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);

                if (errors.confirmPassword) {
                  setErrors((prev) => ({
                    ...prev,
                    confirmPassword: '',
                  }));
                }
              }}
              autoComplete="new-password"
            />

            {errors.confirmPassword && (
              <p className={styles.error}>
                {errors.confirmPassword}
              </p>
            )}

            <p className={styles.hint} style={{ textAlign: 'left' }}>
              Щонайменше 8 символів та одна цифра
            </p>
          </div>

          {serverError && (
            <p className={styles.serverError}>{serverError}</p>
          )}

          <button
            type="submit"
            className={styles.submit}
            disabled={sending}
          >
            {sending ? 'Зачекайте...' : 'Зберегти новий пароль'}
          </button>

          <button
            type="button"
            className={styles.resend}
            onClick={() => {
              setServerError('');
              setStep('code');
            }}
          >
            Повернутися до введення коду
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Підтвердження особи</h1>

      <p className={styles.subtitle}>
        Ми надіслали код відновлення на {email}
      </p>

      <form className={styles.form} onSubmit={handleCodeSubmit} noValidate>
        <CodeInput
          value={code}
          onChange={(value) => {
            setCode(value);
            if (codeError) setCodeError('');
          }}
          hasError={Boolean(codeError || serverError)}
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

        {codeError && (
          <p className={styles.serverError}>{codeError}</p>
        )}

        {serverError && (
          <p className={styles.serverError}>{serverError}</p>
        )}

        <button type="submit" className={styles.submit}>
          Підтвердити код
        </button>
      </form>

      <Link to="/forgot-password" className={styles.mutedLink}>
        Змінити email
      </Link>
    </div>
  );
}