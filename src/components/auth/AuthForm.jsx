import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getServerError } from '../../api/errors.js';
import styles from './AuthForm.module.css';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+380\d{9}$/;
const passwordPattern = /^(?=.*[a-zа-яіїєґ])(?=.*[A-ZА-ЯІЇЄҐ])(?=.*\d).{8,}$/;

function normalizeContact(value) {
  const text = value.trim();
  if (emailPattern.test(text)) return text.toLowerCase();
  return text.replace(/[\s()-]/g, '');
}

function validateContact(value) {
  const contact = normalizeContact(value);
  return (
    emailPattern.test(contact) ||
    phonePattern.test(contact) ||
    'Введіть номер у форматі +380 або email'
  );
}

export default function AuthForm({ mode }) {
  const isLogin = mode === 'login';
  const { login, register: registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ mode: 'onTouched' });

  const onSubmit = async (data) => {
    setServerError('');
    const contact = normalizeContact(data.contact);
    try {
      if (isLogin) {
        await login(contact, data.password, data.rememberMe);
        navigate(location.state?.from?.pathname || '/', { replace: true });
      } else {
        await registerUser(contact, data.password);
        navigate('/register/confirm', { state: { contact } });
      }
    } catch (error) {
      setServerError(
        getServerError(
          error,
          isLogin ? 'Невірний номер, email або пароль' : 'Не вдалося зареєструватися',
        ),
      );
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>{isLogin ? 'Вхід до акаунта' : 'Створіть акаунт'}</h1>
      <p className={styles.subtitle}>
        {isLogin
          ? 'Увійдіть, щоб переглядати бронювання та збережені помешкання'
          : 'Зареєструйтеся, щоб бронювати житло та зберігати обране'}
      </p>

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.field}>
          <label htmlFor="contact" className={styles.label}>
            Номер телефону або електронна пошта
          </label>
          <input
            id="contact"
            autoComplete="username"
            placeholder={
              isLogin ? '+380 XX XXX XX XX або name@email.com' : 'Введіть номер телефону або email'
            }
            className={errors.contact ? styles.inputError : styles.input}
            {...register('contact', {
              required: 'Вкажіть номер телефону або email',
              validate: validateContact,
            })}
          />
          {errors.contact && <p className={styles.error}>{errors.contact.message}</p>}
        </div>

        <div className={styles.field}>
          <label htmlFor="password" className={styles.label}>
            Пароль
          </label>
          <input
            id="password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            placeholder={isLogin ? 'Введіть пароль' : 'Створіть пароль'}
            className={errors.password ? styles.inputError : styles.input}
            {...register('password', {
              required: 'Вкажіть пароль',
              pattern: isLogin
                ? undefined
                : {
                    value: passwordPattern,
                    message: 'Мінімум 8 символів, велика і мала літера та цифра',
                  },
            })}
          />
          {errors.password && <p className={styles.error}>{errors.password.message}</p>}
        </div>

        {!isLogin && (
          <div className={styles.field}>
            <label htmlFor="confirmPassword" className={styles.label}>
              Підтвердження пароля
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Повторіть пароль"
              className={errors.confirmPassword ? styles.inputError : styles.input}
              {...register('confirmPassword', {
                required: 'Повторіть пароль',
                validate: (value) => value === watch('password') || 'Паролі не збігаються',
              })}
            />
            {errors.confirmPassword && (
              <p className={styles.error}>{errors.confirmPassword.message}</p>
            )}
          </div>
        )}

        {isLogin ? (
          <div className={styles.between}>
            <label className={styles.checkbox}>
              <input type="checkbox" {...register('rememberMe')} />
              Запам'ятати мене
            </label>
            <Link to="/forgot-password" className={styles.link}>
              Забули пароль?
            </Link>
          </div>
        ) : (
          <div className={styles.field}>
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                {...register('terms', { required: 'Потрібна згода з умовами' })}
              />
              <span>
                Погоджуюся з <Link to="/terms">Умовами користування</Link> та{' '}
                <Link to="/privacy">Політикою конфіденційності</Link>
              </span>
            </label>
            {errors.terms && <p className={styles.error}>{errors.terms.message}</p>}
          </div>
        )}

        {serverError && <p className={styles.serverError}>{serverError}</p>}

        <button type="submit" className={styles.submit} disabled={isSubmitting}>
          {isSubmitting ? 'Зачекайте...' : isLogin ? 'Увійти' : 'Продовжити'}
        </button>
      </form>

      <p className={styles.switch}>
        {isLogin ? 'Ще не маєте акаунта?' : 'Вже маєте акаунт?'}{' '}
        <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Зареєструватися' : 'Увійти'}</Link>
      </p>
    </div>
  );
}