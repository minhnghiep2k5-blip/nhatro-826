import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { FullPageSpinner } from '@/shared/components/ui';
import { ROUTES } from './routes';

export const AdminRoute = () => {
  const { isAuthenticated, user, isInitialized } = useAuthStore();

  if (!isInitialized) return <FullPageSpinner />;
  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  if (user?.role !== 'admin') return <Navigate to={ROUTES.HOME} replace />;

  return <Outlet />;
};
