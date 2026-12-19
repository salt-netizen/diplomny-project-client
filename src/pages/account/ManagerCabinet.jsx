import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import CabinetLayout from '../../components/cabinet/CabinetLayout.jsx';
import Panel from '../../components/cabinet/Panel.jsx';
import StatCard from '../../components/cabinet/StatCard.jsx';
import InfoRow from '../../components/cabinet/InfoRow.jsx';
import { getMyTours, getTourById } from '../../api/tours.js';
import {
  BOOKING_STATUS_LABELS,
  formatDate,
  formatPrice,
  getTourBookingsByDate,
} from '../../api/tourBookings.js';
import { getServerError } from '../../api/errors.js';
import styles from './RoleCabinet.module.css';
import tourStyles from '../Tours.module.css';

const menu = [
  { to: '/manager', label: 'Огляд', end: true },
  { to: '/manager/properties', label: "Об'єкти компанії" },
  { to: '/manager/bookings', label: 'Бронювання турів' },
  { to: '/manager/team', label: 'Команда' },
  { to: '/manager/analytics', label: 'Аналітика' },
  { to: '/manager/reports', label: 'Звіти' },
  { to: '/manager/settings', label: 'Налаштування' },
];

const mobileMenu = [
  { to: '/manager', label: 'Огляд', end: true },
  { to: '/manager/bookings', label: 'Бронювання' },
  { to: '/manager/properties', label: "Об'єкти" },
  { to: '/manager/reports', label: 'Звіти' },
];

const sections = {
  properties: {
    title: "Об'єкти компанії",
    text: "Тут буде керування об'єктами та турами компанії",
  },
  bookings: {
    title: 'Бронювання за датою туру',
  },
  team: {
    title: 'Команда',
    text: 'Тут буде керування ролями та доступом співробітників',
  },
  analytics: {
    title: 'Аналітика',
    text: 'Тут буде аналітика бронювань, заповнюваності та доходів',
  },
  reports: {
    title: 'Звіти',
    text: "Тут будуть операційні звіти за об'єктами компанії",
  },
  settings: {
    title: 'Налаштування',
    text: 'Тут будуть налаштування кабінету менеджера та сповіщень',
  },
};

const management = [
  {
    id: 1,
    title: 'Бронювання за датами турів',
    mobileText: 'Список клієнтів та учасників',
    linkLabel: 'Переглянути бронювання',
    mobileAction: 'Відкрити',
    to: '/manager/bookings',
  },
  {
    id: 2,
    title: "Звіти за об'єктами",
    mobileText: 'Операційні показники',
    linkLabel: 'Відкрити розділ',
    mobileAction: 'Відкрити',
    to: '/manager/reports',
  },
  {
    id: 3,
    title: 'Аналітика бронювань',
    mobileText: 'Заповнюваність і дохід',
    linkLabel: 'Перейти до списку',
    mobileAction: 'Переглянути',
    to: '/manager/analytics',
  },
];

function Overview({ toursCount }) {
  return (
    <>
      <div className={styles.stats}>
        <StatCard label="Тури компанії" value={toursCount} />
        <StatCard label="Співробітники" value={1} />
        <StatCard label="Доступ за роллю" value="Активний" />
      </div>

      <Panel title="Керування компанією" className={styles.desktopPanel}>
        <div className={styles.cards}>
          {management.map((item) => (
            <Link key={item.id} to={item.to} className={styles.card}>
              <span className={styles.cardTitle}>{item.title}</span>
              <span className={styles.cardLink}>{item.linkLabel}</span>
            </Link>
          ))}
        </div>
      </Panel>

      <Panel title="Управління компанією" className={styles.mobilePanel}>
        {management.map((item) => (
          <InfoRow
            key={item.id}
            title={item.title}
            text={item.mobileText}
            action={item.mobileAction}
            to={item.to}
          />
        ))}
      </Panel>
    </>
  );
}

