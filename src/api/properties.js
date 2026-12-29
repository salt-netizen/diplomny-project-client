import api from './client.js';

const gradients = [
  'linear-gradient(135deg, #7aa7d9, #e7b5d0)',
  'linear-gradient(135deg, #54b7c4, #e6deba)',
  'linear-gradient(135deg, #8b8ad1, #f2c1b6)',
  'linear-gradient(135deg, #5f9ea0, #b7d7c7)',
];

export function getPlaceholderGradient(id) {
  return gradients[Number(id) % gradients.length];
}

export function countNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const diff = (new Date(checkOut) - new Date(checkIn)) / 86400000;
  return diff > 0 ? Math.round(diff) : 0;
}

export function plural(count, one, few, many) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo > 10 && lastTwo < 20) return many;
  if (last === 1) return one;
  if (last > 1 && last < 5) return few;
  return many;
}

export function formatUah(value) {
  return `UAH ${Number(value).toLocaleString('uk-UA')}`;
}

function withoutDot(text) {
  return (text || '').trim().replace(/\.$/, '');
}

export async function getProperties({ cityId, query, guests } = {}) {
  const params = {};
  if (cityId) params.cityId = cityId;
  if (query?.trim()) params.search = query.trim();
  if (guests) params.guests = guests;

  const response = await api.get('/properties', { params });

  return response.data.map((property) => ({
    id: property.id,
    name: property.name,
    type: property.type,
    cityId: property.cityId,
    cityName: property.city,
    country: property.country,
    address: property.address,
    description: property.description,
    rating: Number(property.rating) || 0,
    reviewsCount: Number(property.reviewsCount) || 0,
    freeCancellation: property.freeCancellation,
    childrenAllowed: property.childrenAllowed,
    petsAllowed: property.petsAllowed,
    smokingAllowed: property.smokingAllowed,
    mainPhoto: property.mainPhoto || null,
    minPricePerNight: Number(property.minPrice) || 0,
    amenities: property.amenities || [],
  }));
}

export async function getPropertyById(id) {
  const response = await api.get(`/properties/${id}`);
  const property = response.data;
  const photos = [...(property.photos || [])].sort((a, b) => Number(b.isMain) - Number(a.isMain));

  return {
    id: property.id,
    name: property.name,
    type: property.type,
    cityId: property.cityId,
    cityName: property.city,
    country: property.country,
    address: property.address,
    description: withoutDot(property.description),
    rating: Number(property.rating) || 0,
    reviewsCount: Number(property.reviewsCount) || 0,
    checkInTime: (property.checkInTime || '').slice(0, 5),
    checkOutTime: (property.checkOutTime || '').slice(0, 5),
    freeCancellation: property.freeCancellation,
    childrenAllowed: property.childrenAllowed,
    petsAllowed: property.petsAllowed,
    smokingAllowed: property.smokingAllowed,
    photos: photos.map((photo) => photo.url),
    amenities: (property.amenities || []).map((item) =>
      typeof item === 'string' ? item : item.name,
    ),
    rooms: (property.rooms || []).map((room) => ({
      id: room.id,
      name: room.name,
      capacity: Number(room.capacity),
      pricePerNight: Number(room.pricePerNight),
      blockedDates: room.blockedDates || [],
    })),
  };
}

export async function getPropertyReviews(propertyId) {
  const response = await api.get('/reviews', { params: { propertyId } });
  return response.data;
}

export async function createPropertyBooking({ roomId, checkIn, checkOut, guests, ...guest }) {
  const response = await api.post('/bookings', {
    roomId: Number(roomId),
    dateFrom: checkIn,
    dateTo: checkOut,
    guestsCount: Number(guests),
    guestFirstName: guest.firstName.trim(),
    guestLastName: guest.lastName.trim(),
    guestEmail: guest.email.trim(),
    guestPhone: guest.phone.trim(),
    wishes: guest.wishes.trim() || null,
  });

  return response.data;
}