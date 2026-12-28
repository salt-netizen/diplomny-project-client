import { Link } from 'react-router-dom';
import Panel from '../../../components/cabinet/Panel.jsx';
import StatCard from '../../../components/cabinet/StatCard.jsx';
import InfoRow from '../../../components/cabinet/InfoRow.jsx';
import { getFavorites, getNotifications } from '../../../api/cabinet.js';
import { BOOKING_STATUS_LABELS, formatDate, formatPrice } from '../../../api/tourBookings.js';
import { byDate, getCategory, loadAllBookings } from './bookingUtils.js';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

function statValue({ loading, error }, value) {
  if (loading) return '…';
  return error ? '—' : value;
}

export default function Overview() {
  const bookings = useLoad(loadAllBookings, 'Не вдалося завантажити бронювання');
  const favorites = useLoad(getFavorites, 'Не вдалося завантажити обране');
  const notifications = useLoad(getNotifications, 'Не вдалося завантажити сповіщення');

  const active = (bookings.data?.items || [])
    .filter((item) => getCategory(item) === 'upcoming')
    .sort(byDate);
  const nearest = active[0];

  return (
    <>
      <div className={styles.stats}>
        <StatCard
          label="Активні бронювання"
          value={statValue(bookings, active.length)}
          note="Житло та тури"
        />
        <StatCard
          label="Обране"
          value={statValue(favorites, favorites.data?.length)}
          note={favorites.error ? 'Тимчасово недоступне' : 'Збережені варіанти'}
        />
        <StatCard
          label="Сповіщення"
          value={statValue(notifications, notifications.data?.length)}
          note={notifications.error ? 'Тимчасово недоступні' : 'У вашому списку'}
        />
      </div>

      <Panel title="Найближча поїздка">
        <LoadState loading={bookings.loading} error={bookings.error} onRetry={bookings.reload} />
        {bookings.data?.warning && <p className={styles.error}>{bookings.data.warning}</p>}
        {!bookings.loading &&
          !bookings.error &&
          (nearest ? (
            <div className={styles.card}>
              <div className={styles.cardHead}>
                <h3 className={styles.cardTitle}>{nearest.title}</h3>
                <span className={styles.badge}>
                  {BOOKING_STATUS_LABELS[nearest.status] || nearest.status}
                </span>
              </div>
              <p className={styles.muted}>
                {formatDate(nearest.dateFrom)} — {formatDate(nearest.dateTo)} · Гостей:{' '}
                {nearest.guests} · {formatPrice(nearest.total)}
              </p>
              <div className={styles.actions}>
                <Link to="/account/bookings" className={styles.button}>
                  Керувати бронюваннями
                </Link>
              </div>
            </div>
          ) : (
            <p className={styles.empty}>Активних поїздок поки немає</p>
          ))}
      </Panel>

      <Panel title="Швидкі посилання">
        <InfoRow title="Житло" text="Знайти помешкання" action="Шукати" to="/stays" />
        <InfoRow title="Тури" text="Обрати тур та дату" action="Шукати" to="/search" />
        <InfoRow
          title="Особисті дані"
          text="Ім'я та телефон"
          action="Змінити"
          to="/account/profile"
        />
        <InfoRow
          title="Відгуки"
          text="Поділитися враженнями"
          action="Відкрити"
          to="/account/reviews"
        />
      </Panel>
    </>
  );
}
