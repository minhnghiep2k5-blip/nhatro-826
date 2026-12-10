import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  ArrowUpRight,
  LogOut,
  MapPin,
  Menu,
  Phone,
  Shield,
  User,
  X,
} from "lucide-react";
import { useAuthStore, useLogout } from "@/features/auth";
import { ChatbotWidget } from "@/features/chatbot";
import { NotificationBell } from "@/features/notification";
import { useHouseInfo } from "@/features/setting";
import { ROUTES } from "@/routes/routes";

export const MainLayout = () => {
  const { isAuthenticated, user } = useAuthStore();
  const logout = useLogout();
  const { data: house } = useHouseInfo();
  const { key } = useLocation();
  const [menuKey, setMenuKey] = useState<string | null>(null);
  const menuOpen = menuKey === key;
  const links = [
    { to: ROUTES.HOME, label: "Trang chủ" },
    { to: ROUTES.ROOMS, label: "Phòng cho thuê" },
    ...(isAuthenticated
      ? [{ to: ROUTES.MY_REQUESTS, label: "Yêu cầu của tôi" }]
      : []),
    ...(user?.isTenant
      ? [
          { to: ROUTES.MY_CONTRACTS, label: "Hợp đồng" },
          { to: ROUTES.MY_INVOICES, label: "Hóa đơn" },
          { to: ROUTES.MY_METER_READINGS, label: "Điện nước" },
        ]
      : []),
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:p-4"
      >
        Đi đến nội dung
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link
            to={ROUTES.HOME}
            className="flex shrink-0 items-center gap-2 font-bold text-slate-900"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-sm font-bold tracking-tight text-white">
              826
            </span>
            <span className="hidden sm:inline">Nhà trọ 826</span>
          </Link>
          <button
            className="order-last rounded-lg p-2 lg:hidden"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuKey(menuOpen ? null : key)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          <nav
            id="site-nav"
            aria-label="Điều hướng chính"
            className={`${menuOpen ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-b border-slate-200 bg-white p-3 shadow-sm lg:static lg:flex lg:flex-row lg:items-center lg:border-0 lg:p-0 lg:shadow-none`}
          >
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === ROUTES.HOME}
                onClick={() => setMenuKey(null)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-blue-50 text-blue-800" : "text-slate-700 hover:bg-slate-50"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            {isAuthenticated && user ? (
              <>
                <NotificationBell />
                {user.role === "admin" && (
                  <Link
                    aria-label="Quản trị"
                    to={ROUTES.ADMIN_DASHBOARD}
                    className="rounded-lg p-2 hover:bg-slate-100"
                  >
                    <Shield size={18} />
                  </Link>
                )}
                <Link
                  aria-label="Hồ sơ cá nhân"
                  to={ROUTES.PROFILE}
                  className="flex items-center gap-1 rounded-lg p-2 text-sm hover:bg-slate-100"
                >
                  <User size={18} />
                  <span className="hidden max-w-28 truncate xl:inline">
                    {user.fullName}
                  </span>
                </Link>
                <button
                  aria-label="Đăng xuất"
                  onClick={() => logout.mutate()}
                  className="rounded-lg p-2 hover:bg-slate-100"
                >
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link
                  to={ROUTES.LOGIN}
                  className="rounded-lg px-2 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  Đăng nhập
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="site-shell grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link to={ROUTES.HOME} className="text-xl font-semibold">
              Nhà trọ <span className="text-blue-700">826</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">
              Tìm phòng, gửi yêu cầu và theo dõi thông tin thuê tại một nơi.
            </p>
          </div>
          <div className="space-y-3 text-sm">
            <p className="font-semibold">Liên hệ nhà trọ</p>
            <p className="flex items-start gap-2 text-slate-500">
              <MapPin size={17} className="mt-0.5 shrink-0" />
              {house?.houseAddress || "Phan Đình Phùng, Thái Nguyên"}
            </p>
            {house?.ownerPhone && (
              <a
                href={`tel:${house.ownerPhone}`}
                className="inline-flex items-center gap-2 text-blue-700"
              >
                <Phone size={16} />
                {house.ownerPhone}
              </a>
            )}
          </div>
          <div className="space-y-3 text-sm">
            <p className="font-semibold">Dành cho bạn</p>
            <Link
              className="flex items-center gap-2 text-slate-500 hover:text-blue-700"
              to={ROUTES.ROOMS}
            >
              Khám phá phòng trống <ArrowUpRight size={15} />
            </Link>
            <Link
              className="block text-slate-500 hover:text-blue-700"
              to={isAuthenticated ? ROUTES.MY_REQUESTS : ROUTES.LOGIN}
            >
              Theo dõi yêu cầu thuê
            </Link>
          </div>
        </div>
        <div className="site-shell border-t border-slate-100 py-5 text-xs text-slate-500">
          © {new Date().getFullYear()} Nhà trọ 826
        </div>
      </footer>
      <ChatbotWidget key={user?.id ?? "guest"} />
    </div>
  );
};
