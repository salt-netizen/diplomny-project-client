export function getServerError(error, fallback) {
    if (!error.response || error.response.status >= 500) {
       return 'Сервер недоступний, спробуйте пізніше';
    }
    return error.response.data?.message || fallback;
}