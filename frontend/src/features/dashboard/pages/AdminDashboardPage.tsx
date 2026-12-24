import { useState } from "react";
import { Link } from "react-router";
import { ROUTES } from "@/routes/routes";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Building2, ClipboardList, Wallet } from "lucide-react";
import { Button, EmptyState, Spinner } from "@/shared/components/ui";
import { formatVnd } from "@/shared/utils";
import { DebtWorkspace } from "../components/DebtWorkspace";
import type { DashboardSummary } from "../services/dashboard.service";
import { dashboardService } from "../services/dashboard.service";

export const AdminDashboardPage = () => {
  const year = new Date().getFullYear();
  const [sampleMode, setSampleMode] = useState(false);

  const {
    data: liveSummary,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-dashboard", "summary"],
    queryFn: async () => (await dashboardService.getSummary()).data.data,
  });

  const { data: liveRevenue = [], isError: revenueError } = useQuery({
    queryKey: ["admin-dashboard", "revenue", year],
    queryFn: async () => (await dashboardService.getRevenue(year)).data.data,
  });

  const {
    data: liveDebts = [],
    isLoading: debtsLoading,
    isError: debtsError,
    refetch: refetchDebts,
  } = useQuery({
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
  if (isLoading || !liveSummary) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  const period = liveSummary.currentMonth.period;
  const summary: DashboardSummary = sampleMode
    ? {
        rooms: {
          total: 10,
          occupied: 8,
          available: 1,
          reserved: 1,
          maintenance: 0,
          occupancyRate: 0.8,
        },
        currentMonth: { period, revenue: 16200000, invoicedAmount: 20250000 },
        debts: { count: 2, totalRemaining: 4050000, overdueCount: 1 },
        contractsExpiringSoon: 2,
        pendingRentalRequests: 3,
        flaggedChatMessages: 0,
      }
    : liveSummary;
  const sampleDebtRows = [
    {
      id: -1,
      code: "MẪU-01",
      roomCode: "P102",
      roomName: "Phòng 102",
      period,
      status: "overdue",
      dueDate: `${period}-05`,
      totalAmount: 3600000,
      paidAmount: 1500000,
      remainingAmount: 2100000,
    },
    {
      id: -2,
      code: "MẪU-02",
      roomCode: "P203",
      roomName: "Phòng 203",
      period,
      status: "unpaid",
      dueDate: `${period}-28`,
      totalAmount: 1950000,
      paidAmount: 0,
      remainingAmount: 1950000,
    },
  ];
  const debts = sampleMode ? sampleDebtRows : liveDebts;
  const month = Number(period.slice(5, 7));
  const revenue = sampleMode
    ? Array.from({ length: 12 }, (_, i) => ({
        month: i + 1,
        period: `${year}-${String(i + 1).padStart(2, "0")}`,
        revenue:
          i + 1 > month
            ? 0
            : i + 1 === month
              ? 16200000
              : ([
                  14500000, 15100000, 14800000, 16500000, 17100000, 16800000,
                  17900000, 18200000, 17600000, 18800000, 19100000,
                ][i] ?? 0),
      }))
    : liveRevenue;
  const tasksCount =
    summary.pendingRentalRequests + summary.contractsExpiringSoon;

  const maxRevenue = Math.max(1, ...revenue.map((r) => r.revenue));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Tổng quan Nhà trọ 826
        </h1>
        <p className="text-sm text-slate-500">
          Theo dõi phòng, tiền đã thu và những việc cần xử lý trong tháng{" "}
          {summary.currentMonth.period}
        </p>
      </div>

      <div
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2"
        aria-label="Nguồn số liệu"
      >
        <button
          type="button"
          aria-pressed={!sampleMode}
          onClick={() => setSampleMode(false)}
          className={`min-h-11 rounded-xl px-4 text-sm font-semibold ${!sampleMode ? "bg-emerald-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
        >
          Dữ liệu hệ thống
        </button>
        <button
          type="button"
          aria-pressed={sampleMode}
          onClick={() => setSampleMode(true)}
          className={`min-h-11 rounded-xl px-4 text-sm font-semibold ${sampleMode ? "bg-emerald-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
        >
          Xem mẫu vận hành
        </button>
      </div>
      {sampleMode ? (
        <div
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
          role="status"
        >
          <p className="font-semibold">
            Dữ liệu minh họa · Không phải doanh thu thực
          </p>
          <p>
            Kịch bản 10 phòng: 8 đang thuê, 1 giữ chỗ, 1 còn trống. Đã thu 16,2
            triệu trên 20,25 triệu đã lập hóa đơn; còn 4,05 triệu cần thu. Nước
            15.000 đồng/phòng/tháng.
          </p>
          <p>
            Mẫu chỉ phục vụ trình bày, không tạo phòng, hóa đơn hoặc khoản thu
            trong hệ thống. Số các tháng trước cũng là giả lập.
          </p>
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          Số liệu từ hồ sơ đang lưu, có thể bao gồm các bản ghi kiểm thử được
          gắn nhãn mô phỏng.
        </p>
      )}
      {!sampleMode && (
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
      )}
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
            {summary.rooms.available} trống • {summary.rooms.reserved} giữ chỗ
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Đã thu trong tháng</span>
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
            <span>
              {!sampleMode && summary.debts.readyAmount !== undefined
                ? "Cần thu · đủ dữ liệu"
                : "Công nợ ghi sổ"}
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
            {formatVnd(
              !sampleMode
                ? (summary.debts.readyAmount ?? summary.debts.totalRemaining)
                : summary.debts.totalRemaining,
            )}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {!sampleMode && summary.debts.readyAmount !== undefined
              ? `${summary.debts.readyCount} hóa đơn đủ chi tiết và khớp phiếu thu`
              : `${summary.debts.count} hóa đơn chưa thu đủ`}
          </p>
          {!sampleMode && Boolean(summary.debts.reviewCount) && (
            <a
              href="#debt-review"
              className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-amber-50 px-3 text-xs font-semibold text-amber-900"
            >
              {summary.debts.reviewCount} hồ sơ chờ kiểm tra →
            </a>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Cần xử lý</span>
            <ClipboardList className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{tasksCount}</p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.pendingRentalRequests} yêu cầu thuê •{" "}
            {summary.contractsExpiringSoon} HĐ cần rà soát
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Tiền đã thu theo tháng ({year})
        </h2>
        {!sampleMode && revenueError ? (
          <p role="status" className="text-sm text-amber-800">
            Chưa tải được biểu đồ thu tiền. Vui lòng tải lại trang.
          </p>
        ) : (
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
        )}
      </section>

      <DebtWorkspace
        rows={debts}
        sampleMode={sampleMode}
        loading={!sampleMode && debtsLoading}
        failed={!sampleMode && debtsError}
        retry={() => void refetchDebts()}
      />
    </div>
  );
};
