import Panel from '../../../components/cabinet/Panel.jsx';
import { getMyPayments } from '../../../api/cabinet.js';
import { formatDate, formatPrice } from '../../../api/tourBookings.js';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

const statuses = {
  Pending: ['Очікує', styles.badge],
  Succeeded: ['Успішний', styles.badgeSuccess],
  Failed: ['Невдалий', styles.badgeDanger],
  Refunded: ['Повернено', styles.badge],
};

export default function Payments() {
  const { data, loading, error, reload } = useLoad(getMyPayments, 'Не вдалося завантажити платежі');

  return (
    <>
      <Panel title="Способи оплати">
        <p className={styles.info}>
          Збереження карток поки недоступне. Дані картки на сайті не зберігаються.
        </p>
      </Panel>

      <Panel title="Історія платежів">
        <LoadState loading={loading} error={error} onRetry={reload} />
        {!loading && data?.length === 0 && <p className={styles.empty}>Платежів ще не було</p>}
        {!loading && (
          <ul className={styles.list}>
            {data?.map((payment) => {
              const [label, className] = statuses[payment.status] || [payment.status, styles.badge];
              return (
                <li key={payment.id} className={styles.card}>
                  <div className={styles.cardHead}>
                    <h3 className={styles.cardTitle}>Бронювання № {payment.bookingNumber}</h3>
                    <span className={className}>{label}</span>
                  </div>
                  <p className={styles.text}>
                    <strong>{formatPrice(payment.amount)}</strong> · {formatDate(payment.createdAt)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </>
  );
}
