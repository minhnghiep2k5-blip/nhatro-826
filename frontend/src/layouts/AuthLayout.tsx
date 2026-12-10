import { Link, Outlet } from "react-router";
import { ArrowLeft, KeyRound } from "lucide-react";
import { ROUTES } from "@/routes/routes";

export const AuthLayout = () => (
  <div className="grid min-h-screen lg:grid-cols-2">
    <aside className="hidden flex-col justify-between bg-blue-900 p-14 text-white lg:flex">
      <Link to={ROUTES.HOME} className="text-2xl font-semibold">
        Nhà trọ 826
      </Link>
      <div className="max-w-md space-y-6">
        <KeyRound size={48} strokeWidth={1.3} />
        <h1 className="text-5xl leading-tight font-semibold tracking-tight">
          Việc thuê phòng
          <br />
          gọn trong tầm tay.
        </h1>
        <p className="text-lg leading-8 text-blue-100">
          Gửi yêu cầu thuê, theo dõi lịch hẹn và tra cứu hợp đồng, hóa đơn của
          bạn.
        </p>
      </div>
      <p className="text-sm text-blue-200">Phan Đình Phùng · Thái Nguyên</p>
    </aside>
    <main className="flex flex-col items-center justify-center bg-[#f7f8f6] px-5 py-10">
      <Link
        to={ROUTES.HOME}
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-blue-700"
      >
        <ArrowLeft size={16} /> Về Nhà trọ 826
      </Link>
      <div className="surface w-full max-w-md p-6 shadow-sm sm:p-9">
        <Outlet />
      </div>
    </main>
  </div>
);
