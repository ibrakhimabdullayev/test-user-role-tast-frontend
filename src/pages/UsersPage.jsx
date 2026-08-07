import { DeleteOutlined, EditOutlined, PlusOutlined, UndoOutlined } from '@ant-design/icons';
import {
  App,
  Button,
  Card,
  Flex,
  Input,
  Popconfirm,
  Segmented,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { getErrorMessage } from '../services/baseApi';
import {
  useDeleteUserMutation,
  useGetUsersQuery,
  useRestoreUserMutation,
} from '../services/usersApi';

export const UsersPage = () => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { user: currentUser, hasPermission } = useAuth();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState('active');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // Запрос уходит не на каждое нажатие клавиши, а спустя паузу после ввода.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isFetching } = useGetUsersQuery({
    page,
    limit,
    status,
    ...(search ? { search } : {}),
  });

  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();
  const [restoreUser, { isLoading: isRestoring }] = useRestoreUserMutation();

  const runAction = async (action, id, successText) => {
    try {
      await action(id).unwrap();
      message.success(successText);
    } catch (error) {
      message.error(getErrorMessage(error, 'Операция не удалась'));
    }
  };

  const columns = [
    {
      title: 'Пользователь',
      key: 'user',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Typography.Text strong>
            {record.lastName} {record.firstName}
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {record.email}
          </Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Роли',
      key: 'roles',
      render: (_, record) =>
        record.roles.length > 0 ? (
          <Space size={[4, 4]} wrap>
            {record.roles.map((role) => (
              <Tag key={role.id} color={role.code === 'ADMIN' ? 'gold' : 'blue'}>
                {role.name}
              </Tag>
            ))}
          </Space>
        ) : (
          <Typography.Text type="secondary">Без ролей</Typography.Text>
        ),
    },
    {
      title: 'Создан',
      dataIndex: 'createdAt',
      key: 'createdAt',
      // На узких экранах колонка скрывается — таблица остаётся читаемой.
      responsive: ['lg'],
      render: (value) => dayjs(value).format('DD.MM.YYYY HH:mm'),
    },
    {
      title: 'Статус',
      key: 'status',
      responsive: ['md'],
      render: (_, record) =>
        record.deletedAt ? (
          <Tag color="red">Удалён {dayjs(record.deletedAt).format('DD.MM.YYYY')}</Tag>
        ) : (
          <Tag color="green">Активен</Tag>
        ),
    },
    {
      title: '',
      key: 'actions',
      align: 'right',
      render: (_, record) => (
        <Space size={4}>
          {!record.deletedAt && hasPermission('users.update') ? (
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => navigate(`/users/${record.id}/edit`)}
            >
              Изменить
            </Button>
          ) : null}

          {!record.deletedAt && hasPermission('users.delete') ? (
            <Popconfirm
              title="Удалить пользователя?"
              description="Его можно будет восстановить."
              okText="Удалить"
              okButtonProps={{ danger: true }}
              cancelText="Отмена"
              // Самого себя удалить нельзя — бэкенд это тоже проверяет.
              disabled={record.id === currentUser?.id}
              onConfirm={() => runAction(deleteUser, record.id, 'Пользователь удалён')}
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                loading={isDeleting}
                disabled={record.id === currentUser?.id}
              />
            </Popconfirm>
          ) : null}

          {record.deletedAt && hasPermission('users.delete') ? (
            <Button
              type="text"
              icon={<UndoOutlined />}
              loading={isRestoring}
              onClick={() => runAction(restoreUser, record.id, 'Пользователь восстановлен')}
            >
              Восстановить
            </Button>
          ) : null}
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" gap={12} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Пользователи
        </Typography.Title>

        {hasPermission('users.create') ? (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/users/new')}>
            Добавить
          </Button>
        ) : null}
      </Flex>

      <Card styles={{ body: { padding: 16 } }}>
        <Flex gap={12} wrap style={{ marginBottom: 16 }}>
          <Input.Search
            allowClear
            placeholder="Поиск по имени, фамилии или email"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            style={{ maxWidth: 360, flex: '1 1 240px' }}
          />

          <Segmented
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={[
              { label: 'Активные', value: 'active' },
              { label: 'Удалённые', value: 'deleted' },
              { label: 'Все', value: 'all' },
            ]}
          />
        </Flex>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={isFetching}
          // Горизонтальная прокрутка вместо ломающейся вёрстки на телефоне.
          scroll={{ x: 'max-content' }}
          pagination={{
            current: data?.meta.page ?? page,
            pageSize: data?.meta.limit ?? limit,
            total: data?.meta.total ?? 0,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50],
            showTotal: (total) => `Всего: ${total}`,
            onChange: (nextPage, nextSize) => {
              setPage(nextPage);
              setLimit(nextSize);
            },
          }}
        />
      </Card>
    </Space>
  );
};
