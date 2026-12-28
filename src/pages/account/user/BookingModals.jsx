import { useState } from 'react';
import Modal from '../../../components/cabinet/Modal.jsx';
import { cancelBooking, getBooking } from '../../../api/cabinet.js';
import {
  BOOKING_STATUS_LABELS,
  cancelTourBooking,
  formatDate,
  formatPrice,
  getTourBookingById,
} from '../../../api/tourBookings.js';
import { getServerError } from '../../../api/errors.js';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

export function DetailsModal({ booking, onClose }) {
  // Фіксуємо loader, щоб запит виконувався один раз
  const [loader] = useState(() => () => {
    const request = booking.kind === 'tour' ? getTourBookingById : getBooking;
    return request(booking.id);
  });
  const { data, loading, error, reload } = useLoad(loader, 'Не вдалося завантажити деталі');

  return (
    <Modal title={`Бронювання ${booking.number}`} onClose={onClose}>
      <LoadState loading={loading} error={error} onRetry={reload} />
      {data && (
        <>
          <dl className={styles.details}>
            <dt>Назва</dt>
            <dd>{booking.title}</dd>
            <dt>Статус</dt>
            <dd>{BOOKING_STATUS_LABELS[data.status] || data.status}</dd>
            <dt>Дати</dt>
            <dd>
              {formatDate(data.dateFrom)} — {formatDate(data.dateTo)}
            </dd>
            <dt>Гостей</dt>
            <dd>{data.guestsCount}</dd>
            <dt>Сума</dt>
            <dd>{formatPrice(data.totalPrice)}</dd>
            <dt>Замовник</dt>
            <dd>
              {data.guestFirstName} {data.guestLastName}
              <br />
              {data.guestEmail}
              <br />
              {data.guestPhone}
            </dd>
            {data.wishes && (
              <>
                <dt>Побажання</dt>
                <dd>{data.wishes}</dd>
              </>
            )}
            {data.rejectionReason && (
              <>
                <dt>Причина</dt>
                <dd>{data.rejectionReason}</dd>
              </>
            )}
          </dl>
          {booking.kind === 'tour' && (
            <>
              <h3 className={styles.cardTitle}>Учасники ({data.participants?.length || 0})</h3>
              <ul>
                {data.participants?.map((person) => (
                  <li key={person.id}>
                    {person.firstName} {person.lastName}, нар. {formatDate(person.birthDate)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Modal>
  );
}

export function CancelModal({ booking, onClose, onDone }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      if (booking.kind === 'tour') await cancelTourBooking(booking.id, reason);
      else await cancelBooking(booking.id);
      onDone();
    } catch (err) {
      setError(getServerError(err, 'Не вдалося скасувати бронювання'));
      setBusy(false);
    }
  };

  return (
    <Modal title="Скасувати бронювання?" onClose={onClose}>
      {error && <p className={styles.error}>{error}</p>}
      <p>
        {booking.title}: {formatDate(booking.dateFrom)} — {formatDate(booking.dateTo)}
      </p>
      {booking.kind === 'tour' && (
        <label className={styles.field}>
          Причина скасування (необов&apos;язково)
          <input
            className={styles.input}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </label>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.danger} disabled={busy} onClick={confirm}>
          {busy ? 'Скасування...' : 'Підтвердити скасування'}
        </button>
        <button type="button" className={styles.secondary} onClick={onClose}>
          Залишити бронювання
        </button>
      </div>
    </Modal>
  );
}

export function DatesModal({ booking, onClose }) {
  return (
    <Modal title="Змінити дати" onClose={onClose}>
      <p>
        Поточні дати: {formatDate(booking.dateFrom)} — {formatDate(booking.dateTo)}
      </p>
      <p className={styles.info}>
        Змінити дати онлайн поки неможливо. За потреби скасуйте це бронювання та створіть нове,
        спершу перевіривши умови скасування.
      </p>
      <button type="button" className={styles.secondary} onClick={onClose}>
        Зрозуміло
      </button>
    </Modal>
  );
}
