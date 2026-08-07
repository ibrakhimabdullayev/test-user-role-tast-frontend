import { Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { ForbiddenPage } from '../pages/ForbiddenPage';

/**
 * Ограничение маршрута по праву. Вместо редиректа показываем 403 —
 * так пользователю понятно, что страница существует, но закрыта для него.
 *
 * Дублирует серверную проверку: бэкенд всё равно ответит 403,
 * даже если кто-то подменит состояние в браузере.
 */
export const RequirePermission = ({ permission }) => {
  const { hasPermission } = useAuth();

  if (!hasPermission(permission)) {
    return <ForbiddenPage requiredPermission={permission} />;
  }

  return <Outlet />;
};
