import { Card, Flex, Input, Select, Space, Table, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useGetPaymentsQuery } from '../services/catalogApi';

const STATUS_META = {
  SUCCESS: { color: 'green', label: 'Проведён' },
  PENDING: { color: 'gold', label: 'В обработке' },
  FAILED: { color: 'red', label: 'Отклонён' },
  REFUNDED: { color: 'purple', label: 'Возврат' },
};

const METHOD_LABELS = {
  CARD: 'Карта',
  CASH: 'Наличные',
  TRANSFER: 'Перевод',
};

// Сумма приходит строкой, чтобы не терять копейки при передаче.
// Для вывода этого достаточно: значения такого порядка Number держит точно.
const formatAmount = (value, currency) =>
  `${new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2 }).format(Number(value))} ${currency}`;

export const PaymentsPage = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isFetching } = useGetPaymentsQuery({
    page,
    limit,
    ...(status ? { status } : {}),
    ...(search ? { search } : {}),
  });

  const columns = [
    {
      title: 'Номер',
      dataIndex: 'reference',
      key: 'reference',
      render: (value) => <Typography.Text code>{value}</Typography.Text>,
    },
    {
      title: 'Плательщик',
      dataIndex: 'payerName',
      key: 'payerName',
    },
    {
      title: 'Сумма',
      key: 'amount',
      align: 'right',
      render: (_, record) => (
        <Typography.Text strong>{formatAmount(record.amount, record.currency)}</Typography.Text>
      ),
    },
    {
      title: 'Способ',
      dataIndex: 'method',
      key: 'method',
      responsive: ['md'],
      render: (value) => METHOD_LABELS[value] ?? value,
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (value) => {
        const meta = STATUS_META[value] ?? { color: 'default', label: value };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: 'Дата',
      dataIndex: 'createdAt',
      key: 'createdAt',
      responsive: ['lg'],
      render: (value) => dayjs(value).format('DD.MM.YYYY HH:mm'),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        Платежи
      </Typography.Title>

      <Card styles={{ body: { padding: 16 } }}>
        <Flex gap={12} wrap style={{ marginBottom: 16 }}>
          <Input.Search
            allowClear
            placeholder="Поиск по номеру или плательщику"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            style={{ maxWidth: 340, flex: '1 1 220px' }}
          />

          <Select
            allowClear
            placeholder="Все статусы"
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            style={{ minWidth: 180 }}
            options={Object.entries(STATUS_META).map(([value, meta]) => ({
              value,
              label: meta.label,
            }))}
          />
        </Flex>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={isFetching}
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
