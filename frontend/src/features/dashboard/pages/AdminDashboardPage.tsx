import { Link } from "react-router";
import { ROUTES } from "@/routes/routes";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Building2, ClipboardList, Wallet } from "lucide-react";
import { Badge, Button, EmptyState, Spinner } from "@/shared/components/ui";
import { formatDate, formatVnd } from "@/shared/utils";
import { dashboardService } from "../services/dashboard.service";

export const AdminDashboardPage = () => {
  const year = new Date().getFullYear();

  const {
    data: summary,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-dashboard", "summary"],
    queryFn: async () => (await dashboardService.getSummary()).data.data,
  });

  const { data: revenue = [] } = useQuery({
    queryKey: ["admin-dashboard", "revenue", year],
    queryFn: async () => (await dashboardService.getRevenue(year)).data.data,
  });

  const { data: debts = [] } = useQuery({
    queryKey: ["admin-dashboard", "debts"],
    queryFn: async () => (await dashboardService.getDebts()).data.data,
  });

  if (isError)
    return (
      <EmptyState
        title="Chưa tải được tổng quan"
        description="Kiểm tra kết nối và thử lại."
        action={<Button onClick={() => void refetch()}>Thử lại</Button>}
      />
    );
  if (isLoading || !summary) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  const maxRevenue = Math.max(1, ...revenue.map((r) => r.revenue));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Tổng quan Nhà trọ 826
        </h1>
        <p className="text-sm text-slate-500">
          Tỷ lệ lấp đầy, doanh thu tháng {summary.currentMonth.period} và cảnh
          báo công nợ / hợp đồng
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {[
          { to: ROUTES.ADMIN_REQUESTS, label: "Xử lý yêu cầu thuê" },
          { to: ROUTES.ADMIN_METER_READINGS, label: "Nhập chỉ số điện" },
          { to: ROUTES.ADMIN_INVOICES, label: "Lập và thu hóa đơn" },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-blue-700 hover:border-blue-300"
          >
            {item.label}
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Tỷ lệ lấp đầy</span>
            <Building2 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {Math.round(summary.rooms.occupancyRate * 100)}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.rooms.occupied}/{summary.rooms.total} phòng đang thuê •{" "}
            {summary.rooms.available} trống
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Doanh thu tháng này</span>
            <Wallet className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {formatVnd(summary.currentMonth.revenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Đã xuất HĐ: {formatVnd(summary.currentMonth.invoicedAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Tổng công nợ</span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {formatVnd(summary.debts.totalRemaining)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.debts.count} hóa đơn chưa đủ ({summary.debts.overdueCount}{" "}
            quá hạn)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Cần xử lý</span>
            <ClipboardList className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.pendingRentalRequests}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Yêu cầu thuê mới • {summary.contractsExpiringSoon} HĐ sắp hết hạn
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Doanh thu theo tháng ({year})
        </h2>
        <div className="grid grid-cols-12 items-end gap-2 h-44 pt-4">
          {revenue.map((point) => {
            const pct = Math.max(
              0,
              Math.round((point.revenue / maxRevenue) * 100),
            );
            return (
              <div
                key={point.month}
                className="flex flex-col items-center gap-1 h-full justify-end"
                title={`${point.period}: ${formatVnd(point.revenue)}`}
              >
                <div
                  className="w-full rounded-t bg-blue-600 transition-all"
                  style={{ height: `${pct}%` }}
                />
                <span className="text-[11px] text-slate-500">
                  T{point.month}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Danh sách công nợ hiện tại
        </h2>
        {debts.length === 0 ? (
          <p className="text-sm text-slate-500">Không có hóa đơn công nợ.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2">Mã HĐ</th>
                  <th className="px-3 py-2">Phòng</th>
                  <th className="px-3 py-2">Hạn thanh toán</th>
                  <th className="px-3 py-2 text-right">Còn nợ</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {debts.map((d) => (
                  <tr key={d.id}>
                    <td className="px-3 py-2 font-medium">
                      <Link
                        className="text-blue-700 hover:underline"
                        to={
                          ROUTES.ADMIN_INVOICES +
                          "?keyword=" +
                          encodeURIComponent(d.code)
                        }
                      >
                        {d.code}
                      </Link>
                    </td>
                    <td className="px-3 py-2">{d.roomCode}</td>
                    <td className="px-3 py-2">
                      {formatDate(d.dueDate)}{" "}
                      {d.status === "overdue" && (
                        <Badge variant="danger">Quá hạn</Badge>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-red-600">
                      {formatVnd(d.remainingAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
