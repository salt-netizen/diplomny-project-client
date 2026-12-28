import { useState } from 'react';
import { Link } from 'react-router-dom';
import Panel from '../../../components/cabinet/Panel.jsx';
import Modal from '../../../components/cabinet/Modal.jsx';
import { getReviews } from '../../../api/cabinet.js';
import { BOOKING_STATUS_LABELS, formatDate, formatPrice } from '../../../api/tourBookings.js';
import { byDate, getCategory, loadAllBookings } from './bookingUtils.js';
import { CancelModal, DatesModal, DetailsModal } from './BookingModals.jsx';
import ReviewForm from './ReviewForm.jsx';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

const tabs = [
  ['upcoming', 'Майбутні', 'Майбутніх бронювань немає'],
  ['past', 'Завершені', 'Завершених поїздок ще немає'],
  ['cancelled', 'Скасовані', 'Скасованих бронювань немає'],
];

function badgeClass(status) {
  if (status === 'Cancelled' || status === 'Rejected') return styles.badgeDanger;
  if (status === 'Created') return styles.badge;
  return styles.badgeSuccess;
}

export default function Bookings() {
  const bookings = useLoad(loadAllBookings, 'Не вдалося завантажити бронювання');
  const reviews = useLoad(getReviews, 'Не вдалося завантажити відгуки');
  const [tab, setTab] = useState('upcoming');
  const [modal, setModal] = useState(null);

  const close = () => setModal(null);
  const items = (bookings.data?.items || [])
    .filter((item) => getCategory(item) === tab)
    .sort(byDate);
  if (tab !== 'upcoming') items.reverse();

  const reviewed = new Set(reviews.data?.map((review) => review.bookingId));
  const open = (type, booking) => setModal({ type, booking });

  return (
    <Panel title="Мої бронювання">
      <div className={styles.tabs}>
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={tab === id ? styles.tabActive : styles.tab}
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <LoadState loading={bookings.loading} error={bookings.error} onRetry={bookings.reload} />
      {bookings.data?.warning && <p className={styles.error}>{bookings.data.warning}</p>}

      {!bookings.loading && !bookings.error && items.length === 0 && (
        <p className={styles.empty}>{tabs.find(([id]) => id === tab)[2]}</p>
      )}

      {!bookings.loading && (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.key} className={styles.card}>
              <div className={styles.cardHead}>
                <div>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <p className={styles.muted}>
                    {item.subtitle ? `${item.subtitle} · ` : ''}№ {item.number}
                  </p>
                </div>
                <span className={badgeClass(item.status)}>
                  {BOOKING_STATUS_LABELS[item.status] || item.status}
                </span>
              </div>
              <p className={styles.text}>
                {formatDate(item.dateFrom)} — {formatDate(item.dateTo)} · Гостей: {item.guests} ·{' '}
                <strong>{formatPrice(item.total)}</strong>
              </p>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => open('details', item)}
                >
                  Деталі
                </button>
                {item.link && (
                  <Link to={item.link} className={styles.secondary}>
                    {item.kind === 'tour' ? 'Сторінка туру' : 'Сторінка житла'}
                  </Link>
                )}
                {tab === 'upcoming' && (
                  <>
                    <button
                      type="button"
                      className={styles.secondary}
                      onClick={() => open('dates', item)}
                    >
                      Змінити дати
                    </button>
                    <button
                      type="button"
                      className={styles.danger}
                      onClick={() => open('cancel', item)}
                    >
                      Скасувати
                    </button>
                  </>
                )}
                {item.status === 'Completed' && reviews.data && !reviewed.has(item.id) && (
                  <button
                    type="button"
                    className={styles.button}
                    onClick={() => open('review', item)}
                  >
                    Залишити відгук
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {modal?.type === 'details' && <DetailsModal booking={modal.booking} onClose={close} />}
      {modal?.type === 'dates' && <DatesModal booking={modal.booking} onClose={close} />}
      {modal?.type === 'cancel' && (
        <CancelModal
          booking={modal.booking}
          onClose={close}
          onDone={() => {
            close();
            bookings.reload();
          }}
        />
      )}
      {modal?.type === 'review' && (
        <Modal title="Залишити відгук" onClose={close}>
          <ReviewForm
            bookingId={modal.booking.id}
            onSaved={() => {
              close();
              reviews.reload();
            }}
          />
        </Modal>
      )}
    </Panel>
  );
}
