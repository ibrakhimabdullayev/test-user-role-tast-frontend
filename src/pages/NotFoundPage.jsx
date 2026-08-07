import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import { resolveLandingPath } from '../app/navigation';
import { useAuth } from '../features/auth/useAuth';

export const NotFoundPage = () => {
  const navigate = useNavigate();
  const { permissions } = useAuth();

  return (
    <Result
      status="404"
      title="404"
      subTitle="Такой страницы нет."
      extra={
        <Button type="primary" onClick={() => navigate(resolveLandingPath(permissions))}>
          На главную
        </Button>
      }
    />
  );
};
