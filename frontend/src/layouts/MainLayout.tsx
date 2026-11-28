import { Link, Outlet } from 'react-router';
import { Home, LogOut, Shield, User } from 'lucide-react';
import { useAuthStore, useLogout } from '@/features/auth';
import { ChatbotWidget } from '@/features/chatbot';
import { NotificationBell } from '@/features/notification';
import { ROUTES } from '@/routes/routes';
import { Button } from '@/shared/components/ui';

export const MainLayout = () => {
  const { isAuthenticated, user } = useAuthStore();
  const logoutMutation = useLogout();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-2 text-lg font-bold text-blue-700"
          >
            <Home className="h-5 w-5" />
            <span>Nhà trọ 826</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
            <Link to={ROUTES.HOME} className="hover:text-blue-600">
              Trang chủ
            </Link>
            <Link to={ROUTES.ROOMS} className="hover:text-blue-600">
              Phòng cho thuê
            </Link>
            {isAuthenticated && (
              <Link to={ROUTES.MY_REQUESTS} className="hover:text-blue-600">
                Yêu cầu của tôi
              </Link>
            )}
            {user?.isTenant && (
              <>
                <Link to={ROUTES.MY_CONTRACTS} className="hover:text-blue-600">
                  Hợp đồng
                </Link>
                <Link to={ROUTES.MY_INVOICES} className="hover:text-blue-600">
                  Hóa đơn
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <>
                <NotificationBell />
                {user.role === 'admin' && (
                  <Link to={ROUTES.ADMIN_DASHBOARD}>
                    <Button variant="outline" size="sm">
                      <Shield className="h-4 w-4" />
                      <span className="hidden sm:inline">Quản trị</span>
                    </Button>
                  </Link>
                )}
                <Link to={ROUTES.PROFILE}>
                  <Button variant="ghost" size="sm">
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline">{user.fullName}</span>
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Đăng xuất"
                  onClick={() => logoutMutation.mutate()}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Link to={ROUTES.LOGIN}>
                  <Button variant="ghost" size="sm">
                    Đăng nhập
                  </Button>
                </Link>
                <Link to={ROUTES.REGISTER}>
                  <Button size="sm">Đăng ký</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Nhà trọ 826 — Phường Phan Đình Phùng, TP.
        Thái Nguyên
      </footer>
      <ChatbotWidget />
    </div>
  );
};
