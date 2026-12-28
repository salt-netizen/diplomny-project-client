
import api from './client.js';

const delay = (ms = 250) =>
  new Promise((resolve) => setTimeout(resolve, ms));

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

  const diff =
    (new Date(checkOut) - new Date(checkIn)) / 86400000;

  return diff > 0 ? Math.round(diff) : 0;
}

// Тимчасові дані для рекомендацій
const properties = [
  {
    id: 1,
    name: 'Готель Софія',
    cityId: 1,
    cityName: 'Київ',
    address: 'вул. Володимирська, 24',
    rating: 4.8,
    reviewsCount: 214,
    freeCancellation: true,
    description:
      'Затишний готель за кілька кроків від Софійського собору. Сніданок у вартості, швидкий інтернет, тиха внутрішня територія',
    amenities: ['Wi-Fi', 'Сніданок', 'Кондиціонер', 'Паркінг', 'Тихі години'],
    rooms: [
      { id: 101, name: 'Стандарт', capacity: 2, pricePerNight: 1800 },
      { id: 102, name: 'Покращений', capacity: 3, pricePerNight: 2400 },
      { id: 103, name: 'Сімейний люкс', capacity: 5, pricePerNight: 3600 },
    ],
  },
  {
    id: 2,
    name: 'Апартаменти Поділ',
    cityId: 1,
    cityName: 'Київ',
    address: 'вул. Сагайдачного, 12',
    rating: 4.6,
    reviewsCount: 98,
    freeCancellation: false,
    description:
      'Світлі апартаменти в історичному районі з повністю обладнаною кухнею та балконом з видом на двір',
    amenities: ['Wi-Fi', 'Кухня', 'Пральна машина', 'Балкон'],
    rooms: [
      { id: 201, name: 'Студія', capacity: 2, pricePerNight: 1500 },
      { id: 202, name: 'Двокімнатні', capacity: 4, pricePerNight: 2300 },
    ],
  },
  {
    id: 3,
    name: 'Готель Ринок',
    cityId: 2,
    cityName: 'Львів',
    address: 'пл. Ринок, 14',
    rating: 4.9,
    reviewsCount: 321,
    freeCancellation: true,
    description:
      "Готель у серці старого Львова в кам'яниці з історією. Вікна виходять на площу, поруч кав'ярні та музеї",
    amenities: ['Wi-Fi', 'Сніданок', 'Кондиціонер', 'Трансфер', 'Лобі-бар'],
    rooms: [
      { id: 301, name: 'Стандарт', capacity: 2, pricePerNight: 2100 },
      { id: 302, name: 'Делюкс з видом на площу', capacity: 3, pricePerNight: 3200 },
    ],
  },
  {
    id: 4,
    name: 'Апартаменти Старе місто',
    cityId: 2,
    cityName: 'Львів',
    address: 'вул. Вірменська, 8',
    rating: 4.5,
    reviewsCount: 67,
    freeCancellation: true,
    description:
      'Квартира в тихому дворику недалеко від центру. Підходить для компанії друзів або сім’ї',
    amenities: ['Wi-Fi', 'Кухня', 'Опалення', 'Дитяче ліжко'],
    rooms: [
      { id: 401, name: 'Апартаменти', capacity: 5, pricePerNight: 2700 },
    ],
  },
  {
    id: 5,
    name: 'Готель Приморський',
    cityId: 3,
    cityName: 'Одеса',
    address: 'Приморський бульвар, 5',
    rating: 4.7,
    reviewsCount: 189,
    freeCancellation: true,
    description:
      'Готель на Приморському бульварі з видом на порт. Через дорогу Потьомкінські сходи та Оперний театр',
    amenities: ['Wi-Fi', 'Сніданок', 'Кондиціонер', 'Тераса', 'Паркінг'],
    rooms: [
      { id: 501, name: 'Стандарт', capacity: 2, pricePerNight: 2000 },
      { id: 502, name: 'Номер з видом на море', capacity: 3, pricePerNight: 3000 },
    ],
  },
  {
    id: 6,
    name: 'Готель Буковина',
    cityId: 4,
    cityName: 'Чернівці',
    address: 'вул. Університетська, 15',
    rating: 4.6,
    reviewsCount: 74,
    freeCancellation: false,
    description:
      'Невеликий готель біля університету. Спокійні вулиці, традиційна кухня в ресторані на першому поверсі',
    amenities: ['Wi-Fi', 'Ресторан', 'Опалення', 'Тихі години'],
    rooms: [
      { id: 601, name: 'Стандарт', capacity: 2, pricePerNight: 1300 },
      { id: 602, name: 'Сімейний', capacity: 4, pricePerNight: 2100 },
    ],
  },
  {
    id: 7,
    name: 'Шале Карпати',
    cityId: 6,
    cityName: 'Поляниця',
    address: 'вул. Лісова, 3',
    rating: 4.9,
    reviewsCount: 143,
    freeCancellation: true,
    description:
      'Дерев’яне шале біля підйомників. Камін, сауна, великий стіл для компанії та вид на гори з кожного вікна',
    amenities: ['Wi-Fi', 'Сауна', 'Камін', 'Паркінг', 'Лижна кімната'],
    rooms: [
      { id: 701, name: 'Шале на 4 особи', capacity: 4, pricePerNight: 4200 },
      { id: 702, name: 'Шале на 8 осіб', capacity: 8, pricePerNight: 7200 },
    ],
  },
];

