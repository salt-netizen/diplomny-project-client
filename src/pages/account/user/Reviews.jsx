import { useState } from 'react';
import Panel from '../../../components/cabinet/Panel.jsx';
import Modal from '../../../components/cabinet/Modal.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { deleteReview, getReviews } from '../../../api/cabinet.js';
import { formatDate } from '../../../api/tourBookings.js';
import { getServerError } from '../../../api/errors.js';
import { loadAllBookings } from './bookingUtils.js';
import ReviewForm from './ReviewForm.jsx';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

export default function Reviews() {
  const { user } = useAuth();
  const reviews = useLoad(getReviews, 'Не вдалося завантажити відгуки');
  const bookings = useLoad(loadAllBookings, 'Не вдалося завантажити бронювання');
  const [modal, setModal] = useState(null);
  const [actionError, setActionError] = useState('');

  const close = () => setModal(null);
  const saved = () => {
    close();
    reviews.reload();
  };

  // Окремого списку "мої відгуки" на сервері немає
  const mine = reviews.data?.filter((review) => review.authorId === user.id) || [];
  const items = bookings.data?.items || [];
  const reviewed = new Set(mine.map((review) => review.bookingId));
  const waiting = reviews.data
    ? items.filter((item) => item.status === 'Completed' && !reviewed.has(item.id))
    : [];
  const titleOf = (review) =>
    items.find((item) => item.id === review.bookingId)?.title || (review.tourId ? 'Тур' : 'Житло');

  const remove = async () => {
    setActionError('');
    try {
      await deleteReview(modal.review.id);
      saved();
    } catch (err) {
      close();
      setActionError(getServerError(err, 'Не вдалося видалити відгук'));
    }
  };

  return (
    <>
      {waiting.length > 0 && (
        <Panel title="Чекають на відгук">
          <ul className={styles.list}>
            {waiting.map((item) => (
              <li key={item.key} className={`${styles.card} ${styles.cardHead}`}>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <button
                  type="button"
                  className={styles.button}
                  onClick={() => setModal({ type: 'create', booking: item })}
                >
                  Залишити відгук
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Мої відгуки">
        {actionError && <p className={styles.error}>{actionError}</p>}
        <LoadState loading={reviews.loading} error={reviews.error} onRetry={reviews.reload} />
        {!reviews.loading && !reviews.error && mine.length === 0 && (
          <p className={styles.empty}>
            Ви ще не залишали відгуків. Це можна зробити після завершення бронювання.
          </p>
        )}
        {!reviews.loading && (
          <ul className={styles.list}>
            {mine.map((review) => (
              <li key={review.id} className={styles.card}>
                <div className={styles.cardHead}>
                  <h3 className={styles.cardTitle}>{titleOf(review)}</h3>
                  <span className={styles.badge}>{review.rating} / 5</span>
                </div>
                <p className={styles.muted}>{formatDate(review.createdAt)}</p>
                <p className={styles.text}>{review.text}</p>
                {review.ownerReply && <p className={styles.info}>Відповідь: {review.ownerReply}</p>}
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.secondary}
                    onClick={() => setModal({ type: 'edit', review })}
                  >
                    Редагувати
                  </button>
                  <button
                    type="button"
                    className={styles.danger}
                    onClick={() => setModal({ type: 'delete', review })}
                  >
                    Видалити
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {modal?.type === 'create' && (
        <Modal title="Залишити відгук" onClose={close}>
          <ReviewForm bookingId={modal.booking.id} onSaved={saved} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Редагувати відгук" onClose={close}>
          <ReviewForm review={modal.review} onSaved={saved} />
        </Modal>
      )}
      {modal?.type === 'delete' && (
        <Modal title="Видалити відгук?" onClose={close}>
          <p>Відновити відгук буде неможливо.</p>
          <div className={styles.actions}>
            <button type="button" className={styles.danger} onClick={remove}>
              Видалити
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
