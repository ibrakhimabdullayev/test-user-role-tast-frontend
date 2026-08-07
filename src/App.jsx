import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './components/MainLayout';
import { RequireAuth } from './components/RequireAuth';
import { RequirePermission } from './components/RequirePermission';
import { resolveLandingPath } from './app/navigation';
import { useAuth } from './features/auth/useAuth';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ReportsPage } from './pages/ReportsPage';
import { UserFormPage } from './pages/UserFormPage';
import { UsersPage } from './pages/UsersPage';

/** Корень ведёт в первый раздел, доступный пользователю по его правам. */
const LandingRedirect = () => {
  const { permissions } = useAuth();
  return <Navigate to={resolveLandingPath(permissions)} replace />;
};

export const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />

    <Route element={<RequireAuth />}>
      <Route element={<MainLayout />}>
        <Route index element={<LandingRedirect />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="forbidden" element={<ForbiddenPage />} />

        <Route element={<RequirePermission permission="users.read" />}>
          <Route path="users" element={<UsersPage />} />
        </Route>

        <Route element={<RequirePermission permission="users.create" />}>
          <Route path="users/new" element={<UserFormPage />} />
        </Route>

        <Route element={<RequirePermission permission="users.update" />}>
          <Route path="users/:id/edit" element={<UserFormPage />} />
        </Route>

        <Route element={<RequirePermission permission="payments.read" />}>
          <Route path="payments" element={<PaymentsPage />} />
        </Route>

        <Route element={<RequirePermission permission="reports.read" />}>
          <Route path="reports" element={<ReportsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>
  </Routes>
);
