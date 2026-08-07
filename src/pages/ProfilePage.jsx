import { Alert, Card, Descriptions, Empty, Space, Tag, Typography } from 'antd';
import { useAuth } from '../features/auth/useAuth';

/**
 * Страница доступна любому авторизованному — в том числе пользователю
 * вообще без ролей: он видит объяснение вместо пустого экрана.
 */
export const ProfilePage = () => {
  const { user, permissions } = useAuth();

  if (!user) return null;

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        Мой профиль
      </Typography.Title>

      {user.roles.length === 0 ? (
        <Alert
          type="info"
          showIcon
          message="Роли не назначены"
          description="Пока администратор не выдаст роль, разделы системы недоступны."
        />
      ) : null}

      <Card style={{ maxWidth: 720 }}>
        <Descriptions column={1} bordered size="middle">
          <Descriptions.Item label="Фамилия">{user.lastName}</Descriptions.Item>
          <Descriptions.Item label="Имя">{user.firstName}</Descriptions.Item>
          <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
          <Descriptions.Item label="Роли">
            {user.roles.length > 0 ? (
              <Space size={[4, 4]} wrap>
                {user.roles.map((role) => (
                  <Tag key={role.id} color={role.code === 'ADMIN' ? 'gold' : 'blue'}>
                    {role.name}
                  </Tag>
                ))}
              </Space>
            ) : (
              <Typography.Text type="secondary">—</Typography.Text>
            )}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Мои права" style={{ maxWidth: 720 }}>
        {permissions.length > 0 ? (
          <Space size={[8, 8]} wrap>
            {permissions.map((permission) => (
              <Tag key={permission}>{permission}</Tag>
            ))}
          </Space>
        ) : (
          <Empty description="Прав пока нет" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Card>
    </Space>
  );
};
