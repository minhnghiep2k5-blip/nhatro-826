import { Link, Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/features/auth';
import { Button, EmptyState, FullPageSpinner } from '@/shared/components/ui';
import { ROUTES } from './routes';

export const TenantRoute = () => {
  const { isAuthenticated, user, isInitialized } = useAuthStore();

  if (!isInitialized) return <FullPageSpinner />;
  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  if (!user?.isTenant) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <EmptyState
          title="Chưa có hợp đồng thuê hiệu lực"
          description="Mục này dành cho khách thuê đang có hợp đồng hiệu lực tại Nhà trọ 826."
          action={
            <Link to={ROUTES.ROOMS}>
              <Button>Xem danh sách phòng trống</Button>
            </Link>
          }
        />
      </div>
    );
  }
  return <Outlet />;
};