function toSummary(property) {
  return {
    id: property.id,
    name: property.name,
    cityId: property.cityId,
    cityName: property.cityName,
    mainPhoto: null,
    rating: property.rating,
    reviewsCount: property.reviewsCount,
    freeCancellation: property.freeCancellation,
    minPricePerNight: Math.min(
      ...property.rooms.map((room) => room.pricePerNight)
    ),
  };
}

export async function getProperties({
  cityId,
  query,
  guests,
} = {}) {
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

export async function getRecommendedProperties() {
  await delay();

  return [...properties]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6)
    .map(toSummary);
}

export async function getPropertyById(id) {
  const response = await api.get(`/properties/${id}`);
  const property = response.data;

  return {
    id: property.id,
    name: property.name,
    type: property.type,
    cityId: property.cityId,
    cityName: property.city,
    country: property.country,
    address: property.address,
    description: property.description || '',
    rating: Number(property.rating) || 0,
    reviewsCount: Number(property.reviewsCount) || 0,
    freeCancellation: property.freeCancellation,
    cancellationPolicy: property.cancellationPolicy,
    childrenAllowed: property.childrenAllowed,
    petsAllowed: property.petsAllowed,
    smokingAllowed: property.smokingAllowed,
    mainPhoto:
      property.photos?.find((photo) => photo.isMain)?.url ||
      property.photos?.[0]?.url ||
      null,
    amenities: (property.amenities || []).map((item) =>
      typeof item === 'string' ? item : item.name
    ),
    rooms: (property.rooms || []).map((room) => ({
      id: room.id,
      name: room.name,
      capacity: Number(room.capacity),
      pricePerNight: Number(room.pricePerNight),
      quantity: Number(room.quantity) || 1,
      blockedDates: room.blockedDates || [],
    })),
  };
}

// СПРАВЖНЄ СТВОРЕННЯ БРОНЮВАННЯ ЧЕРЕЗ BACKEND
export async function createPropertyBooking({
  roomId,
  checkIn,
  checkOut,
  guests,
  guestFirstName,
  guestLastName,
  guestEmail,
  guestPhone,
  wishes,
  propertyName,
  roomName,
  pricePerNight,
}) {
  const nights = countNights(checkIn, checkOut);

  if (!roomId || !nights) {
    throw new Error('Перевірте номер та дати бронювання');
  }

  const payload = {
    roomId: Number(roomId),
    dateFrom: checkIn,
    dateTo: checkOut,
    guestsCount: Number(guests),
    guestFirstName: guestFirstName.trim(),
    guestLastName: guestLastName.trim(),
    guestEmail: guestEmail.trim(),
    guestPhone: guestPhone.trim(),
    wishes: wishes?.trim() || null,
  };

  const response = await api.post('/bookings', payload);

  const data = response.data?.booking || response.data || {};

  return {
    ...data,
    id: data.id ?? data.bookingId,
    propertyName: data.propertyName || propertyName,
    roomName: data.roomName || roomName,
    checkIn: data.checkIn || data.dateFrom || checkIn,
    checkOut: data.checkOut || data.dateTo || checkOut,
    nights: Number(data.nights) || nights,
    totalPrice:
      Number(data.totalPrice) ||
      nights * Number(pricePerNight || 0),
  };
}
