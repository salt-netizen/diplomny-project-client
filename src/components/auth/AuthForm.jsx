import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './AuthForm.module.css';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+380\d{9}$/;
const passwordPattern = /^(?=.*[a-zа-яіїєґ])(?=.*[A-ZА-ЯІЇЄҐ])(?=.*\d).{8,}$/;

function getServerError(error, fallback) {
  if (!error.response || error.response.status >= 500) {
    return 'Сервер недоступний, спробуйте пізніше';
  }
  return error.response.data?.message || fallback;
}

export default function AuthForm({ mode }) {
  const isLogin = mode === 'login';
  const { login, register: registerUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [registered, setRegistered] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onTouched',
    defaultValues: { accountType: 'client' },
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      if (isLogin) {
        await login(data.email, data.password, data.rememberMe);
        navigate(location.state?.from?.pathname || '/', { replace: true });
      } else {
        await registerUser({
          accountType: data.accountType,
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
          password: data.password,
        });
        setRegistered(true);
      }
    } catch (error) {
      setServerError(
        getServerError(error, isLogin ? 'Невірний email або пароль' : 'Не вдалося зареєструватися'),
      );
    }
  };

  if (registered) {
    return (
      <div className={styles.card}>
        <h1 className={styles.title}>Перевірте пошту</h1>
        <p className={styles.text}>
          Ми надіслали лист для підтвердження email. Після підтвердження ви зможете увійти
        </p>
        <Link to="/login" className={styles.submit}>
          Увійти
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <div className={styles.tabs}>
        <Link to="/login" className={isLogin ? styles.tabActive : styles.tab}>
          Вхід
        </Link>
        <Link to="/register" className={isLogin ? styles.tab : styles.tabActive}>
          Реєстрація
        </Link>
      </div>

      <h1 className={styles.title}>{isLogin ? 'Вхід в акаунт' : 'Створення акаунта'}</h1>

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {!isLogin && (
          <>
            <div className={styles.accountType}>
              <label className={styles.radio}>
                <input type="radio" value="client" {...register('accountType')} />Я мандрівник
              </label>
              <label className={styles.radio}>
                <input type="radio" value="owner" {...register('accountType')} />Я здаю житло
              </label>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="firstName">Ім'я</label>
                <input
                  id="firstName"
                  className={errors.firstName ? styles.inputError : styles.input}
                  {...register('firstName', {
                    required: "Вкажіть ім'я",
                    minLength: { value: 2, message: 'Мінімум 2 символи' },
                  })}
                />
                {errors.firstName && <p className={styles.error}>{errors.firstName.message}</p>}
              </div>

              <div className={styles.field}>
                <label htmlFor="lastName">Прізвище</label>
                <input
                  id="lastName"
                  className={errors.lastName ? styles.inputError : styles.input}
                  {...register('lastName', {
                    required: 'Вкажіть прізвище',
                    minLength: { value: 2, message: 'Мінімум 2 символи' },
                  })}
                />
                {errors.lastName && <p className={styles.error}>{errors.lastName.message}</p>}
              </div>
            </div>
          </>
        )}

        <div className={styles.field}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={errors.email ? styles.inputError : styles.input}
            {...register('email', {
              required: 'Вкажіть email',
              pattern: { value: emailPattern, message: 'Невірний формат email' },
            })}
          />
          {errors.email && <p className={styles.error}>{errors.email.message}</p>}
        </div>

        {!isLogin && (
          <div className={styles.field}>
            <label htmlFor="phone">Телефон</label>
            <input
              id="phone"
              type="tel"
              placeholder="+380XXXXXXXXX"
              className={errors.phone ? styles.inputError : styles.input}
              {...register('phone', {
                required: 'Вкажіть телефон',
                pattern: { value: phonePattern, message: 'Формат: +380 і 9 цифр' },
              })}
            />
            {errors.phone && <p className={styles.error}>{errors.phone.message}</p>}
          </div>
        )}

        <div className={styles.field}>
          <label htmlFor="password">Пароль</label>
          <div className={styles.passwordWrap}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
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
            <button
              type="button"
              className={styles.showButton}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? 'Сховати' : 'Показати'}
            </button>
          </div>
          {errors.password && <p className={styles.error}>{errors.password.message}</p>}
        </div>

        {!isLogin && (
          <div className={styles.field}>
            <label htmlFor="confirmPassword">Повторіть пароль</label>
            <input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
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
            <Link to="/forgot-password">Забули пароль?</Link>
          </div>
        ) : (
          <div className={styles.field}>
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                {...register('terms', { required: 'Потрібна згода з умовами' })}
              />
              Я погоджуюсь з <Link to="/terms">умовами використання</Link>
            </label>
            {errors.terms && <p className={styles.error}>{errors.terms.message}</p>}
          </div>
        )}

        {serverError && <p className={styles.serverError}>{serverError}</p>}

        <button type="submit" className={styles.submit} disabled={isSubmitting}>
          {isSubmitting ? 'Зачекайте...' : isLogin ? 'Увійти' : 'Зареєструватися'}
        </button>
      </form>
    </div>
  );
}