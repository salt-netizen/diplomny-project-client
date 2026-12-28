import { useState } from 'react';
import Panel from '../../../components/cabinet/Panel.jsx';
import { deleteNotification, getNotifications } from '../../../api/cabinet.js';
import { getServerError } from '../../../api/errors.js';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

export default function Notifications() {
  const { data, loading, error, reload } = useLoad(
    getNotifications,
    'Не вдалося завантажити сповіщення',
  );
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const remove = async (id) => {
    setBusyId(id);
    setActionError('');
    try {
      await deleteNotification(id);
      reload();
    } catch (err) {
      setActionError(getServerError(err, 'Не вдалося видалити сповіщення'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Panel title="Сповіщення">
      {actionError && <p className={styles.error}>{actionError}</p>}
      <LoadState loading={loading} error={error} onRetry={reload} />
      {!loading && data?.length === 0 && <p className={styles.empty}>Нових сповіщень немає</p>}
      {!loading && (
        <ul className={styles.list}>
          {data?.map((item) => (
            <li key={item.id} className={`${styles.card} ${styles.cardHead}`}>
              <p className={styles.text}>{item.text}</p>
              <button
                type="button"
                className={styles.secondary}
                disabled={busyId === item.id}
                onClick={() => remove(item.id)}
              >
                Видалити
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
