import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import DatePicker, { registerLocale } from 'react-datepicker';
import { format, isValid, parseISO } from 'date-fns';
import { uk } from 'date-fns/locale';
import { useAuth } from '../context/AuthContext.jsx';
import {
  countNights,
  createPropertyBooking,
  formatUah,
  getPlaceholderGradient,
  getPropertyById,
  getPropertyReviews,
  plural,
} from '../api/properties.js';
import { getServerError } from '../api/errors.js';
import ReviewCard from '../components/property/ReviewCard.jsx';
import form from './HomePage.module.css';
import styles from './PropertyPage.module.css';

registerLocale('uk', uk);

const guestOptions = [1, 2, 3, 4, 5, 6];

const tabs = [
  { id: 'about', label: 'Про помешкання' },
  { id: 'amenities', label: 'Зручності' },
  { id: 'rooms', label: 'Доступні номери' },
  { id: 'reviews', label: 'Відгуки' },
];

function toDate(value) {
  const date = parseISO(value || '');
  return isValid(date) ? date : null;
}

function guestsLabel(count) {
  return count === 1 ? '1 дорослий · 1 номер' : `${count} дорослих · 1 номер`;
}

function nightsLabel(nights) {
  return `${nights} ${plural(nights, 'ніч', 'ночі', 'ночей')}`;
}

function capacityLabel(count) {
  return `${count} ${plural(count, 'гість', 'гості', 'гостей')}`;
}

