import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Panel from '../../components/cabinet/Panel.jsx';
import StatCard from '../../components/cabinet/StatCard.jsx';
import InfoRow from '../../components/cabinet/InfoRow.jsx';
import {
  BOOKING_STATUS_LABELS,
  cancelTourBooking,
  formatDate,
  formatPrice,
  getMyTourBookings,
  getTourBookingById,
} from '../../api/tourBookings.js';
import { getServerError } from '../../api/errors.js';
import styles from './UserCabinet.module.css';
import tourStyles from '../Tours.module.css';

const menu = [
  { to: '/account', label: 'Огляд', end: true },
  { to: '/account/bookings', label: 'Мої бронювання' },
  { to: '/account/favorites', label: 'Обране' },
  { to: '/account/messages', label: 'Повідомлення' },
  { to: '/account/profile', label: 'Особисті дані' },
  { to: '/account/settings', label: 'Налаштування' },
];

const mobileMenu = [
  { to: '/account', label: 'Огляд', end: true },
  { to: '/account/bookings', label: 'Бронювання' },
  { to: '/account/favorites', label: 'Обране' },
  { to: '/account/profile', label: 'Профіль' },
];

const sections = {
  bookings: { title: 'Мої бронювання турів' },
  favorites: { title: 'Обране', text: 'Тут будуть збережені помешкання' },
  messages: { title: 'Повідомлення', text: 'Тут буде листування з власниками житла' },
  profile: { title: 'Особисті дані', text: "Тут можна буде змінити ім'я, контакти та пароль" },
  settings: { title: 'Налаштування', text: 'Тут будуть налаштування сповіщень і безпеки' },
};

const saved = [
  { id: 1, title: 'Київ · Апартаменти в центрі' },
  { id: 2, title: 'Карпати · Будиночок з видом' },
  { id: 3, title: 'Одеса · Студія біля моря' },
];

function statusBadgeClass(status) {
  if (status === 'Cancelled' || status === 'Rejected') return tourStyles.badgeDanger;
  if (status === 'Confirmed' || status === 'Paid' || status === 'Completed') {
    return tourStyles.badgeSuccess;
  }
  return '';
}

function Overview({ bookings, loading }) {
  const activeBookings = bookings.filter(
    (b) => b.status !== 'Cancelled' && b.status !== 'Rejected',
  );
  const nearest = activeBookings[0] || bookings[0] || null;

  return (
    <>
      <div className={styles.stats}>
        <StatCard
          label="Активні бронювання турів"
          value={loading ? '...' : activeBookings.length}
          note={
            nearest
              ? `${nearest.tourDate?.tour?.name || 'Тур'} · ${formatDate(nearest.dateFrom)}`
              : 'Ще немає бронювань'
          }
        />
        <StatCard label="Збережені помешкання" value={saved.length} note="У списку обраного" />
        <StatCard label="Усього бронювань" value={loading ? '...' : bookings.length} note="Історія турів" />
      </div>

      <Panel title="Найближче бронювання туру">
        {loading ? (
          <p className={styles.empty}>Завантаження...</p>
        ) : nearest ? (
          <div className={styles.booking}>
            <div className={styles.photo}>{nearest.number}</div>
            <div>
              <h3 className={styles.bookingTitle}>
                {nearest.tourDate?.tour?.name || `Бронювання #${nearest.id}`}
              </h3>
              <p className={styles.bookingInfo}>
                {formatDate(nearest.dateFrom)} — {formatDate(nearest.dateTo)} · Учасників:{' '}
                {nearest.guestsCount} · {formatPrice(nearest.totalPrice)}
              </p>
              <p className={styles.status}>
                Статус: {BOOKING_STATUS_LABELS[nearest.status] || nearest.status}
              </p>
              <Link to="/account/bookings" className={styles.button}>
                Керувати бронюваннями
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <p className={styles.empty}>У вас ще немає заброньованих турів.</p>
            <Link to="/search" className={styles.button}>
              Перейти до пошуку турів
            </Link>
          </div>
        )}
      </Panel>

      <Panel title="Особисті можливості" className={styles.mobilePanel}>
        <InfoRow
          title="Пошук турів"
          text="Обрати новий тур та дату"
          action="Шукати"
          to="/search"
        />
        <InfoRow
          title="Мої бронювання"
          text={`Усього записів: ${bookings.length}`}
          action="Відкрити"
          to="/account/bookings"
        />
      </Panel>
    </>
  );
}

