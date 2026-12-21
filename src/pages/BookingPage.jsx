import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getTourById } from '../api/tours.js';
import {
  addDays,
  BOOKING_STATUS_LABELS,
  createTourBooking,
  formatDate,
  formatPrice,
} from '../api/tourBookings.js';
import { getServerError } from '../api/errors.js';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './Tours.module.css';

function createEmptyParticipant() {
  return { firstName: '', lastName: '', birthDate: '' };
}

export default function BookingPage() {
  const { type, id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const initialDateId = Number(searchParams.get('dateId')) || null;
  const todayIso = new Date().toISOString().slice(0, 10);

  const [tour, setTour] = useState(null);
  const [tourDateId, setTourDateId] = useState(initialDateId);
  const [loading, setLoading] = useState(type === 'tour');
  const [loadError, setLoadError] = useState('');

  const [participants, setParticipants] = useState(() => [
    {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      birthDate: '',
    },
  ]);

  const [guestFirstName, setGuestFirstName] = useState(user?.firstName || '');
  const [guestLastName, setGuestLastName] = useState(user?.lastName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [wishes, setWishes] = useState('');

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (type !== 'tour') return;
    let active = true;

    async function loadTour() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await getTourById(id);
        if (!active) return;
        setTour(data);

        const availableDates = [...(data.dates || [])]
          .sort((a, b) =>
            String(a.departureDate).localeCompare(String(b.departureDate)),
          )
          .filter((d) => d.departureDate >= todayIso && d.availableSeats > 0);

        const matchesParam = availableDates.some((d) => d.id === initialDateId);
        if (matchesParam) {
          setTourDateId(initialDateId);
        } else {
          setTourDateId(availableDates[0]?.id || null);
        }
      } catch (err) {
        if (active) setLoadError(getServerError(err, 'Не вдалося завантажити дані туру'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTour();
    return () => {
      active = false;
    };
  }, [type, id, initialDateId, todayIso]);

  const availableDates = useMemo(() => {
    return [...(tour?.dates || [])]
      .sort((a, b) => String(a.departureDate).localeCompare(String(b.departureDate)))
      .filter((d) => d.departureDate >= todayIso && d.availableSeats > 0);
  }, [tour, todayIso]);

  const selectedDate = useMemo(
    () => availableDates.find((d) => d.id === Number(tourDateId)) || null,
    [availableDates, tourDateId],
  );

  if (type !== 'tour') {
    return (
      <section className={`container ${styles.page}`}>
        <h1 className={styles.title}>Бронювання помешкання</h1>
        <p className={styles.subtitle}>ID об&apos;єкта: {id}</p>
        <p>Оформлення бронювання житла буде додано пізніше.</p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className={`container ${styles.page}`}>
        <p className={styles.subtitle}>Завантаження форми бронювання...</p>
      </section>
    );
  }

  if (loadError || !tour) {
    return (
      <section className={`container ${styles.page}`}>
        <Link to="/search" className={styles.backLink}>
          ← Повернутися до пошуку турів
        </Link>
        <div className={styles.alertError}>{loadError || 'Тур не знайдено'}</div>
      </section>
    );
  }

  const maxSeats = selectedDate?.availableSeats || 1;
  const totalPrice = Number(tour.pricePerPerson || 0) * participants.length;

  const updateParticipant = (index, field, value) => {
    setParticipants((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    );
  };

  const addParticipant = () => {
    if (participants.length >= maxSeats) return;
    setParticipants((prev) => [...prev, createEmptyParticipant()]);
  };

  const removeParticipant = (index) => {
    if (participants.length <= 1) return;
    setParticipants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!selectedDate) {
      setFormError('Оберіть доступну дату виїзду.');
      return;
    }

    if (participants.length > selectedDate.availableSeats) {
      setFormError(
        `На обрану дату залишилося лише ${selectedDate.availableSeats} вільних місць.`,
      );
      return;
    }

    const invalidParticipant = participants.some(
      (p) => !p.firstName.trim() || !p.lastName.trim() || !p.birthDate,
    );
    if (invalidParticipant) {
      setFormError("Заповніть ім'я, прізвище та дату народження кожного учасника.");
      return;
    }

    if (
      !guestFirstName.trim() ||
      !guestLastName.trim() ||
      !guestEmail.trim() ||
      !guestPhone.trim()
    ) {
      setFormError('Заповніть усі контактні дані замовника.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createTourBooking({
        tourDateId: selectedDate.id,
        participants: participants.map((p) => ({
          firstName: p.firstName.trim(),
          lastName: p.lastName.trim(),
          birthDate: p.birthDate,
        })),
        guestFirstName: guestFirstName.trim(),
        guestLastName: guestLastName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        wishes: wishes.trim() || null,
      });
      setCreatedBooking(booking);
    } catch (err) {
      setFormError(getServerError(err, 'Не вдалося створити бронювання'));
    } finally {
      setSubmitting(false);
    }
  };

  if (createdBooking) {
    return (
      <section className={`container ${styles.page}`}>
        <div className={styles.alertSuccess}>
          <h1 className={styles.title} style={{ marginBottom: 8 }}>
            Бронювання успішно створено!
          </h1>
          <p style={{ margin: 0 }}>
            Номер бронювання: <strong>{createdBooking.number}</strong> · Статус:{' '}
            <strong>
              {BOOKING_STATUS_LABELS[createdBooking.status] || createdBooking.status}
            </strong>
          </p>
        </div>

        <div className={styles.box}>
          <h2 className={styles.boxTitle}>{tour.name}</h2>
          <p>
            <strong>Дати поїздки:</strong> {formatDate(createdBooking.dateFrom)} —{' '}
            {formatDate(createdBooking.dateTo)}
          </p>
          <p>
            <strong>Учасників:</strong> {createdBooking.guestsCount} ·{' '}
            <strong>Сума:</strong> {formatPrice(createdBooking.totalPrice)}
          </p>
          <p>
            <strong>Замовник:</strong> {createdBooking.guestFirstName}{' '}
            {createdBooking.guestLastName} ({createdBooking.guestEmail},{' '}
            {createdBooking.guestPhone})
          </p>

          {createdBooking.participants?.length > 0 && (
            <div>
              <strong>Список учасників:</strong>
              <ul className={styles.detailsList}>
                {createdBooking.participants.map((p) => (
                  <li key={p.id || `${p.firstName}-${p.lastName}-${p.birthDate}`}>
                    {p.firstName} {p.lastName} — нар. {formatDate(p.birthDate)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.actionsRow}>
            <Link to="/account/bookings" className={styles.button}>
              Перейти до моїх бронювань
            </Link>
            <Link to="/search" className={styles.buttonSecondary}>
              Повернутися до пошуку турів
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`container ${styles.page}`}>
      <Link to={`/tour/${tour.id}`} className={styles.backLink}>
        ← Повернутися на сторінку туру
      </Link>

      <h1 className={styles.title}>Бронювання туру</h1>
      <p className={styles.subtitle} style={{ marginBottom: 24 }}>
        {tour.name} · {tour.city?.name}
      </p>

      <div className={styles.twoCol}>
        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.box}>
            <h2 className={styles.boxTitle}>1. Дата виїзду</h2>
            {availableDates.length === 0 ? (
              <div className={styles.alertError}>
                На жаль, доступних дат із вільними місцями для цього туру немає.
              </div>
            ) : (
              <div className={styles.field}>
                <label htmlFor="booking-date" className={styles.label}>
                  Оберіть дату туру
                </label>
                <select
                  id="booking-date"
                  className={styles.select}
                  value={tourDateId || ''}
                  onChange={(e) => setTourDateId(Number(e.target.value))}
                >
                  {availableDates.map((d) => (
                    <option key={d.id} value={d.id}>
                      {formatDate(d.departureDate)} —{' '}
                      {formatDate(addDays(d.departureDate, tour.durationDays))} (вільно:{' '}
                      {d.availableSeats} з {d.totalSeats})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className={styles.box}>
            <div className={styles.bookingHead}>
              <h2 className={styles.boxTitle} style={{ margin: 0 }}>
                2. Учасники поїздки ({participants.length})
              </h2>
              <button
                type="button"
                className={styles.buttonSecondary}
                disabled={!selectedDate || participants.length >= maxSeats}
                onClick={addParticipant}
              >
                + Додати учасника
              </button>
            </div>

            {participants.map((participant, index) => (
              <div key={index} className={styles.participantCard}>
                <div className={styles.participantHead}>
                  <strong>Учасник #{index + 1}</strong>
                  {participants.length > 1 && (
                    <button
                      type="button"
                      className={styles.buttonDanger}
                      style={{ padding: '4px 10px', fontSize: 13 }}
                      onClick={() => removeParticipant(index)}
                    >
                      Видалити
                    </button>
                  )}
                </div>

                <div className={styles.participantGrid}>
                  <div className={styles.field}>
                    <label className={styles.label}>Ім&apos;я</label>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Ім'я"
                      value={participant.firstName}
                      onChange={(e) =>
                        updateParticipant(index, 'firstName', e.target.value)
                      }
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Прізвище</label>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Прізвище"
                      value={participant.lastName}
                      onChange={(e) =>
                        updateParticipant(index, 'lastName', e.target.value)
                      }
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Дата народження</label>
                    <input
                      type="date"
                      className={styles.input}
                      max={todayIso}
                      value={participant.birthDate}
                      onChange={(e) =>
                        updateParticipant(index, 'birthDate', e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.box}>
            <h2 className={styles.boxTitle}>3. Контактні дані замовника</h2>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="guest-first" className={styles.label}>
                  Ім&apos;я
                </label>
                <input
                  id="guest-first"
                  type="text"
                  className={styles.input}
                  value={guestFirstName}
                  onChange={(e) => setGuestFirstName(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="guest-last" className={styles.label}>
                  Прізвище
                </label>
                <input
                  id="guest-last"
                  type="text"
                  className={styles.input}
                  value={guestLastName}
                  onChange={(e) => setGuestLastName(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="guest-email" className={styles.label}>
                  Email
                </label>
                <input
                  id="guest-email"
                  type="email"
                  className={styles.input}
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="guest-phone" className={styles.label}>
                  Телефон
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  className={styles.input}
                  placeholder="+380991234567"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.field} style={{ marginTop: 12 }}>
              <label htmlFor="guest-wishes" className={styles.label}>
                Побажання (необов&apos;язково)
              </label>
              <textarea
                id="guest-wishes"
                className={styles.textarea}
                placeholder="Наприклад: вегетаріанське харчування або місця поруч"
                value={wishes}
                onChange={(e) => setWishes(e.target.value)}
              />
            </div>
          </div>

          {formError && <div className={styles.alertError}>{formError}</div>}

          <button
            type="submit"
            className={styles.button}
            disabled={submitting || !selectedDate}
          >
            {submitting ? 'Оформлення...' : 'Підтвердити бронювання'}
          </button>
        </form>

        <aside className={styles.box}>
          <h2 className={styles.boxTitle}>Підсумок замовлення</h2>
          <div className={styles.summaryRow}>
            <span>Тур</span>
            <strong>{tour.name}</strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Дата виїзду</span>
            <strong>
              {selectedDate ? formatDate(selectedDate.departureDate) : 'Не обрано'}
            </strong>
          </div>
          <div className={styles.summaryRow}>
            <span>Тривалість</span>
            <span>{tour.durationDays} дн.</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Ціна за 1 особу</span>
            <span>{formatPrice(tour.pricePerPerson)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Учасників</span>
            <span>{participants.length}</span>
          </div>
          <div className={styles.summaryTotal}>
            <span>Разом</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}