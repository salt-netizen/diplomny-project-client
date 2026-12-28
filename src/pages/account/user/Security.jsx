import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Panel from '../../../components/cabinet/Panel.jsx';
import Modal from '../../../components/cabinet/Modal.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { changePassword, deleteMe } from '../../../api/cabinet.js';
import { getServerError } from '../../../api/errors.js';
import styles from './cabinet.module.css';

const CONFIRM_WORD = 'ВИДАЛИТИ';

function PasswordForm() {
  const { logout } = useAuth();
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { currentPassword: '', newPassword: '', repeat: '' } });

  const submit = async ({ currentPassword, newPassword }) => {
    setError('');
    try {
      await changePassword({ currentPassword, newPassword });
      reset();
      setDone(true);
    } catch (err) {
      setError(getServerError(err, 'Не вдалося змінити пароль'));
    }
  };

  if (done) {
    return (
      <>
        <p className={styles.success}>
          Пароль змінено. Інші сесії завершуються, увійдіть із новим паролем.
        </p>
        <button type="button" className={styles.button} onClick={logout}>
          Увійти знову
        </button>
      </>
    );
  }

  const field = (name, label, rules, autoComplete) => (
    <label className={styles.field}>
      {label}
      <input
        type="password"
        className={styles.input}
        autoComplete={autoComplete}
        {...register(name, rules)}
      />
      {errors[name] && <span className={styles.fieldError}>{errors[name].message}</span>}
    </label>
  );

  return (
    <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      {error && <p className={styles.error}>{error}</p>}
      {field(
        'currentPassword',
        'Поточний пароль',
        { required: 'Вкажіть поточний пароль' },
        'current-password',
      )}
      {field(
        'newPassword',
        'Новий пароль',
        {
          required: 'Вкажіть новий пароль',
          minLength: { value: 8, message: 'Щонайменше 8 символів' },
        },
        'new-password',
      )}
      {field(
        'repeat',
        'Повторіть новий пароль',
        { validate: (value, form) => value === form.newPassword || 'Паролі не збігаються' },
        'new-password',
      )}
      <button type="submit" className={styles.button} disabled={isSubmitting}>
        {isSubmitting ? 'Збереження...' : 'Змінити пароль'}
      </button>
    </form>
  );
}

function DeleteAccount() {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const close = () => {
    setOpen(false);
    setWord('');
    setError('');
  };

  const remove = async () => {
    setBusy(true);
    setError('');
    try {
      await deleteMe();
      logout();
      // Повне перезавантаження, щоб ProtectedRoute не перехопив перехід на /login
      window.location.replace('/');
    } catch (err) {
      setError(getServerError(err, 'Не вдалося видалити акаунт'));
      setBusy(false);
    }
  };

  return (
    <>
      <p>Особисті дані буде знеособлено. Відновити акаунт неможливо.</p>
      <button type="button" className={styles.danger} onClick={() => setOpen(true)}>
        Видалити акаунт
      </button>
      {open && (
        <Modal title="Видалити акаунт назавжди?" onClose={close}>
          {error && <p className={styles.error}>{error}</p>}
          <label className={styles.field}>
            Щоб підтвердити, введіть {CONFIRM_WORD}
            <input
              className={styles.input}
              value={word}
              onChange={(event) => setWord(event.target.value)}
            />
          </label>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.danger}
              disabled={busy || word.trim() !== CONFIRM_WORD}
              onClick={remove}
            >
              {busy ? 'Видалення...' : 'Видалити назавжди'}
            </button>
            <button type="button" className={styles.secondary} onClick={close}>
              Скасувати
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function Security() {
  return (
    <>
      <Panel title="Зміна пароля">
        <PasswordForm />
      </Panel>
      <Panel title="Видалення акаунта">
        <DeleteAccount />
      </Panel>
    </>
  );
}
