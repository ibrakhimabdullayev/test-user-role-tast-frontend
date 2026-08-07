import { Spin } from 'antd';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';

const FullScreenSpin = () => (
  <div
    style={{
      minHeight: '100dvh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Spin size="large" tip="Загрузка профиля…" />
  </div>
);

/**
 * Пропускает дальше только с валидным токеном и загруженным профилем.
 *
 * Путь, на который пользователь пытался попасть, сохраняется в state —
 * после логина его возвращают именно туда.
 */
export const RequireAuth = () => {
  const { token, user, isLoading, isError } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isLoading || (!user && !isError)) {
    return <FullScreenSpin />;
  }

  // Профиль не загрузился: токен уже сброшен в baseQuery, отправляем на вход.
  if (isError || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};
