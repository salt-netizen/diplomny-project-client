import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Panel from '../../../components/cabinet/Panel.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { getMe, updateMe } from '../../../api/cabinet.js';
import { getServerError } from '../../../api/errors.js';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

// Правила повторюють UpdateUserRequest на сервері
const nameRules = {
  validate: (value) => {
    const length = value.trim().length;
    return (length >= 2 && length <= 100) || 'Від 2 до 100 символів';
  },
};
const phoneRules = {
  maxLength: { value: 30, message: 'Не більше 30 символів' },
  validate: (value) =>
    !value.trim() || /^\+?[\d\s\-().]*\d[\d\s\-().]*$/.test(value.trim()) || 'Некоректний номер',
};

function ProfileForm({ initial, email }) {
  const { updateUser } = useAuth();
  const [status, setStatus] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      firstName: initial.firstName || '',
      lastName: initial.lastName || '',
      phone: initial.phone || '',
    },
  });

  const submit = async (values) => {
    setStatus(null);
    try {
      const saved = await updateMe({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        phone: values.phone.trim() || null,
      });
      updateUser({
        firstName: saved.firstName,
        lastName: saved.lastName,
        avatarUrl: saved.avatarUrl,
      });
      setStatus({ ok: true, text: 'Зміни збережено' });
    } catch (err) {
      const fallback =
        err.response?.status === 401
          ? 'Сервер відхилив запит. Спробуйте увійти знову'
          : 'Не вдалося зберегти зміни';
      setStatus({ ok: false, text: getServerError(err, fallback) });
    }
  };

  const field = (name, label, rules, props) => (
    <label className={styles.field}>
      {label}
      <input className={styles.input} {...register(name, rules)} {...props} />
      {errors[name] && <span className={styles.fieldError}>{errors[name].message}</span>}
    </label>
  );

  return (
    <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      {status && (
        <p className={status.ok ? styles.success : styles.error} role="status">
          {status.text}
        </p>
      )}
      {field('firstName', "Ім'я", nameRules, { autoComplete: 'given-name' })}
      {field('lastName', 'Прізвище', nameRules, { autoComplete: 'family-name' })}
      {field('phone', 'Телефон', phoneRules, { type: 'tel', autoComplete: 'tel' })}
      {initial.phone === undefined && (
        <p className={styles.info}>
          Збережений номер зараз не відображається. Якщо залишити поле порожнім, його буде видалено.
        </p>
      )}
      <label className={styles.field}>
        Email
        <input className={styles.input} value={email} disabled />
      </label>
      <button type="submit" className={styles.button} disabled={isSubmitting}>
        {isSubmitting ? 'Збереження...' : 'Зберегти'}
      </button>
    </form>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useLoad(getMe, 'Не вдалося завантажити профіль');

  return (
    <Panel title="Особисті дані">
      <LoadState loading={loading} error={error} onRetry={reload} />
      {!loading && <ProfileForm initial={data || user} email={data?.email || user.email} />}
    </Panel>
  );
}
