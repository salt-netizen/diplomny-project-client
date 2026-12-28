import { useState } from 'react';
import { Link } from 'react-router-dom';
import Panel from '../../../components/cabinet/Panel.jsx';
import { getFavorites, removeFavoriteProperty, removeFavoriteTour } from '../../../api/cabinet.js';
import { getServerError } from '../../../api/errors.js';
import useLoad from './useLoad.js';
import LoadState from './LoadState.jsx';
import styles from './cabinet.module.css';

function FavoriteCard({ favorite, busy, onRemove }) {
  const [broken, setBroken] = useState(false);
  const isTour = favorite.tourId != null;
  const target = isTour ? favorite.tour : favorite.property;
  const photos = (isTour ? favorite.tour?.photos : favorite.property?.photos) ?? [];
  const photo = photos.find((item) => item?.isMain) ?? photos[0];
  const link = isTour ? `/tour/${favorite.tourId}` : `/property/${favorite.propertyId}`;

  return (
    <li className={styles.card}>
      <div className={styles.photo}>
        {photo?.url && !broken && <img src={photo.url} alt="" onError={() => setBroken(true)} />}
      </div>
      <h3 className={styles.cardTitle}>{target?.name || (isTour ? 'Тур' : 'Житло')}</h3>
      <p className={styles.muted}>
        {isTour ? 'Тур' : 'Житло'}
        {target?.city?.name ? ` · ${target.city.name}` : ''}
      </p>
      <div className={styles.actions}>
        <Link to={link} className={styles.button}>
          Переглянути
        </Link>
        <button type="button" className={styles.secondary} disabled={busy} onClick={onRemove}>
          Видалити
        </button>
      </div>
    </li>
  );
}

export default function Favorites() {
  const { data, loading, error, reload } = useLoad(getFavorites, 'Не вдалося завантажити обране');
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const remove = async (favorite) => {
    setBusyId(favorite.id);
    setActionError('');
    try {
      if (favorite.tourId != null) await removeFavoriteTour(favorite.tourId);
      else await removeFavoriteProperty(favorite.propertyId);
      reload();
    } catch (err) {
      setActionError(getServerError(err, 'Не вдалося видалити з обраного'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Panel title="Обране">
      {actionError && <p className={styles.error}>{actionError}</p>}
      <LoadState loading={loading} error={error} onRetry={reload} />
      {!loading && data?.length === 0 && (
        <p className={styles.empty}>В обраному поки нічого немає</p>
      )}
      {!loading && (
        <ul className={`${styles.list} ${styles.grid}`}>
          {data?.map((favorite) => (
            <FavoriteCard
              key={favorite.id}
              favorite={favorite}
              busy={busyId === favorite.id}
              onRemove={() => remove(favorite)}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}
