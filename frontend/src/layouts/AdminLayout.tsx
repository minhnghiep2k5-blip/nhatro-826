import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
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
} from "lucide-react";
import { useAuthStore, useLogout } from "@/features/auth";
import { NotificationBell } from "@/features/notification";
import { ROUTES } from "@/routes/routes";
import { Button } from "@/shared/components/ui";

const NAV_ITEMS = [
  {
    to: ROUTES.ADMIN_DASHBOARD,
    group: "",
    label: "Tổng quan",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: ROUTES.ADMIN_ROOMS,
    group: "Cho thuê",
    label: "Phòng trọ",
    icon: Building2,
  },
  {
    to: ROUTES.ADMIN_REQUESTS,
    group: "Cho thuê",
    label: "Yêu cầu thuê",
    icon: ClipboardList,
  },
  {
    to: ROUTES.ADMIN_TENANTS,
    group: "Cho thuê",
    label: "Khách thuê",
    icon: Users,
  },
  {
    to: ROUTES.ADMIN_CONTRACTS,
    group: "Cho thuê",
    label: "Hợp đồng",
    icon: FileText,
  },
  {
    to: ROUTES.ADMIN_METER_READINGS,
    group: "Thu tiền",
    label: "Chỉ số điện",
    icon: Gauge,
  },
  {
    to: ROUTES.ADMIN_INVOICES,
    group: "Thu tiền",
    label: "Hóa đơn",
    icon: Receipt,
  },
  {
    to: ROUTES.ADMIN_PRICING,
    group: "Thu tiền",
    label: "Đơn giá & DV",
    icon: Settings,
  },
  {
    to: ROUTES.ADMIN_KNOWLEDGE_BASE,
    group: "Trợ lý AI",
    label: "Kho kiến thức AI",
    icon: MessageSquare,
  },
  {
    to: ROUTES.ADMIN_CHAT_LOGS,
    group: "Trợ lý AI",
    label: "Nhật ký AI",
    icon: MessageSquare,
  },
  {
    to: ROUTES.ADMIN_USERS,
    group: "Hệ thống",
    label: "Tài khoản",
    icon: Users,
  },
  {
    to: ROUTES.ADMIN_SETTINGS,
    group: "Hệ thống",
    label: "Cấu hình",
    icon: Settings,
  },
];

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuthStore();
  const logoutMutation = useLogout();
  const location = useLocation();
  const currentPage =
    NAV_ITEMS.find((item) => item.to === location.pathname)?.label ??
    "Quản trị";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 overflow-y-auto transform border-r border-blue-800 bg-blue-900 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link
            to={ROUTES.ADMIN_DASHBOARD}
            className="text-base font-semibold text-white"
          >
            Nhà trọ 826 · Quản trị
          </Link>
          <button
            type="button"
            aria-label="Đóng điều hướng quản trị"
            className="rounded-lg p-2 text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {Array.from(new Set(NAV_ITEMS.map((item) => item.group))).map(
            (group) => (
              <div key={group}>
                {group && (
                  <h2 className="px-3 pb-2 pt-5 text-[11px] font-medium tracking-widest text-blue-200 uppercase">
                    {group}
                  </h2>
                )}
                {NAV_ITEMS.filter((item) => item.group === group).map(
                  ({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                          isActive
                            ? "bg-white text-blue-900 shadow-sm"
                            : "text-blue-100 hover:bg-white/10"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </NavLink>
                  ),
                )}
              </div>
            ),
          )}
        </nav>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4">
          <button
            type="button"
            aria-label="Mở điều hướng quản trị"
            aria-expanded={sidebarOpen}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <p className="hidden text-sm font-semibold text-slate-700 lg:block">
            {currentPage}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Link
              to={ROUTES.HOME}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50"
            >
              Xem website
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

        <main className="flex-1 p-4 sm:p-7 lg:p-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
