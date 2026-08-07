import { Button, Result, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { resolveLandingPath } from '../app/navigation';
import { useAuth } from '../features/auth/useAuth';

export const ForbiddenPage = ({ requiredPermission }) => {
  const navigate = useNavigate();
  const { permissions } = useAuth();

  return (
    <Result
      status="403"
      title="403"
      subTitle="У вас нет доступа к этому разделу."
      extra={[
        <Button key="home" type="primary" onClick={() => navigate(resolveLandingPath(permissions))}>
          На главную
        </Button>,
      ]}
    >
      {requiredPermission ? (
        <Typography.Paragraph type="secondary" style={{ textAlign: 'center', marginBottom: 0 }}>
          Требуется право <Typography.Text code>{requiredPermission}</Typography.Text>.
          Запросите его у администратора.
        </Typography.Paragraph>
      ) : null}
    </Result>
  );
};
