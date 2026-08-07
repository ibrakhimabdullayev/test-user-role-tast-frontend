import { LogoutOutlined, MenuOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { Avatar, Button, Drawer, Dropdown, Grid, Layout, Menu, Space, Typography, theme } from 'antd';
import { createElement, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '../app/navigation';
import { logout } from '../features/auth/authSlice';
import { useAuth } from '../features/auth/useAuth';
import { baseApi } from '../services/baseApi';

const { Header, Sider, Content } = Layout;

const SIDER_WIDTH = 220;

export const MainLayout = () => {
  const { user, hasPermission } = useAuth();
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // md — граница между «меню в боковой панели» и «меню в выдвижной шторке».
  const isMobile = !screens.md;

  const menuItems = useMemo(
    () =>
      NAV_ITEMS.filter(({ permission }) => hasPermission(permission)).map(
        ({ key, label, icon }) => ({
          key,
          label,
          icon: createElement(icon),
        }),
      ),
    [hasPermission],
  );

  // Подсвечиваем раздел и на вложенных маршрутах вроде /users/12/edit.
  const selectedKeys = useMemo(() => {
    const match = NAV_ITEMS.map(({ key }) => key)
      .filter((key) => location.pathname === key || location.pathname.startsWith(`${key}/`))
      .sort((a, b) => b.length - a.length);

    return match.slice(0, 1);
  }, [location.pathname]);

  const handleNavigate = ({ key }) => {
    navigate(key);
    setDrawerOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    // Чистим кэш RTK Query, иначе данные прошлого пользователя мелькнут
    // у следующего, кто войдёт в этой же вкладке.
    dispatch(baseApi.util.resetApiState());
    navigate('/login', { replace: true });
  };

  const brand = (
    <Space style={{ padding: '0 16px', height: 56 }} align="center">
      <SafetyCertificateOutlined style={{ fontSize: 20, color: token.colorPrimary }} />
      {!collapsed || isMobile ? (
        <Typography.Text strong style={{ whiteSpace: 'nowrap' }}>
          Доступы
        </Typography.Text>
      ) : null}
    </Space>
  );

  const menu = (
    <Menu
      mode="inline"
      items={menuItems}
      selectedKeys={selectedKeys}
      onClick={handleNavigate}
      style={{ borderInlineEnd: 'none' }}
    />
  );

  return (
    <Layout style={{ minHeight: '100dvh' }}>
      {isMobile ? (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          placement="left"
          width={SIDER_WIDTH}
          styles={{ body: { padding: 0 } }}
          title={brand}
        >
          {menu}
        </Drawer>
      ) : (
        <Sider
          width={SIDER_WIDTH}
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          style={{ background: token.colorBgContainer, borderInlineEnd: `1px solid ${token.colorSplit}` }}
        >
          {brand}
          {menu}
        </Sider>
      )}

      <Layout>
        <Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingInline: 16,
            background: token.colorBgContainer,
            borderBottom: `1px solid ${token.colorSplit}`,
          }}
        >
          {isMobile ? (
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setDrawerOpen(true)}
              aria-label="Открыть меню"
            />
          ) : (
            <span />
          )}

          <Dropdown
            trigger={['click']}
            menu={{
              items: [
                { key: 'profile', label: 'Мой профиль' },
                { type: 'divider' },
                { key: 'logout', label: 'Выйти', icon: <LogoutOutlined />, danger: true },
              ],
              onClick: ({ key }) => (key === 'logout' ? handleLogout() : navigate('/profile')),
            }}
          >
            <Space style={{ cursor: 'pointer' }}>
              <Avatar style={{ backgroundColor: token.colorPrimary }}>
                {user?.firstName?.[0]?.toUpperCase()}
              </Avatar>
              {/* На узких экранах имя прячем — остаётся только аватар. */}
              {screens.sm ? (
                <Typography.Text>
                  {user?.firstName} {user?.lastName}
                </Typography.Text>
              ) : null}
            </Space>
          </Dropdown>
        </Header>

        <Content style={{ padding: isMobile ? 12 : 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
