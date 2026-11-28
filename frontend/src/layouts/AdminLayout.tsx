import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import {
  Building2,
  ClipboardList,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Receipt,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuthStore, useLogout } from '@/features/auth';
import { NotificationBell } from '@/features/notification';
import { ROUTES } from '@/routes/routes';
import { Button } from '@/shared/components/ui';

const NAV_ITEMS = [
  { to: ROUTES.ADMIN_DASHBOARD, label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: ROUTES.ADMIN_ROOMS, label: 'Phòng trọ', icon: Building2 },
  { to: ROUTES.ADMIN_REQUESTS, label: 'Yêu cầu thuê', icon: ClipboardList },
  { to: ROUTES.ADMIN_TENANTS, label: 'Khách thuê', icon: Users },
  { to: ROUTES.ADMIN_CONTRACTS, label: 'Hợp đồng', icon: FileText },
  { to: ROUTES.ADMIN_METER_READINGS, label: 'Điện nước', icon: Gauge },
  { to: ROUTES.ADMIN_INVOICES, label: 'Hóa đơn', icon: Receipt },
  { to: ROUTES.ADMIN_PRICING, label: 'Đơn giá & DV', icon: Settings },
  { to: ROUTES.ADMIN_KNOWLEDGE_BASE, label: 'Kho kiến thức AI', icon: MessageSquare },
  { to: ROUTES.ADMIN_CHAT_LOGS, label: 'Nhật ký AI', icon: MessageSquare },
  { to: ROUTES.ADMIN_USERS, label: 'Tài khoản', icon: Users },
  { to: ROUTES.ADMIN_SETTINGS, label: 'Cấu hình', icon: Settings },
];

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuthStore();
  const logoutMutation = useLogout();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <Link
            to={ROUTES.ADMIN_DASHBOARD}
            className="text-base font-bold text-blue-700"
          >
            Quản trị Nhà trọ 826
          </Link>
          <button
            type="button"
            className="rounded-lg p-1 text-slate-500 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="ml-auto flex items-center gap-2">
            <Link to={ROUTES.HOME}>
              <Button variant="outline" size="sm">
                Trang khách
              </Button>
            </Link>
            <NotificationBell />
            <span className="hidden text-sm font-medium text-slate-700 sm:inline">
              {user?.fullName}
            </span>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Đăng xuất"
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
