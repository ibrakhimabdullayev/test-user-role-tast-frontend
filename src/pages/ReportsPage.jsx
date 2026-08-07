import { Card, Flex, Select, Space, Table, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useGetReportsQuery } from '../services/catalogApi';

const TYPE_META = {
  DAILY: { color: 'blue', label: 'Ежедневный' },
  MONTHLY: { color: 'cyan', label: 'Месячный' },
  QUARTERLY: { color: 'geekblue', label: 'Квартальный' },
  ANNUAL: { color: 'purple', label: 'Годовой' },
};

const formatAmount = (value) =>
  `${new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2 }).format(Number(value))} UZS`;

export const ReportsPage = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [type, setType] = useState();

  const { data, isFetching } = useGetReportsQuery({
    page,
    limit,
    ...(type ? { type } : {}),
  });

  const columns = [
    {
      title: 'Отчёт',
      dataIndex: 'title',
      key: 'title',
      render: (value) => <Typography.Text strong>{value}</Typography.Text>,
    },
    {
      title: 'Тип',
      dataIndex: 'type',
      key: 'type',
      render: (value) => {
        const meta = TYPE_META[value] ?? { color: 'default', label: value };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: 'Период',
      key: 'period',
      responsive: ['md'],
      render: (_, record) =>
        `${dayjs(record.periodStart).format('DD.MM.YYYY')} — ${dayjs(record.periodEnd).format('DD.MM.YYYY')}`,
    },
    {
      title: 'Сумма',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      align: 'right',
      render: (value) => <Typography.Text strong>{formatAmount(value)}</Typography.Text>,
    },
    {
      title: 'Автор',
      key: 'createdBy',
      responsive: ['lg'],
      render: (_, record) =>
        record.createdBy ? (
          `${record.createdBy.lastName} ${record.createdBy.firstName}`
        ) : (
          <Typography.Text type="secondary">—</Typography.Text>
        ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Typography.Title level={3} style={{ margin: 0 }}>
        Отчёты
      </Typography.Title>

      <Card styles={{ body: { padding: 16 } }}>
        <Flex gap={12} wrap style={{ marginBottom: 16 }}>
          <Select
            allowClear
            placeholder="Все типы"
            value={type}
            onChange={(value) => {
              setType(value);
              setPage(1);
            }}
            style={{ minWidth: 200 }}
            options={Object.entries(TYPE_META).map(([value, meta]) => ({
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
