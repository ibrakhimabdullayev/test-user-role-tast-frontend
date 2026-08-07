import { ArrowLeftOutlined } from '@ant-design/icons';
import { Alert, App, Button, Card, Form, Input, Select, Space, Spin, Tag, Typography } from 'antd';
import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../services/baseApi';
import { useGetRolesQuery } from '../services/catalogApi';
import {
  useCreateUserMutation,
  useGetUserQuery,
  useUpdateUserMutation,
} from '../services/usersApi';

const passwordRules = (required) => [
  { required, message: 'Укажите пароль' },
  { min: 8, message: 'Минимум 8 символов' },
  { max: 72, message: 'Максимум 72 символа' },
  {
    pattern: /^(?=.*\p{L})(?=.*\d).+$/u,
    message: 'Пароль должен содержать букву и цифру',
  },
];

export const UserFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form] = Form.useForm();
  const { message } = App.useApp();
  const navigate = useNavigate();

  const { data: user, isLoading: isUserLoading } = useGetUserQuery(id, { skip: !isEdit });
  const { data: rolesData, isLoading: isRolesLoading } = useGetRolesQuery();

  const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation();

  const roles = useMemo(() => rolesData?.items ?? [], [rolesData]);

  const roleOptions = useMemo(
    () =>
      roles.map((role) => ({
        label: role.name,
        value: role.id,
        // Системные роли видно, но выбрать нельзя — бэкенд их всё равно отклонит.
        disabled: !role.isAssignable,
      })),
    [roles],
  );

  // Роли, которыми интерфейс не управляет (ADMIN): показываем справочно.
  const systemRoles = useMemo(() => {
    const assignable = new Set(roles.filter((role) => role.isAssignable).map((role) => role.id));
    return (user?.roles ?? []).filter((role) => !assignable.has(role.id));
  }, [roles, user]);

  useEffect(() => {
    if (!isEdit || !user || roles.length === 0) return;

    const assignable = new Set(roles.filter((role) => role.isAssignable).map((role) => role.id));

    form.setFieldsValue({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      roleIds: user.roles.filter((role) => assignable.has(role.id)).map((role) => role.id),
    });
  }, [form, isEdit, roles, user]);

  /** Ошибку валидации от бэкенда показываем прямо на поле, а не тостом. */
  const applyServerErrors = (error) => {
    const details = error?.data?.details;

    if (Array.isArray(details)) {
      form.setFields(
        details.map(({ field, message: text }) => ({ name: field, errors: [text] })),
      );
      return true;
    }

    if (details?.field) {
      form.setFields([{ name: details.field, errors: [error.data.message] }]);
      return true;
    }

    return false;
  };

  const handleSubmit = async (values) => {
    const payload = { ...values, roleIds: values.roleIds ?? [] };

    // Пустое поле пароля при редактировании означает «оставить прежний».
    if (isEdit && !payload.password) {
      delete payload.password;
    }

    try {
      if (isEdit) {
        await updateUser({ id: Number(id), ...payload }).unwrap();
        message.success('Изменения сохранены');
      } else {
        await createUser(payload).unwrap();
        message.success('Пользователь создан');
      }

      navigate('/users');
    } catch (error) {
      if (!applyServerErrors(error)) {
        message.error(getErrorMessage(error, 'Не удалось сохранить'));
      }
    }
  };

  if (isEdit && isUserLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Space>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/users')}>
          К списку
        </Button>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {isEdit ? 'Редактирование пользователя' : 'Новый пользователь'}
        </Typography.Title>
      </Space>

      <Card style={{ maxWidth: 640 }}>
        {systemRoles.length > 0 ? (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="Системные роли"
            description={
              <>
                <Space size={[4, 4]} wrap style={{ marginBottom: 4 }}>
                  {systemRoles.map((role) => (
                    <Tag key={role.id} color="gold">
                      {role.name}
                    </Tag>
                  ))}
                </Space>
                <div>Выдаются только при первичной настройке и через интерфейс не меняются.</div>
              </>
            }
          />
        ) : null}

        <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark>
          <Form.Item
            name="lastName"
            label="Фамилия"
            rules={[
              { required: true, message: 'Укажите фамилию' },
              { min: 2, message: 'Минимум 2 символа' },
              { max: 50, message: 'Максимум 50 символов' },
            ]}
          >
            <Input placeholder="Иванов" />
          </Form.Item>

          <Form.Item
            name="firstName"
            label="Имя"
            rules={[
              { required: true, message: 'Укажите имя' },
              { min: 2, message: 'Минимум 2 символа' },
              { max: 50, message: 'Максимум 50 символов' },
            ]}
          >
            <Input placeholder="Иван" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Укажите email' },
              { type: 'email', message: 'Некорректный email' },
            ]}
          >
            <Input placeholder="user@example.com" autoComplete="off" />
          </Form.Item>

          <Form.Item
            name="password"
            label={isEdit ? 'Новый пароль' : 'Пароль'}
            rules={passwordRules(!isEdit)}
            extra={isEdit ? 'Оставьте пустым, чтобы не менять пароль' : null}
          >
            <Input.Password placeholder="••••••••" autoComplete="new-password" />
          </Form.Item>

          <Form.Item
            name="roleIds"
            label="Роли"
            extra="Определяют, какие разделы будут доступны пользователю"
          >
            <Select
              mode="multiple"
              allowClear
              placeholder="Выберите роли"
              options={roleOptions}
              loading={isRolesLoading}
              optionFilterProp="label"
            />
          </Form.Item>

          <Space>
            <Button type="primary" htmlType="submit" loading={isCreating || isUpdating}>
              {isEdit ? 'Сохранить' : 'Создать'}
            </Button>
            <Button onClick={() => navigate('/users')}>Отмена</Button>
          </Space>
        </Form>
      </Card>
    </Space>
  );
};
