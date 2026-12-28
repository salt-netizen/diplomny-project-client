import api from './client.js';

// /users/me читає лише claim "sub", тому його 401 не повинен завершувати сесію
const ownErrors = { skipAuthLogout: true };

const data = (request) => request.then((res) => res.data);

// Users
export const getMe = () => data(api.get('/users/me', ownErrors));
export const updateMe = (payload) => data(api.put('/users/me', payload, ownErrors));
export const changePassword = (payload) => data(api.put('/users/me/password', payload, ownErrors));
export const deleteMe = () => data(api.delete('/users/me', ownErrors));

// Bookings (житло; тури — у tourBookings.js)
export const getMyBookings = () => data(api.get('/bookings/my'));
export const getBooking = (id) => data(api.get(`/bookings/${id}`));
export const cancelBooking = (id) => data(api.post(`/bookings/${id}/cancel`));

// Favorites
export const getFavorites = () => data(api.get('/favorites'));
export const removeFavoriteProperty = (id) => data(api.delete(`/favorites/properties/${id}`));
export const removeFavoriteTour = (id) => data(api.delete(`/favorites/tours/${id}`));

// Notifications
export const getNotifications = () => data(api.get('/notifications'));
export const deleteNotification = (id) => data(api.delete(`/notifications/${id}`));

// Payments
export const getMyPayments = () => data(api.get('/payments/my'));

// Reviews
export const getReviews = () => data(api.get('/reviews'));
export const createReview = (payload) => data(api.post('/reviews', payload));
export const updateReview = (id, payload) => data(api.put(`/reviews/${id}`, payload));
export const deleteReview = (id) => data(api.delete(`/reviews/${id}`));
