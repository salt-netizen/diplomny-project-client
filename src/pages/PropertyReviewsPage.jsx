import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPropertyById, getPropertyReviews } from '../api/properties.js';
import { getServerError } from '../api/errors.js';
import ReviewCard from '../components/property/ReviewCard.jsx';
import styles from './PropertyReviewsPage.module.css';

export default function PropertyReviewsPage() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([getPropertyById(id), getPropertyReviews(id)])
      .then(([data, list]) => {
        if (!active) return;
        setProperty(data);
        setReviews(list);
      })
      .catch((err) => {
        if (active) setError(getServerError(err, 'Не вдалося завантажити відгуки'));
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="container">
      <div className={styles.content}>
        <Link to={`/property/${id}`} className={styles.back}>
          <span className={styles.arrow}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 12H4M10 6l-6 6 6 6" />
            </svg>
          </span>
          До помешкання
        </Link>

        {error && <p className={styles.error}>{error}</p>}
        {!property && !error && <p className={styles.note}>Завантаження</p>}

        {property && (
          <>
            <h1 className={styles.title}>{property.name}</h1>
            <p className={styles.note}>
              Середня оцінка: {property.rating.toFixed(1).replace('.', ',')}
            </p>

            {reviews.length > 0 ? (
              <ul className={styles.list}>
                {reviews.map((review) => (
                  <li key={review.id} className={styles.item}>
                    <ReviewCard review={review} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>Тут з&apos;являться відгуки гостей</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}