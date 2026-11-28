import { Link, Outlet } from 'react-router';
import { Home } from 'lucide-react';
import { ROUTES } from '@/routes/routes';

export const AuthLayout = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-10">
      <Link
        to={ROUTES.HOME}
        className="mb-6 flex items-center gap-2 text-lg font-bold text-blue-700"
      >
        <Home className="h-6 w-6" />
        <span>Nhà trọ 826</span>
      </Link>
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <Outlet />
      </div>
    </div>
  );
};
