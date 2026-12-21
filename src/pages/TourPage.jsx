import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getTourById, TOUR_TYPE_LABELS } from '../api/tours.js';
import { addDays, formatDate, formatPrice } from '../api/tourBookings.js';
import { getServerError } from '../api/errors.js';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './Tours.module.css';

export default function TourPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuth } = useAuth();

  const [tour, setTour] = useState(null);
  const [selectedDateId, setSelectedDateId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let active = true;

    async function loadTour() {
      setLoading(true);
      setError('');
      try {
        const data = await getTourById(id);
        if (!active) return;
        setTour(data);

        const sortedDates = [...(data.dates || [])].sort((a, b) =>
          String(a.departureDate).localeCompare(String(b.departureDate)),
        );
        const firstAvailable = sortedDates.find(
          (d) => d.departureDate >= todayIso && d.availableSeats > 0,
        );
        setSelectedDateId(firstAvailable ? firstAvailable.id : null);
      } catch (err) {
        if (active) setError(getServerError(err, 'Тур не знайдено або він недоступний'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTour();
    return () => {
      active = false;
    };
  }, [id, todayIso]);

  const sortedDates = useMemo(() => {
    return [...(tour?.dates || [])].sort((a, b) =>
      String(a.departureDate).localeCompare(String(b.departureDate)),
    );
  }, [tour]);

  const sortedDays = useMemo(() => {
    return [...(tour?.days || [])].sort((a, b) => a.dayNumber - b.dayNumber);
  }, [tour]);

  const sortedRoute = useMemo(() => {
    return [...(tour?.routePoints || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [tour]);

  const handleBookClick = () => {
    if (!selectedDateId) return;
    navigate(`/booking/tour/${tour.id}?dateId=${selectedDateId}`);
  };

  if (loading) {
    return (
      <section className={`container ${styles.page}`}>
        <p className={styles.subtitle}>Завантаження туру...</p>
      </section>
    );
  }

  if (error || !tour) {
    return (
      <section className={`container ${styles.page}`}>
        <Link to="/search" className={styles.backLink}>
          ← Повернутися до пошуку турів
        </Link>
        <div className={styles.alertError}>{error || 'Тур не знайдено'}</div>
      </section>
    );
  }

  const mainPhoto = tour.photos?.find((p) => p.isMain)?.url || tour.photos?.[0]?.url;

  return (
    <section className={`container ${styles.page}`}>
      <Link to="/search" className={styles.backLink}>
        ← Повернутися до пошуку турів
      </Link>

      <div className={styles.headerRow}>
        <div>
          <div className={styles.metaRow} style={{ marginBottom: 8 }}>
            <span className={styles.badge}>
              {TOUR_TYPE_LABELS[tour.type] || tour.type}
            </span>
            {tour.city?.name && <span>{tour.city.name}</span>}
            <span>Тривалість: {tour.durationDays} дн.</span>
            {Number(tour.rating) > 0 && (
              <span>
                ★ {tour.rating} ({tour.reviewsCount})
              </span>
            )}
          </div>
          <h1 className={styles.title}>{tour.name}</h1>
        </div>
      </div>

      <div className={styles.twoCol}>
        <div>
          {mainPhoto && (
            <div className={styles.box} style={{ padding: 0, overflow: 'hidden' }}>
              <img
                src={mainPhoto}
                alt={tour.name}
                style={{ width: '100%', maxHeight: 340, objectFit: 'cover' }}
              />
            </div>
          )}

          <div className={styles.box}>
            <h2 className={styles.boxTitle}>Опис туру</h2>
            <p style={{ margin: 0 }}>{tour.description}</p>
          </div>

          {sortedDays.length > 0 && (
            <div className={styles.box}>
              <h2 className={styles.boxTitle}>Програма по днях</h2>
              {sortedDays.map((day) => (
                <div key={day.id} className={styles.dayItem}>
                  <strong>
                    День {day.dayNumber}: {day.title}
                  </strong>
                  <p style={{ margin: '4px 0 0', color: 'var(--color-text-muted)' }}>
                    {day.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className={styles.box}>
            <h2 className={styles.boxTitle}>Умови та деталі</h2>
            <p>
              <strong>У вартість входить:</strong> {tour.included}
            </p>
            {tour.notIncluded && (
              <p>
                <strong>Не входить у вартість:</strong> {tour.notIncluded}
              </p>
            )}
            <p>
              <strong>Умови подорожі:</strong> {tour.travelConditions}
            </p>
            <p style={{ marginBottom: 0 }}>
              <strong>Умови скасування:</strong> {tour.cancellationPolicy}
            </p>
          </div>

          {sortedRoute.length > 0 && (
            <div className={styles.box}>
              <h2 className={styles.boxTitle}>Маршрут</h2>
              <ol className={styles.detailsList}>
                {sortedRoute.map((point) => (
                  <li key={point.id}>
                    {point.name} ({point.latitude.toFixed(4)}, {point.longitude.toFixed(4)})
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <aside className={styles.box}>
          <div className={styles.price} style={{ marginBottom: 12 }}>
            {formatPrice(tour.pricePerPerson)}
            <span className={styles.priceSub}>за 1 учасника</span>
          </div>

          <h2 className={styles.boxTitle}>Оберіть дату виїзду</h2>

          {sortedDates.length === 0 ? (
            <p className={styles.subtitle}>Наразі немає запланованих дат виїзду.</p>
          ) : (
            <div className={styles.dateList}>
              {sortedDates.map((d) => {
                const isPast = d.departureDate < todayIso;
                const isSoldOut = d.availableSeats <= 0;
                const disabled = isPast || isSoldOut;
                const isSelected = selectedDateId === d.id;
                const returnDate = addDays(d.departureDate, tour.durationDays);

                return (
                  <button
                    key={d.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedDateId(d.id)}
                    className={`${styles.dateOption} ${
                      isSelected ? styles.dateOptionActive : ''
                    }`}
                  >
                    <div>
                      <strong>
                        {formatDate(d.departureDate)} — {formatDate(returnDate)}
                      </strong>
                      <div className={styles.priceSub}>
                        Вільних місць: {d.availableSeats} з {d.totalSeats}
                      </div>
                    </div>
                    <span
                      className={`${styles.badge} ${
                        disabled ? styles.badgeMuted : styles.badgeSuccess
                      }`}
                    >
                      {isPast ? 'Минула' : isSoldOut ? 'Немає місць' : 'Доступно'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!isAuth ? (
            <>
              <div className={styles.alertInfo}>
                Для оформлення бронювання потрібно увійти в акаунт.
              </div>
              <Link
                to="/login"
                className={styles.button}
                style={{ width: '100%' }}
              >
                Увійти для бронювання
              </Link>
            </>
          ) : (
            <button
              type="button"
              className={styles.button}
              style={{ width: '100%' }}
              disabled={!selectedDateId}
              onClick={handleBookClick}
            >
              Перейти до бронювання
            </button>
          )}
        </aside>
      </div>
    </section>
  );
}