function BookingForm({ room, checkIn, checkOut, guests, user }) {
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const panel = useRef(null);
  const nights = countNights(checkIn, checkOut);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
      wishes: '',
    },
  });

  const fields = [
    { name: 'firstName', label: "Ім'я", type: 'text', max: 100, message: "Вкажіть ім'я" },
    { name: 'lastName', label: 'Прізвище', type: 'text', max: 100, message: 'Вкажіть прізвище' },
    {
      name: 'email',
      label: 'Електронна пошта',
      type: 'email',
      max: 256,
      message: 'Вкажіть електронну пошту',
      pattern: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/,
    },
    {
      name: 'phone',
      label: 'Телефон',
      type: 'tel',
      max: 30,
      message: 'Вкажіть номер телефону',
      pattern: /^\s*\+?[\d\s()-]{9,}$/,
    },
  ];

  useEffect(() => {
    panel.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const onSubmit = async (data) => {
    setError('');
    try {
      setBooking(
        await createPropertyBooking({ roomId: room.id, checkIn, checkOut, guests, ...data }),
      );
    } catch (err) {
      setError(getServerError(err, 'Не вдалося створити бронювання'));
    }
  };

  const summary = `${format(parseISO(checkIn), 'dd.MM.yyyy')} - ${format(parseISO(checkOut), 'dd.MM.yyyy')} · ${nightsLabel(nights)} · ${capacityLabel(Number(guests))}`;

  return (
    <div ref={panel} className={styles.booking}>
      <h2 className={styles.heading}>
        {booking ? 'Бронювання успішно створено' : `Бронювання: ${room.name}`}
      </h2>
      <p className={styles.bookingDates}>{summary}</p>

      {booking ? (
        <>
          <p className={styles.bookingNumber}>
            Номер бронювання: <strong>{booking.number}</strong>
          </p>
          <p className={styles.bookingNumber}>
            До сплати: <strong>{formatUah(booking.totalPrice)}</strong>
          </p>
          <Link to="/account/bookings" className={styles.button}>
            Мої бронювання
          </Link>
        </>
      ) : (
        <form className={styles.bookingForm} onSubmit={handleSubmit(onSubmit)} noValidate>
          {fields.map((field) => (
            <div key={field.name}>
              <div className={form.field}>
                <label htmlFor={`booking-${field.name}`} className={form.label}>
                  {field.label}
                </label>
                <input
                  id={`booking-${field.name}`}
                  type={field.type}
                  maxLength={field.max}
                  className={form.input}
                  aria-invalid={Boolean(errors[field.name])}
                  {...register(field.name, {
                    validate: (value) =>
                      (field.pattern || /\S/).test(value) ? true : field.message,
                  })}
                />
              </div>
              {errors[field.name] && (
                <p className={styles.fieldError}>{errors[field.name].message}</p>
              )}
            </div>
          ))}

          <div className={`${form.field} ${styles.wide}`}>
            <label htmlFor="booking-wishes" className={form.label}>
              Побажання
            </label>
            <textarea
              id="booking-wishes"
              rows={3}
              maxLength={1000}
              placeholder="Необов'язково"
              className={`${form.input} ${styles.textarea}`}
              {...register('wishes')}
            />
          </div>

          <div className={`${styles.bookingBottom} ${styles.wide}`}>
            <p className={styles.price}>Разом: {formatUah(room.pricePerNight * nights)}</p>
            <button type="submit" className={styles.button} disabled={isSubmitting}>
              {isSubmitting ? 'Зачекайте' : 'Забронювати'}
            </button>
          </div>
          {error && <p className={`${styles.error} ${styles.wide}`}>{error}</p>}
        </form>
      )}
    </div>
  );
}

export default function PropertyPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isAuth, user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const datePicker = useRef(null);

  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('about');
  const [dates, setDates] = useState([
    toDate(searchParams.get('checkIn')),
    toDate(searchParams.get('checkOut')),
  ]);
  const [guests, setGuests] = useState(searchParams.get('guests') || '2');
  const [roomId, setRoomId] = useState(Number(searchParams.get('room')) || null);
  const [hint, setHint] = useState('');

  const checkIn = dates[0] ? format(dates[0], 'yyyy-MM-dd') : '';
  const checkOut = dates[1] ? format(dates[1], 'yyyy-MM-dd') : '';
  const nights = countNights(checkIn, checkOut);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [data, list] = await Promise.all([
          getPropertyById(id),
          getPropertyReviews(id).catch(() => []),
        ]);
        if (!active) return;
        setProperty(data);
        setReviews(list);
      } catch (err) {
        if (active) setError(getServerError(err, 'Не вдалося завантажити житло'));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <p className="container">Завантаження</p>;
  }

  if (error || !property) {
    return (
      <div className="container">
        <p className={styles.error}>{error || 'Житло не знайдено'}</p>
        <Link to="/stays">До списку житла</Link>
      </div>
    );
  }

  const [mainPhoto, ...otherPhotos] = property.photos;
  const thumbs = otherPhotos.slice(0, 4);
  const background = { background: getPlaceholderGradient(property.id) };

  const place = property.address.startsWith(property.cityName)
    ? property.address
    : `${property.cityName}, ${property.address}`;

  const facts = [
    property.checkInTime && `Заїзд з ${property.checkInTime}`,
    property.checkOutTime && `Виїзд до ${property.checkOutTime}`,
    property.childrenAllowed ? 'Можна з дітьми' : 'Без дітей',
    property.petsAllowed ? 'Можна з тваринами' : 'Без тварин',
    property.smokingAllowed ? 'Паління дозволено' : 'Паління заборонено',
  ].filter(Boolean);

  const getProblem = (room) => {
    if (room.capacity < Number(guests)) {
      return `Номер вміщує до ${room.capacity} ${plural(room.capacity, 'гостя', 'гостей', 'гостей')}`;
    }
    const blocked =
      nights > 0 &&
      room.blockedDates.some((item) => item.dateFrom < checkOut && item.dateTo > checkIn);
    return blocked ? 'Зайнято на обрані дати' : '';
  };

  const chooseRoom = (room) => {
    setHint('');

    if (nights === 0) {
      setHint('Спочатку оберіть дати заїзду та виїзду');
      datePicker.current?.setFocus();
      return;
    }

    if (!isAuth) {
      const search = new URLSearchParams({ checkIn, checkOut, guests, room: room.id });
      navigate('/login', { state: { from: { pathname, search: `?${search}` } } });
      return;
    }

    if (user.role !== 'Client') {
      setHint('Бронювати житло можна лише з акаунта гостя');
      return;
    }

    setRoomId(room.id);
  };

  const selectedRoom =
    isAuth &&
    user.role === 'Client' &&
    nights > 0 &&
    property.rooms.find((room) => room.id === roomId && !getProblem(room));

  return (
    <div className="container">
      <div className={styles.content}>
        <h1 className={styles.title}>{property.name}</h1>
        <p className={styles.place}>
          {place} · ★ {property.rating.toFixed(1).replace('.', ',')} · {property.reviewsCount}{' '}
          {plural(property.reviewsCount, 'відгук', 'відгуки', 'відгуків')}
        </p>

        <nav className={styles.tabs} aria-label="Розділи сторінки">
          {tabs.map((tab) => (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              className={tab.id === activeTab ? `${styles.tab} ${styles.tabActive}` : styles.tab}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </a>
          ))}
        </nav>

        <section id="about" className={styles.about}>
          <div className={styles.mainPhoto} style={background}>
            {mainPhoto && <img src={mainPhoto} alt={property.name} />}
          </div>
          {thumbs.length > 0 && (
            <div className={styles.thumbs}>
              {thumbs.map((url) => (
                <img key={url} src={url} alt="" />
              ))}
            </div>
          )}
          <div className={styles.description}>
            <p>{property.description}</p>
            <ul className={styles.facts}>
              {facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="amenities" className={styles.section}>
          <h2 className={styles.heading}>Зручності</h2>
          {property.amenities.length > 0 ? (
            <ul className={styles.amenities}>
              {property.amenities.map((name) => (
                <li key={name} className={styles.pill}>
                  {name}
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>Зручності ще не вказані</p>
          )}
        </section>

        <section id="rooms" className={styles.section}>
          <div className={styles.roomsHead}>
            <h2 className={styles.heading}>Доступні номери</h2>
            <div className={styles.controls}>
              <div className={form.field}>
                <label htmlFor="property-dates" className={form.label}>
                  Дати
                </label>
                <DatePicker
                  ref={datePicker}
                  id="property-dates"
                  locale="uk"
                  dateFormat="dd.MM.yyyy"
                  selectsRange
                  startDate={dates[0]}
                  endDate={dates[1]}
                  minDate={new Date()}
                  onChange={(value) => {
                    setDates(value);
                    setHint('');
                  }}
                  placeholderText="Заїзд - виїзд"
                  autoComplete="off"
                  className={form.input}
                  wrapperClassName={form.dateWrapper}
                  popperClassName={form.datePopper}
                />
              </div>
              <div className={form.field}>
                <label htmlFor="property-guests" className={form.label}>
                  Гості
                </label>
                <select
                  id="property-guests"
                  className={`${form.input} ${form.select}`}
                  value={guests}
                  onChange={(event) => setGuests(event.target.value)}
                >
                  {guestOptions.map((count) => (
                    <option key={count} value={count}>
                      {guestsLabel(count)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {hint && <p className={styles.error}>{hint}</p>}

          {property.rooms.map((room, index) => {
            const photo = property.photos[(index + 1) % property.photos.length];
            const problem = getProblem(room);

            return (
              <article key={room.id} className={styles.room}>
                <div className={styles.roomPhoto} style={background}>
                  {photo && <img src={photo} alt="" />}
                </div>
                <div className={styles.roomInfo}>
                  <h3 className={styles.roomName}>
                    {room.name} · {capacityLabel(room.capacity)}
                  </h3>
                  <p className={styles.roomTerms}>
                    {property.freeCancellation ? 'Безкоштовне скасування' : 'Платне скасування'} ·{' '}
                    {formatUah(room.pricePerNight)} за ніч
                  </p>
                  {problem && <p className={styles.problem}>{problem}</p>}
                </div>
                <div className={styles.roomSide}>
                  <p className={styles.price}>
                    {nights > 0
                      ? `${formatUah(room.pricePerNight * nights)} за ${nightsLabel(nights)}`
                      : 'Оберіть дати, щоб побачити ціну'}
                  </p>
                  <button
                    type="button"
                    className={styles.button}
                    disabled={Boolean(problem)}
                    onClick={() => chooseRoom(room)}
                  >
                    {selectedRoom?.id === room.id ? 'Обрано' : 'Обрати номер'}
                  </button>
                </div>
              </article>
            );
          })}

          {selectedRoom && (
            <BookingForm
              key={`${selectedRoom.id}-${checkIn}-${checkOut}`}
              room={selectedRoom}
              checkIn={checkIn}
              checkOut={checkOut}
              guests={guests}
              user={user}
            />
          )}
        </section>

        <section id="reviews" className={styles.section}>
          <h2 className={styles.heading}>Відгуки</h2>
          {reviews.length > 0 ? (
            <div className={styles.reviewsRow}>
              <div className={styles.reviews}>
                {reviews.slice(0, 3).map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
              <Link to={`/property/${id}/reviews`} className={styles.pill}>
                Читати всі
              </Link>
            </div>
          ) : (
            <p className={styles.empty}>Тут з&apos;являться відгуки гостей</p>
          )}
        </section>
      </div>
    </div>
  );
}