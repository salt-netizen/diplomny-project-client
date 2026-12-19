import api from './client.js';

export const BOOKING_STATUS_LABELS = {
  Created: 'Створено',
  Paid: 'Оплачено',
  Confirmed: 'Підтверджено',
  Completed: 'Завершено',
  Cancelled: 'Скасовано',
  Rejected: 'Відхилено',
};

export function formatDate(value) {
  if (!value) return '—';
  const [year, month, day] = String(value).slice(0, 10).split('-');
  if (!year || !month || !day) return value;
  return `${day}.${month}.${year}`;
}

export function formatPrice(value) {
  return `${Number(value || 0).toLocaleString('uk-UA')} грн`;
}

export function addDays(dateStr, days) {
  if (!dateStr || !days) return '';
  const date = new Date(`${String(dateStr).slice(0, 10)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + Number(days));
  return date.toISOString().slice(0, 10);
}

export async function createTourBooking(payload) {
  const res = await api.post('/tour-bookings', payload);
  return res.data;
}

export async function getMyTourBookings() {
  const res = await api.get('/tour-bookings/my');
  return res.data;
}

export async function getTourBookingById(id) {
  const res = await api.get(`/tour-bookings/${id}`);
  return res.data;
}

export async function cancelTourBooking(id, reason) {
  const res = await api.post(`/tour-bookings/${id}/cancel`, {
    reason: reason?.trim() || null,
  });
  return res.data;
}

export async function getTourBookingsByDate(tourDateId) {
  const res = await api.get(`/tour-bookings/by-date/${tourDateId}`);
  return res.data;
}