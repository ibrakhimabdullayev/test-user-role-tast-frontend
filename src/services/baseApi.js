import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../features/auth/authSlice';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  prepareHeaders: (headers, { getState }) => {
    const { token } = getState().auth;

    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }

    return headers;
  },
});

/**
 * 401 означает, что токен истёк или доступ отозван на стороне сервера.
 * Чистим его здесь — тогда любой компонент, а не только страница логина,
 * корректно отправит пользователя авторизоваться заново.
 */
const baseQueryWithAuth = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    api.dispatch(logout());
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Me', 'User', 'Role'],
  endpoints: () => ({}),
});

/** Достаёт текст ошибки из ответа бэкенда, каким бы он ни пришёл. */
export const getErrorMessage = (error, fallback = 'Что-то пошло не так') => {
  if (!error) return fallback;
  if (typeof error.data?.message === 'string') return error.data.message;
  if (error.status === 'FETCH_ERROR') return 'Сервер недоступен';
  return fallback;
};