function TourBookingsSection({ bookings, loading, error, onUpdated }) {
  const [expandedId, setExpandedId] = useState(null);
  const [detailsMap, setDetailsMap] = useState({});
  const [detailsLoadingId, setDetailsLoadingId] = useState(null);

  const [cancellingId, setCancellingId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelBusy, setCancelBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const handleToggleDetails = async (bookingId) => {
    if (expandedId === bookingId) {
      setExpandedId(null);
      return;
    }

    setExpandedId(bookingId);
    setActionError('');
    setDetailsLoadingId(bookingId);

    try {
      const full = await getTourBookingById(bookingId);
      setDetailsMap((prev) => ({ ...prev, [bookingId]: full }));
    } catch (err) {
      setActionError(getServerError(err, 'Не вдалося завантажити деталі бронювання'));
    } finally {
      setDetailsLoadingId(null);
    }
  };

  const handleConfirmCancel = async (bookingId) => {
    setCancelBusy(true);
    setActionError('');
    try {
      const updated = await cancelTourBooking(bookingId, cancelReason);
      onUpdated(updated);
      setDetailsMap((prev) =>
        prev[bookingId] ? { ...prev, [bookingId]: { ...prev[bookingId], ...updated } } : prev,
      );
      setCancellingId(null);
      setCancelReason('');
    } catch (err) {
      setActionError(getServerError(err, 'Не вдалося скасувати бронювання'));
    } finally {
      setCancelBusy(false);
    }
  };

  return (
    <Panel title="Мої бронювання турів">
      <div className={tourStyles.actionsRow} style={{ marginTop: 0, marginBottom: 16 }}>
        <Link to="/search" className={tourStyles.button}>
          Знайти та забронювати тур
        </Link>
      </div>

      {error && <div className={tourStyles.alertError}>{error}</div>}
      {actionError && <div className={tourStyles.alertError}>{actionError}</div>}

      {loading ? (
        <p className={styles.empty}>Завантаження бронювань...</p>
      ) : bookings.length === 0 ? (
        <div className={tourStyles.empty}>У вас поки немає бронювань турів.</div>
      ) : (
        <div className={tourStyles.bookingList}>
          {bookings.map((item) => {
            const canCancel =
              item.status !== 'Cancelled' &&
              item.status !== 'Rejected' &&
              item.status !== 'Completed';
            const isExpanded = expandedId === item.id;
            const detail = detailsMap[item.id] || item;

            return (
              <div key={item.id} className={tourStyles.bookingItem}>
                <div className={tourStyles.bookingHead}>
                  <div>
                    <strong>{item.tourDate?.tour?.name || `Тур #${item.tourDateId}`}</strong>
                    <div className={tourStyles.priceSub}>
                      Номер: {item.number} · {formatDate(item.dateFrom)} —{' '}
                      {formatDate(item.dateTo)}
                    </div>
                  </div>
                  <span className={`${tourStyles.badge} ${statusBadgeClass(item.status)}`}>
                    {BOOKING_STATUS_LABELS[item.status] || item.status}
                  </span>
                </div>

                <div className={tourStyles.metaRow}>
                  <span>Учасників: {item.guestsCount}</span>
                  <span>·</span>
                  <strong>{formatPrice(item.totalPrice)}</strong>
                </div>

                <div className={tourStyles.actionsRow}>
                  <button
                    type="button"
                    className={tourStyles.buttonSecondary}
                    onClick={() => handleToggleDetails(item.id)}
                  >
                    {isExpanded ? 'Сховати деталі' : 'Деталі та учасники'}
                  </button>

                  {item.tourDate?.tour?.id && (
                    <Link
                      to={`/tour/${item.tourDate.tour.id}`}
                      className={tourStyles.buttonSecondary}
                    >
                      Сторінка туру
                    </Link>
                  )}

                  {canCancel && (
                    <button
                      type="button"
                      className={tourStyles.buttonDanger}
                      onClick={() => {
                        setCancellingId(cancellingId === item.id ? null : item.id);
                        setCancelReason('');
                        setActionError('');
                      }}
                    >
                      Скасувати бронювання
                    </button>
                  )}
                </div>

                {cancellingId === item.id && (
                  <div className={tourStyles.cancelForm}>
                    <label className={tourStyles.label}>
                      Причина скасування (необов&apos;язково)
                    </label>
                    <input
                      type="text"
                      className={tourStyles.input}
                      placeholder="Наприклад: змінилися плани"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                    />
                    <div className={tourStyles.actionsRow} style={{ marginTop: 4 }}>
                      <button
                        type="button"
                        className={tourStyles.buttonDanger}
                        disabled={cancelBusy}
                        onClick={() => handleConfirmCancel(item.id)}
                      >
                        {cancelBusy ? 'Скасування...' : 'Підтвердити скасування'}
                      </button>
                      <button
                        type="button"
                        className={tourStyles.buttonSecondary}
                        onClick={() => setCancellingId(null)}
                      >
                        Відміна
                      </button>
                    </div>
                  </div>
                )}

                {isExpanded && (
                  <div className={tourStyles.detailsBox}>
                    {detailsLoadingId === item.id ? (
                      <span>Завантаження деталей...</span>
                    ) : (
                      <>
                        <div>
                          <strong>Замовник:</strong> {detail.guestFirstName}{' '}
                          {detail.guestLastName} · {detail.guestEmail} · {detail.guestPhone}
                        </div>
                        {detail.wishes && (
                          <div style={{ marginTop: 4 }}>
                            <strong>Побажання:</strong> {detail.wishes}
                          </div>
                        )}
                        {detail.rejectionReason && (
                          <div style={{ marginTop: 4 }}>
                            <strong>Причина скасування:</strong> {detail.rejectionReason}
                          </div>
                        )}
                        <div style={{ marginTop: 8 }}>
                          <strong>Учасники ({detail.participants?.length || 0}):</strong>
                          {detail.participants?.length > 0 ? (
                            <ul className={tourStyles.detailsList}>
                              {detail.participants.map((p) => (
                                <li key={p.id}>
                                  {p.firstName} {p.lastName} — нар. {formatDate(p.birthDate)}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span> Дані учасників відсутні</span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
}

export default function UserCabinet() {
  const { user } = useAuth();
  const { section } = useParams();
  const current = sections[section];

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      setLoading(true);
      setError('');
      try {
        const data = await getMyTourBookings();
        if (active) setBookings(data);
      } catch (err) {
        if (active) setError(getServerError(err, 'Не вдалося завантажити бронювання'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookings();
    return () => {
      active = false;
    };
  }, []);

  if (section && !current) return <Navigate to="/account" replace />;

  const handleBookingUpdated = (updated) => {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === updated.id
          ? {
              ...item,
              status: updated.status,
              cancelledBy: updated.cancelledBy,
              rejectionReason: updated.rejectionReason,
            }
          : item,
      ),
    );
  };

  return (
    <CabinetLayout
      title="Мій кабінет"
      subtitle="Ваші подорожі, збережені помешкання та особисті дані"
      badge="Зареєстрований користувач"
      name={user?.firstName || user?.email || 'Мій профіль'}
      caption="Особистий профіль"
      menu={menu}
      mobileMenu={mobileMenu}
    >
      {section === 'bookings' ? (
        <TourBookingsSection
          bookings={bookings}
          loading={loading}
          error={error}
          onUpdated={handleBookingUpdated}
        />
      ) : current ? (
        <Panel title={current.title}>
          <p className={styles.empty}>{current.text}</p>
        </Panel>
      ) : (
        <Overview bookings={bookings} loading={loading} />
      )}
    </CabinetLayout>
  );
}