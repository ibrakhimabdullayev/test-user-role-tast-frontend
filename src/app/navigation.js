import {
  CreditCardOutlined,
  FileTextOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';

/**
 * Единый источник правды для меню и для стартовой страницы.
 *
 * Пункт без `permission` виден всем авторизованным. Остальные фильтруются
 * по правам — раздел, к которому нет доступа, в меню вообще не появляется.
 * Это только удобство интерфейса: сами маршруты защищены отдельно.
 */
export const NAV_ITEMS = [
  {
    key: '/users',
    label: 'Пользователи',
    icon: TeamOutlined,
    permission: 'users.read',
  },
  {
    key: '/payments',
    label: 'Платежи',
    icon: CreditCardOutlined,
    permission: 'payments.read',
  },
  {
    key: '/reports',
    label: 'Отчёты',
    icon: FileTextOutlined,
    permission: 'reports.read',
  },
  {
    key: '/profile',
    label: 'Мой профиль',
    icon: UserOutlined,
  },
];

/** Первый доступный пользователю раздел — туда ведём после логина. */
export const resolveLandingPath = (permissions = []) => {
  const item = NAV_ITEMS.find(
    ({ permission }) => !permission || permissions.includes(permission),
  );

  return item?.key ?? '/profile';
};
