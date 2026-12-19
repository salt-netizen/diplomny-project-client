export function getServerError(error, fallback) {
  if (!error.response) {
    return 'Сервер недоступний, спробуйте пізніше';
  }
  const message = error.response.data?.message;
  if (message) {
    return message.replace(/\.+$/, '');
  }
  if (error.response.status >= 500) {
    return 'Сервер недоступний, спробуйте пізніше';
  }
  return fallback;
}
