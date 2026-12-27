
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getServerError } from '../../api/errors.js';
import styles from './AuthForm.module.css';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordPattern = /^(?=.*[a-zа-яіїєґ])(?=.*[A-ZА-ЯІЇЄҐ])(?=.*\d).{8,}$/;

const roleOptions = [
  { value: 'guest', label: 'Шукаю житло' },
  { value: 'host', label: 'Здаю житло' },
  { value: 'both', label: 'І те, і те' },
];

const accountTypeMap = {
  guest: 'Guest',
  host: 'Owner',
  both: 'Both',
};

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
    resetField,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onTouched',
    defaultValues: { role: 'guest' },
  });

  const onSubmit = async (data) => {
    setServerError('');

    const email = data.email.trim().toLowerCase();

    try {
      if (isLogin) {
        await login(email, data.password);

        const from = location.state?.from;

        navigate(
          from ? from.pathname + from.search : '/account',
          { replace: true },
        );
      } else {
        const accountType = accountTypeMap[data.role];

        if (!accountType) {
          setServerError('Оберіть тип акаунта');
          return;
        }

        await registerUser({
          email,
          password: data.password,
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          accountType,
        });

        navigate('/register/confirm', {
          state: { contact: email },
          replace: true,
        });
      }
    } catch (error) {
      const status = error.response?.status;

      const message = getServerError(
        error,
        isLogin
          ? 'Невірний email або пароль'
          : 'Не вдалося зареєструватися',
      );

      if (!isLogin && status === 503) {
        navigate('/register/confirm', {
          state: {
            contact: email,
            notice: message,
            resendNow: true,
          },
          replace: true,
        });

        return;
      }

      const serverText = error.response?.data?.message || '';

      if (
        isLogin &&
        status === 403 &&
        serverText.startsWith('Спочатку підтвердіть')
      ) {
        navigate('/register/confirm', {
          state: { contact: email, resendNow: true },
        });

        return;
      }

      setServerError(message);

      if (isLogin) {
        resetField('password');
      }
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>
        {isLogin ? 'Вхід до акаунта' : 'Створіть акаунт'}
      </h1>

      <p className={styles.subtitle}>
        {isLogin
          ? 'Увійдіть, щоб переглядати бронювання та збережені помешкання'
          : 'Зареєструйтеся, щоб бронювати житло та зберігати обране'}
      </p>

      <form
        className={styles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {!isLogin && (
          <div
            className={styles.roles}
            role="radiogroup"
            aria-label="Тип акаунта"
          >
            {roleOptions.map((option) => (
              <label key={option.value} className={styles.role}>
                <input
                  type="radio"
                  value={option.value}
                  {...register('role')}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        )}

        {!isLogin && (
          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="firstName" className={styles.label}>
                Ім'я
              </label>

              <input
                id="firstName"
                autoComplete="given-name"
                placeholder="Введіть ім'я"
                className={errors.firstName ? styles.inputError : styles.input}
                {...register('firstName', {
                  required: "Вкажіть ім'я",
                  maxLength: {
                    value: 100,
                    message: 'Не більше 100 символів',
                  },
                })}
              />

              {errors.firstName && (
                <p className={styles.error}>
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="lastName" className={styles.label}>
                Прізвище
              </label>

              <input
                id="lastName"
                autoComplete="family-name"
                placeholder="Введіть прізвище"
                className={errors.lastName ? styles.inputError : styles.input}
                {...register('lastName', {
                  required: 'Вкажіть прізвище',
                  maxLength: {
                    value: 100,
                    message: 'Не більше 100 символів',
                  },
                })}
              />

              {errors.lastName && (
                <p className={styles.error}>
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>
        )}

        <div className={styles.field}>
          <label htmlFor="email" className={styles.label}>
            Електронна пошта
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@email.com"
            className={errors.email ? styles.inputError : styles.input}
            {...register('email', {
              required: 'Вкажіть email',
              pattern: {
                value: emailPattern,
                message: 'Введіть коректний email',
              },
            })}
          />

          {errors.email && (
            <p className={styles.error}>
              {errors.email.message}
            </p>
          )}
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

          {errors.password && (
            <p className={styles.error}>
              {errors.password.message}
            </p>
          )}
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
              className={
                errors.confirmPassword ? styles.inputError : styles.input
              }
              {...register('confirmPassword', {
                required: 'Повторіть пароль',
                validate: (value) =>
                  value === watch('password') || 'Паролі не збігаються',
              })}
            />

            {errors.confirmPassword && (
              <p className={styles.error}>
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        )}

        {isLogin ? (
          <div className={styles.between}>
            <label className={styles.checkbox}>
              <input type="checkbox" {...register('rememberMe')} />
              <span>Запам'ятати мене</span>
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
                {...register('terms', {
                  required: 'Потрібна згода з умовами',
                })}
              />

              <span>
                Погоджуюся з <Link to="/terms">Умовами користування</Link> та{' '}
                <Link to="/privacy">Політикою конфіденційності</Link>
              </span>
            </label>

            {errors.terms && (
              <p className={styles.error}>
                {errors.terms.message}
              </p>
            )}
          </div>
        )}

        {serverError && (
          <p className={styles.serverError} role="alert">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          className={styles.submit}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? 'Зачекайте...'
            : isLogin
              ? 'Увійти'
              : 'Продовжити'}
        </button>
      </form>

      <p className={styles.switch}>
        {isLogin ? 'Ще не маєте акаунта?' : 'Вже маєте акаунт?'}{' '}
        <Link to={isLogin ? '/register' : '/login'}>
          {isLogin ? 'Зареєструватися' : 'Увійти'}
        </Link>
      </p>
    </div>
  );
}
