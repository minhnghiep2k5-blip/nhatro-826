import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { FullPageSpinner } from '@/shared/components/ui';
import { ROUTES } from './routes';

export const ProtectedRoute = () => {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) return <FullPageSpinner />;
  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }
  return <Outlet />;
};
