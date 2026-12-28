import { format } from 'date-fns';
import { getMyBookings } from '../../../api/cabinet.js';
import { getMyTourBookings } from '../../../api/tourBookings.js';

const fromProperty = (item) => ({
  key: `property-${item.id}`,
  kind: 'property',
  id: item.id,
  number: item.number,
  title: item.propertyName || `Житло #${item.propertyId}`,
  subtitle: item.roomName,
  link: item.propertyId ? `/property/${item.propertyId}` : null,
  dateFrom: item.dateFrom,
  dateTo: item.dateTo,
  guests: item.guestsCount,
  total: item.totalPrice,
  status: item.status,
});

const fromTour = (item) => {
  const tourId = item.tourDate?.tour?.id;
  return {
    key: `tour-${item.id}`,
    kind: 'tour',
    id: item.id,
    number: item.number,
    title: item.tourDate?.tour?.name || `Тур #${item.tourDateId}`,
    subtitle: 'Тур',
    link: tourId ? `/tour/${tourId}` : null,
    dateFrom: item.dateFrom,
    dateTo: item.dateTo,
    guests: item.guestsCount,
    total: item.totalPrice,
    status: item.status,
  };
};

// Житло й тури вантажаться незалежно: збій одного джерела не ховає інше
export async function loadAllBookings() {
  const [property, tours] = await Promise.allSettled([getMyBookings(), getMyTourBookings()]);

  if (property.status === 'rejected' && tours.status === 'rejected') throw property.reason;

  const items = [
    ...(property.status === 'fulfilled'
      ? property.value.filter((item) => item.type === 'Property').map(fromProperty)
      : []),
    ...(tours.status === 'fulfilled' ? tours.value.map(fromTour) : []),
  ];

  let warning = '';
  if (property.status === 'rejected') warning = 'Не вдалося завантажити бронювання житла';
  if (tours.status === 'rejected') warning = 'Не вдалося завантажити бронювання турів';

  return { items, warning };
}

export function getCategory(booking) {
  if (booking.status === 'Cancelled' || booking.status === 'Rejected') return 'cancelled';

  const today = format(new Date(), 'yyyy-MM-dd');
  if (booking.status === 'Completed' || booking.dateTo < today) return 'past';

  return 'upcoming';
}

export const byDate = (a, b) => a.dateFrom.localeCompare(b.dateFrom);
