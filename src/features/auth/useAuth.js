import { useCallback, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useGetMeQuery } from '../../services/authApi';
import { selectToken } from './authSlice';

/**
 * Текущий пользователь и проверка прав.
 *
 * Профиль всегда приходит с сервера: клиент не решает, что ему разрешено,
 * а лишь отражает ответ бэкенда.
 */
export const useAuth = () => {
  const token = useSelector(selectToken);

  const {
    data: user,
    isLoading,
    isFetching,
    isError,
  } = useGetMeQuery(undefined, { skip: !token });

  const permissions = useMemo(() => user?.permissions ?? [], [user]);

  const hasPermission = useCallback(
    (permission) => !permission || permissions.includes(permission),
    [permissions],
  );

  return {
    token,
    user,
    permissions,
    hasPermission,
    isAuthenticated: Boolean(token && user),
    isLoading: Boolean(token) && (isLoading || (isFetching && !user)),
    isError,
  };
};
