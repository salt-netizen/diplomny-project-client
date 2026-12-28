
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  countNights,
  createPropertyBooking,
  getPlaceholderGradient,
  getPropertyById,
} from '../api/properties.js';
import { formatPrice } from '../api/tourBookings.js';
import { getServerError } from '../api/errors.js';
import styles from './Tours.module.css';
import extra from './Stays.module.css';

const guestOptions = [1, 2, 3, 4, 5, 6, 7, 8];

export default function PropertyPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isAuth, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(searchParams.get('guests') || '2');
  const [roomId, setRoomId] = useState('');

  const [guestFirstName, setGuestFirstName] = useState('');
  const [guestLastName, setGuestLastName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [wishes, setWishes] = useState('');

  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [booking, setBooking] = useState(null);

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!user) return;

    setGuestFirstName(user.firstName || user.FirstName || '');
    setGuestLastName(user.lastName || user.LastName || '');
    setGuestEmail(user.email || user.Email || '');
    setGuestPhone(user.phone || user.Phone || '');
  }, [user]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');

      try {
        const data = await getPropertyById(id);

        if (!active) return;

        setProperty(data);

        const fitting = data.rooms.find(
          (room) => room.capacity >= Number(guests),
        );

        setRoomId(String((fitting || data.rooms[0])?.id || ''));
      } catch (err) {
        if (active) {
          setError(getServerError(err, 'Не вдалося завантажити житло'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [id]);

  const selectedRoom = useMemo(
    () => property?.rooms.find((room) => String(room.id) === String(roomId)),
    [property, roomId],
  );

  const nights = countNights(checkIn, checkOut);
  const total = selectedRoom ? nights * selectedRoom.pricePerNight : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!isAuth) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (!checkIn || !checkOut || nights === 0) {
      setFormError('Оберіть коректні дати заїзду та виїзду');
      return;
    }

    if (checkIn < today) {
      setFormError('Дата заїзду не може бути в минулому');
      return;
    }

    if (!selectedRoom) {
      setFormError('Оберіть номер');
      return;
    }

    if (selectedRoom.capacity < Number(guests)) {
      setFormError(`У цьому номері максимум ${selectedRoom.capacity} гостей`);
      return;
    }

    if (!guestFirstName.trim() || !guestLastName.trim()) {
      setFormError("Вкажіть ім'я та прізвище гостя");
      return;
    }

    if (!guestEmail.trim()) {
      setFormError('Вкажіть email гостя');
      return;
    }

    if (!guestPhone.trim()) {
      setFormError('Вкажіть номер телефону гостя');
      return;
    }

    setSaving(true);

    try {
      const result = await createPropertyBooking({
        roomId: selectedRoom.id,
        checkIn,
        checkOut,
        guests,
        guestFirstName,
        guestLastName,
        guestEmail,
        guestPhone,
        wishes,
        propertyName: property.name,
        roomName: selectedRoom.name,
        pricePerNight: selectedRoom.pricePerNight,
      });

      setBooking(result);
    } catch (err) {
      setFormError(
        getServerError(err, 'Не вдалося створити бронювання'),
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className={`container ${styles.page}`}>
        <p className={styles.subtitle}>Завантаження...</p>
      </section>
    );
  }

  if (error || !property) {
    return (
      <section className={`container ${styles.page}`}>
        <Link to="/stays" className={styles.backLink}>
          ← До списку житла
        </Link>

        <div className={styles.alertError}>
          {error || 'Житло не знайдено'}
        </div>
      </section>
    );
  }

  return (
    <section className={`container ${styles.page}`}>
      <Link to="/stays" className={styles.backLink}>
        ← До списку житла
      </Link>

      <div
        className={extra.hero}
        style={{
          backgroundImage: property.mainPhoto
            ? `linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25)), url("${property.mainPhoto}")`
            : getPlaceholderGradient(property.id),
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {property.cityName}
      </div>

      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>{property.name}</h1>

          <p className={styles.subtitle}>
            {property.cityName}, {property.address}
          </p>
        </div>

        <div className={styles.metaRow}>
          <span className={styles.badge}>
            ★ {property.rating.toFixed(1).replace('.', ',')}
          </span>

          <span>{property.reviewsCount} відгуків</span>
        </div>
      </div>

      <div className={styles.twoCol}>
        <div>
          <div className={styles.box}>
            <h2 className={styles.boxTitle}>Про помешкання</h2>
            <p style={{ margin: 0 }}>{property.description}</p>
          </div>

          <div className={styles.box}>
            <h2 className={styles.boxTitle}>Зручності</h2>

            <div className={extra.amenities}>
              {property.amenities.map((item) => (
                <span key={item} className={styles.badge}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.box}>
            <h2 className={styles.boxTitle}>Номери</h2>

            {property.rooms.map((room) => (
              <div key={room.id} className={extra.roomRow}>
                <div>
                  <p className={extra.roomName}>{room.name}</p>
                  <p className={extra.roomMeta}>
                    До {room.capacity} гостей
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className={styles.price}>
                    {formatPrice(room.pricePerNight)}
                    <span className={styles.priceSub}>за ніч</span>
                  </div>

                  <button
                    type="button"
                    className={
                      String(room.id) === String(roomId)
                        ? styles.button
                        : styles.buttonSecondary
                    }
                    onClick={() => setRoomId(String(room.id))}
                  >
                    {String(room.id) === String(roomId) ? 'Обрано' : 'Обрати'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className={`${styles.box} ${extra.stickyBox}`}>
          <h2 className={styles.boxTitle}>Бронювання</h2>

          {booking ? (
            <div className={styles.alertSuccess}>
              <strong>Бронювання успішно створено!</strong>

              {booking.bookingNumber && (
                <p style={{ margin: '8px 0 0' }}>
                  Номер бронювання: {booking.bookingNumber}
                </p>
              )}

              <p style={{ margin: '8px 0 0' }}>
                {booking.propertyName}, {booking.roomName}
              </p>

              <p style={{ margin: '4px 0 0' }}>
                {booking.checkIn} - {booking.checkOut}, ночей: {booking.nights}
              </p>

              <p style={{ margin: '4px 0 12px' }}>
                Сума: {formatPrice(booking.totalPrice)}
              </p>

              <Link to="/account/bookings" className={styles.buttonSecondary}>
                Мої бронювання
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="stay-checkin" className={styles.label}>
                    Заїзд
                  </label>

                  <input
                    id="stay-checkin"
                    type="date"
                    className={styles.input}
                    min={today}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="stay-checkout" className={styles.label}>
                    Виїзд
                  </label>

                  <input
                    id="stay-checkout"
                    type="date"
                    className={styles.input}
                    min={checkIn || today}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.field} style={{ marginTop: 12 }}>
                <label htmlFor="stay-guests-count" className={styles.label}>
                  Гості
                </label>

                <select
                  id="stay-guests-count"
                  className={styles.select}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                >
                  {guestOptions.map((count) => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.field} style={{ marginTop: 12 }}>
                <label htmlFor="stay-room" className={styles.label}>
                  Номер
                </label>

                <select
                  id="stay-room"
                  className={styles.select}
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                >
                  {property.rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </div>

              <h3 style={{ margin: '20px 0 10px' }}>
                Дані гостя
              </h3>

              <div className={styles.field}>
                <label htmlFor="guest-first-name" className={styles.label}>
                  Ім'я
                </label>

                <input
                  id="guest-first-name"
                  type="text"
                  className={styles.input}
                  value={guestFirstName}
                  onChange={(e) => setGuestFirstName(e.target.value)}
                  maxLength={100}
                  required
                />
              </div>

              <div className={styles.field} style={{ marginTop: 12 }}>
                <label htmlFor="guest-last-name" className={styles.label}>
                  Прізвище
                </label>

                <input
                  id="guest-last-name"
                  type="text"
                  className={styles.input}
                  value={guestLastName}
                  onChange={(e) => setGuestLastName(e.target.value)}
                  maxLength={100}
                  required
                />
              </div>

              <div className={styles.field} style={{ marginTop: 12 }}>
                <label htmlFor="guest-email" className={styles.label}>
                  Email
                </label>

                <input
                  id="guest-email"
                  type="email"
                  className={styles.input}
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  maxLength={256}
                  required
                />
              </div>

              <div className={styles.field} style={{ marginTop: 12 }}>
                <label htmlFor="guest-phone" className={styles.label}>
                  Телефон
                </label>

                <input
                  id="guest-phone"
                  type="tel"
                  className={styles.input}
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  maxLength={30}
                  required
                />
              </div>

              <div className={styles.field} style={{ marginTop: 12 }}>
                <label htmlFor="guest-wishes" className={styles.label}>
                  Побажання (необов'язково)
                </label>

                <textarea
                  id="guest-wishes"
                  className={styles.input}
                  value={wishes}
                  onChange={(e) => setWishes(e.target.value)}
                  rows={3}
                />
              </div>

              <div style={{ marginTop: 16 }}>
                <div className={styles.summaryRow}>
                  <span>Ціна за ніч</span>
                  <span>
                    {selectedRoom
                      ? formatPrice(selectedRoom.pricePerNight)
                      : '-'}
                  </span>
                </div>

                <div className={styles.summaryRow}>
                  <span>Ночей</span>
                  <span>{nights}</span>
                </div>

                <div className={styles.summaryTotal}>
                  <span>Разом</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {formError && (
                <div className={styles.alertError} style={{ marginTop: 12 }}>
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className={styles.button}
                style={{ width: '100%', marginTop: 16 }}
                disabled={saving}
              >
                {saving
                  ? 'Створюємо бронювання...'
                  : 'Забронювати'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </section>
  );
}
