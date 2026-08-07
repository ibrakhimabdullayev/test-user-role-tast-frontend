import { LockOutlined, MailOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { Alert, App, Button, Card, Form, Input, Space, Typography, theme } from 'antd';
import { useDispatch } from 'react-redux';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { resolveLandingPath } from '../app/navigation';
import { setToken } from '../features/auth/authSlice';
import { useAuth } from '../features/auth/useAuth';
import { useLoginMutation } from '../services/authApi';
import { getErrorMessage } from '../services/baseApi';

export const LoginPage = () => {
  const [login, { isLoading }] = useLoginMutation();
  const { message } = App.useApp();
  const { token: authToken } = useAuth();
  const { token } = theme.useToken();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Уже авторизованному тут делать нечего.
  if (authToken) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (values) => {
    try {
      const result = await login(values).unwrap();
      dispatch(setToken(result.token));

      // Возвращаем туда, откуда пользователя развернули на логин.
      const from = location.state?.from?.pathname;
      navigate(from ?? resolveLandingPath(result.user.permissions), { replace: true });

      message.success(`Здравствуйте, ${result.user.firstName}!`);
    } catch (error) {
      message.error(getErrorMessage(error, 'Не удалось войти'));
    }
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        background: token.colorBgLayout,
      }}
    >
      <Card style={{ width: '100%', maxWidth: 420 }}>
        <Space direction="vertical" size={4} style={{ width: '100%', marginBottom: 24 }}>
          <SafetyCertificateOutlined style={{ fontSize: 28, color: token.colorPrimary }} />
          <Typography.Title level={3} style={{ margin: 0 }}>
            Вход в систему
          </Typography.Title>
          <Typography.Text type="secondary">
            Управление пользователями и правами доступа
          </Typography.Text>
        </Space>

        <Form layout="vertical" onFinish={handleSubmit} requiredMark={false} size="large">
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Укажите email' },
              { type: 'email', message: 'Некорректный email' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="admin@example.com" autoComplete="username" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Пароль"
            rules={[{ required: true, message: 'Укажите пароль' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 16 }}>
            <Button type="primary" htmlType="submit" block loading={isLoading}>
              Войти
            </Button>
          </Form.Item>
        </Form>

        <Alert
          type="info"
          message="Демонстрационные учётные записи"
          description={
            <Typography.Paragraph style={{ margin: 0, fontSize: 13 }}>
              Администратор: <Typography.Text code>admin@example.com / Admin123!</Typography.Text>
              <br />
              Только платежи: <Typography.Text code>payment@example.com / User123!</Typography.Text>
              <br />
              Только отчёты: <Typography.Text code>reports@example.com / User123!</Typography.Text>
            </Typography.Paragraph>
          }
        />
      </Card>
    </div>
  );
};
