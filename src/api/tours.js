import api from './client.js';

export const TOUR_TYPE_LABELS = {
  Beach: 'Пляжний',
  Excursion: 'Екскурсійний',
  Mountain: 'Гірський',
  Family: 'Сімейний',
};

export async function getCities() {
  const res = await api.get('/catalog/cities');
  return res.data;
}

export async function getTours({ cityId, type } = {}) {
  const params = {};
  if (cityId) params.cityId = cityId;
  if (type) params.type = type;

  const res = await api.get('/tours', { params });
  return res.data;
}

export async function getTourById(id) {
  const res = await api.get(`/tours/${id}`);
  return res.data;
}

export async function getTourDates(id) {
  const res = await api.get(`/tours/${id}/dates`);
  return res.data;
}

export async function getMyTours() {
  const res = await api.get('/tours/my');
  return res.data;
}