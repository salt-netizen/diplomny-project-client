import { useState } from 'react';
import { createReview, updateReview } from '../../../api/cabinet.js';
import { getServerError } from '../../../api/errors.js';
import styles from './cabinet.module.css';

const subRatings = [
  ['cleanlinessRating', 'Чистота'],
  ['locationRating', 'Розташування'],
  ['staffRating', 'Персонал'],
  ['valueRating', 'Ціна та якість'],
];

// review — редагування; bookingId — новий відгук
export default function ReviewForm({ review, bookingId, onSaved }) {
  const [values, setValues] = useState({
    rating: review?.rating ?? '',
    cleanlinessRating: review?.cleanlinessRating ?? '',
    locationRating: review?.locationRating ?? '',
    staffRating: review?.staffRating ?? '',
    valueRating: review?.valueRating ?? '',
    text: review?.text ?? '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const change = (name) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const text = values.text.trim();
    if (!values.rating || !text) {
      setError('Вкажіть загальну оцінку та текст відгуку');
      return;
    }

    const payload = { rating: Number(values.rating), text };
    subRatings.forEach(([name]) => {
      payload[name] = values[name] ? Number(values[name]) : null;
    });

    setBusy(true);
    setError('');
    try {
      if (review) await updateReview(review.id, payload);
      else await createReview({ ...payload, bookingId });
      onSaved();
    } catch (err) {
      setError(getServerError(err, 'Не вдалося зберегти відгук'));
      setBusy(false);
    }
  };

  const ratingSelect = (name, label, required) => (
    <label key={name} className={styles.field}>
      {label}
      <select className={styles.input} value={values[name]} onChange={change(name)}>
        <option value="">{required ? 'Оберіть оцінку' : 'Без оцінки'}</option>
        {[5, 4, 3, 2, 1].map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      {error && <p className={styles.error}>{error}</p>}
      {ratingSelect('rating', 'Загальна оцінка', true)}
      {subRatings.map(([name, label]) => ratingSelect(name, label))}
      <label className={styles.field}>
        Текст відгуку
        <textarea
          className={styles.input}
          rows={5}
          maxLength={5000}
          value={values.text}
          onChange={change('text')}
        />
      </label>
      <button type="submit" className={styles.button} disabled={busy}>
        {busy ? 'Збереження...' : 'Зберегти відгук'}
      </button>
    </form>
  );
}