function ManagerBookingsSection({ tours, toursLoading, toursError }) {
  const [selectedTourId, setSelectedTourId] = useState('');
  const [dates, setDates] = useState([]);
  const [selectedDateId, setSelectedDateId] = useState('');
  const [bookings, setBookings] = useState([]);

  const [datesLoading, setDatesLoading] = useState(false);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [error, setError] = useState('');

  const activeTourId = selectedTourId || (tours[0] ? String(tours[0].id) : '');

  useEffect(() => {
    if (!activeTourId) return;
    let active = true;

    async function loadDates() {
      setDatesLoading(true);
      setError('');
      setBookings([]);
      try {
        const tour = await getTourById(activeTourId);
        if (!active) return;
        const sorted = [...(tour.dates || [])].sort((a, b) =>
          String(a.departureDate).localeCompare(String(b.departureDate)),
        );
        setDates(sorted);
        setSelectedDateId(sorted[0] ? String(sorted[0].id) : '');
      } catch (err) {
        if (active) setError(getServerError(err, 'Не вдалося завантажити дати туру'));
      } finally {
        if (active) setDatesLoading(false);
      }
    }

    loadDates();
    return () => {
      active = false;
    };
  }, [activeTourId]);

  useEffect(() => {
    if (!selectedDateId) return;
    let active = true;

    async function loadBookings() {
      setBookingsLoading(true);
      setError('');
      try {
        const data = await getTourBookingsByDate(selectedDateId);
        if (active) setBookings(data);
      } catch (err) {
        if (active) {
          if (err.response?.status === 403) {
            setError('Немає доступу до перегляду бронювань цієї дати туру (403 Forbidden).');
          } else {
            setError(getServerError(err, 'Не вдалося завантажити бронювання за датою'));
          }
        }
      } finally {
        if (active) setBookingsLoading(false);
      }
    }

    loadBookings();
    return () => {
      active = false;
    };
  }, [selectedDateId]);

  const selectedDate = useMemo(
    () => dates.find((d) => String(d.id) === String(selectedDateId)) || null,
    [dates, selectedDateId],
  );

  return (
    <Panel title="Бронювання за датою туру">
      {toursError && <div className={tourStyles.alertError}>{toursError}</div>}
      {error && <div className={tourStyles.alertError}>{error}</div>}

      {toursLoading ? (
        <p className={styles.empty}>Завантаження ваших турів...</p>
      ) : tours.length === 0 ? (
        <div className={tourStyles.empty}>
          За вашим акаунтом менеджера ще не закріплено жодного туру.
        </div>
      ) : (
        <>
          <div className={tourStyles.formGrid} style={{ marginBottom: 16 }}>
            <div className={tourStyles.field}>
              <label htmlFor="mgr-tour" className={tourStyles.label}>
                Оберіть тур
              </label>
              <select
                id="mgr-tour"
                className={tourStyles.select}
                value={activeTourId}
                onChange={(e) => {
                  setSelectedTourId(e.target.value);
                  setSelectedDateId('');
                }}
              >
                {tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.city?.name || `ID #${t.id}`})
                  </option>
                ))}
              </select>
            </div>

            <div className={tourStyles.field}>
              <label htmlFor="mgr-date" className={tourStyles.label}>
                Дата виїзду (GET /api/tour-bookings/by-date/{'{tourDateId}'})
              </label>
              <select
                id="mgr-date"
                className={tourStyles.select}
                disabled={datesLoading || dates.length === 0}
                value={selectedDateId}
                onChange={(e) => setSelectedDateId(e.target.value)}
              >
                {dates.length === 0 ? (
                  <option value="">Немає дат виїзду</option>
                ) : (
                  dates.map((d) => (
                    <option key={d.id} value={d.id}>
                      {formatDate(d.departureDate)} — вільно {d.availableSeats} з{' '}
                      {d.totalSeats} (ID: {d.id})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {selectedDate && (
            <div className={tourStyles.alertInfo}>
              Обрана дата: <strong>{formatDate(selectedDate.departureDate)}</strong> ·
              Зайнято місць:{' '}
              <strong>
                {selectedDate.totalSeats - selectedDate.availableSeats} з{' '}
                {selectedDate.totalSeats}
              </strong>{' '}
              · Залишилось вільних: <strong>{selectedDate.availableSeats}</strong>
            </div>
          )}

          {bookingsLoading ? (
            <p className={styles.empty}>Завантаження бронювань...</p>
          ) : !selectedDateId ? (
            <div className={tourStyles.empty}>Оберіть дату виїзду, щоб побачити бронювання.</div>
          ) : bookings.length === 0 ? (
            <div className={tourStyles.empty}>На обрану дату ще немає бронювань.</div>
          ) : (
            <div className={tourStyles.bookingList}>
              {bookings.map((b) => (
                <div key={b.id} className={tourStyles.bookingItem}>
                  <div className={tourStyles.bookingHead}>
                    <div>
                      <strong>{b.number}</strong> · {b.guestFirstName} {b.guestLastName}
                      <div className={tourStyles.priceSub}>
                        {b.guestEmail} · {b.guestPhone}
                      </div>
                    </div>
                    <span
                      className={`${tourStyles.badge} ${
                        b.status === 'Cancelled' || b.status === 'Rejected'
                          ? tourStyles.badgeDanger
                          : tourStyles.badgeSuccess
                      }`}
                    >
                      {BOOKING_STATUS_LABELS[b.status] || b.status}
                    </span>
                  </div>

                  <div className={tourStyles.metaRow}>
                    <span>Учасників: {b.guestsCount}</span>
                    <span>·</span>
                    <strong>{formatPrice(b.totalPrice)}</strong>
                    {b.client?.email && (
                      <>
                        <span>·</span>
                        <span>Акаунт клієнта: {b.client.email}</span>
                      </>
                    )}
                  </div>

                  {b.wishes && (
                    <p style={{ margin: '8px 0 0', fontSize: 14 }}>
                      <strong>Побажання:</strong> {b.wishes}
                    </p>
                  )}

                  {b.participants?.length > 0 && (
                    <div className={tourStyles.detailsBox}>
                      <strong>Список учасників:</strong>
                      <ul className={tourStyles.detailsList}>
                        {b.participants.map((p) => (
                          <li key={p.id}>
                            {p.firstName} {p.lastName} — нар. {formatDate(p.birthDate)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Panel>
  );
}

export default function ManagerCabinet() {
  const { user } = useAuth();
  const { section } = useParams();
  const current = sections[section];

  const [tours, setTours] = useState([]);
  const [toursLoading, setToursLoading] = useState(true);
  const [toursError, setToursError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadMyTours() {
      setToursLoading(true);
      setToursError('');
      try {
        const data = await getMyTours();
        if (active) setTours(data);
      } catch (err) {
        if (active) setToursError(getServerError(err, 'Не вдалося завантажити тури компанії'));
      } finally {
        if (active) setToursLoading(false);
      }
    }

    loadMyTours();
    return () => {
      active = false;
    };
  }, []);

  if (section && !current) return <Navigate to="/manager" replace />;

  return (
    <CabinetLayout
      title="Панель менеджера компанії"
      subtitle="Операційне управління турами та бронюваннями компанії."
      badge={user?.role === 'Admin' ? 'Адміністратор' : 'Менеджер туроператора'}
      name={user?.firstName || user?.email || 'Менеджер компанії'}
      caption="Командний доступ"
      menu={menu}
      mobileMenu={mobileMenu}
    >
      {section === 'bookings' ? (
        <ManagerBookingsSection
          tours={tours}
          toursLoading={toursLoading}
          toursError={toursError}
        />
      ) : current ? (
        <Panel title={current.title}>
          <p className={styles.empty}>{current.text}</p>
        </Panel>
      ) : (
        <Overview toursCount={tours.length} />
      )}
    </CabinetLayout>
  );
}