import { useState } from "react";
import { Link } from "react-router";
import { ClipboardCheck, FileWarning, ArrowUpRight } from "lucide-react";
import { formatDate, formatVnd } from "@/shared/utils";
import { ROUTES } from "@/routes/routes";
import type { DebtItem } from "../services/dashboard.service";

export function DebtWorkspace({
  rows,
  sampleMode,
  loading,
  failed,
  retry,
}: {
  rows: DebtItem[];
  sampleMode: boolean;
  loading: boolean;
  failed: boolean;
  retry: () => void;
}) {
  const [view, setView] = useState<"ready" | "review">("ready");
  const review = rows.filter((row) => row.needsReview);
  const ready = rows.filter((row) => !row.needsReview);
  const visible = view === "review" ? review : ready;
  return (
    <section
      id="debt-review"
      className="scroll-mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Theo dõi công nợ
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Tất cả kỳ hóa đơn. Đối chiếu chi tiết và phiếu thu trong hệ thống;
          chưa xác nhận giao dịch ngân hàng.
        </p>
        {!loading && !failed && review.length > 0 && (
          <div className="mt-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
            <FileWarning
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0 text-sm leading-6">
              <p className="font-semibold">
                {review.length} hóa đơn cần kiểm tra hồ sơ
              </p>
              <p>
                Số dư ghi sổ{" "}
                {formatVnd(
                  review.reduce((sum, row) => sum + row.remainingAmount, 0),
                )}{" "}
                được tách riêng vì thiếu hoặc lệch chứng từ. Các khoản này vẫn
                được giữ nguyên, chưa coi là đã thanh toán.
              </p>
            </div>
          </div>
        )}
        <div
          className="mt-5 flex flex-wrap gap-2"
          aria-label="Phân loại công nợ"
        >
          {(["ready", "review"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition-colors ${view === key ? "bg-emerald-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              {key === "ready" ? "Đủ dữ liệu" : "Chờ kiểm tra"}{" "}
              {!loading && !failed && (
                <span className="ml-1">
                  ({key === "ready" ? ready.length : review.length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <p className="p-6 text-sm text-slate-500" role="status">
          Đang tải danh sách công nợ…
        </p>
      ) : failed ? (
        <div className="p-6 text-sm">
          <p>Chưa tải được công nợ. Không thể kết luận số dư bằng 0.</p>
          <button
            className="mt-3 min-h-11 font-semibold text-emerald-800"
            onClick={retry}
          >
            Tải lại công nợ
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="flex items-start gap-3 p-6">
          <ClipboardCheck className="h-6 w-6 shrink-0 text-emerald-700" />
          <div>
            <p className="font-medium text-slate-800">
              {view === "ready"
                ? "Chưa có khoản cần thu đủ dữ liệu"
                : "Không có hồ sơ chờ kiểm tra"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {review.length > 0
                ? "Vẫn còn hồ sơ chờ kiểm tra; kết quả này không đồng nghĩa đã hết nợ."
                : "Danh sách được cập nhật theo hóa đơn và phiếu thu đang lưu."}
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {visible.map((row) => (
            <article
              key={row.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-800">
                    {row.roomCode}
                  </span>
                  <span className="break-all text-sm text-slate-600">
                    {row.code}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Kỳ {row.period} · Hạn {formatDate(row.dueDate)}
                </p>
                {row.needsReview ? (
                  <ul className="mt-2 list-inside list-disc text-sm text-amber-800">
                    {row.reviewReasons?.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                ) : (
                  row.status === "overdue" && (
                    <p className="mt-2 text-xs font-medium text-red-700">
                      Quá hạn thanh toán
                    </p>
                  )
                )}
              </div>
              <div className="shrink-0 sm:text-right">
                <p className="text-xs text-slate-500">
                  {row.needsReview ? "Số dư cần đối chiếu" : "Còn phải thu"}
                </p>
                <p
                  className={`mt-1 text-xl font-semibold tabular-nums ${row.needsReview ? "text-slate-800" : "text-emerald-900"}`}
                >
                  {formatVnd(row.remainingAmount)}
                </p>
                {!sampleMode && (
                  <Link
                    className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-emerald-800 hover:underline"
                    to={
                      ROUTES.ADMIN_INVOICES +
                      "?keyword=" +
                      encodeURIComponent(row.code)
                    }
                  >
                    Mở hóa đơn <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
