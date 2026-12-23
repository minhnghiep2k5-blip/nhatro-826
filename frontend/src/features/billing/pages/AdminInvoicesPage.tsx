import { isAxiosError } from "axios";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import {
  clearPaymentIntent,
  getOrCreatePaymentIntent,
  hasPaymentIntent,
  readPaymentIntent,
  type PaymentIntent,
} from "../services/payment-intent";
import { PaymentHistoryModal } from "../components/PaymentHistoryModal";
import { RoomMonthPanel } from "../components/RoomMonthPanel";
import { InvoiceGenerationScope } from "../components/InvoiceGenerationScope";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, FileDown, Send, Sparkles, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Spinner,
} from "@/shared/components/ui";
import { INVOICE_STATUS_BADGES } from "@/shared/constants/status-badges";
import { useBlobDownload } from "@/shared/hooks/useBlobDownload";
import type { PaymentMethod } from "@/shared/types/api.types";
import {
  formatDate,
  formatPeriod,
  formatVnd,
  getErrorMessage,
} from "@/shared/utils";
import {
  billingService,
  type InvoiceSummary,
} from "../services/billing.service";

export const AdminInvoicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { download, isDownloading } = useBlobDownload();

  const [generationIssues, setGenerationIssues] = useState<
    Array<{ contractId: number; roomCode: string; reason: string }>
  >([]);
  const [genPeriod, setGenPeriod] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [generationContractIds, setGenerationContractIds] = useState<
    number[] | undefined
  >();
  const [historyTarget, setHistoryTarget] = useState<InvoiceSummary | null>(
    null,
  );
  const [payTarget, setPayTarget] = useState<InvoiceSummary | null>(null);
  const ownerId = useAuthStore((state) => state.user?.id);
  const [pendingPayment, setPendingPayment] = useState<PaymentIntent | null>(
    null,
  );
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("bank_transfer");
  const [payRef, setPayRef] = useState("");
  const [cancelTarget, setCancelTarget] = useState<InvoiceSummary | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const period = searchParams.get("period") ?? "";
  const status = searchParams.get("status") ?? "";
  const keyword = searchParams.get("keyword") ?? "";
  const page = Number(searchParams.get("page") ?? "1");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-invoices", { period, status, keyword, page }],
    queryFn: async () =>
      (
        await billingService.getAdminInvoices({
          keyword: keyword || undefined,
          period: period || undefined,
          status: status || undefined,
          page,
          limit: 10,
        })
      ).data,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-invoice-detail"] });
    queryClient.invalidateQueries({ queryKey: ["settlement"] });
    queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const generateMutation = useMutation({
    mutationFn: () => {
      if (generationContractIds?.length === 0)
        throw new Error("Chọn hợp đồng trước khi sinh hóa đơn");
      return billingService.generateInvoices(genPeriod, generationContractIds);
    },
    onMutate: () => setGenerationIssues([]),
    onSuccess: (res) => {
      invalidate();
      const { generated, skipped } = res.data.data;
      setGenerationIssues(skipped);
      toast.success(
        `Đã sinh ${generated.length} hóa đơn nháp (bỏ qua ${skipped.length} phòng)`,
      );
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const issueMutation = useMutation({
    mutationFn: (id: number) => billingService.issueInvoice(id),
    onSuccess: () => {
      invalidate();
      toast.success("Đã phát hành hóa đơn và thông báo khách thuê");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      billingService.cancelInvoice(id, reason),
    onSuccess: () => {
      invalidate();
      setCancelTarget(null);
      setCancelReason("");
      toast.success("Đã hủy hóa đơn");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const paymentMutation = useMutation({
    mutationFn: ({
      invoiceId,
      intent,
    }: {
      ownerId: number;
      invoiceId: number;
      intent: PaymentIntent;
    }) => billingService.recordPayment(invoiceId, intent),
    onSuccess: (res, attempt) => {
      clearPaymentIntent(attempt.ownerId, attempt.invoiceId);
      setPendingPayment(null);
      invalidate();
      setPayTarget(null);
      const result = res.data.data;
      if (result.payment.reversedAt)
        toast.info("Phiếu thu cũ đã hoàn tác; không tạo khoản thu mới");
      else
        toast.success(
          result.replayed
            ? "Khoản thu đã được ghi nhận trước đó; không thu thêm"
            : "Đã ghi nhận thanh toán",
        );
    },
    onError: (e, attempt) => {
      // Only a definitive pre-commit rejection can release the saved intent.
      // Auth failures may follow an earlier committed request; retain the key.
      // Network errors, 5xx and conflicting keys also keep it for replay.
      if (isAxiosError(e) && [400, 422].includes(e.response?.status ?? 0)) {
        clearPaymentIntent(attempt.ownerId, attempt.invoiceId);
        setPendingPayment(null);
      }
      toast.error(getErrorMessage(e));
    },
  });

  const openPayment = (invoice: InvoiceSummary) => {
    if (!ownerId) return;
    try {
      const saved = readPaymentIntent(ownerId, Number(invoice.id));
      setPendingPayment(saved);
      setPayTarget(invoice);
      setPayAmount(String(saved?.amount ?? invoice.remainingAmount));
      setPayMethod(saved?.method ?? "bank_transfer");
      setPayRef(saved?.referenceCode ?? "");
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const submitPayment = () => {
    if (!ownerId || !payTarget) return;
    try {
      const intent = getOrCreatePaymentIntent(ownerId, Number(payTarget.id), {
        amount: Number(payAmount),
        method: payMethod === "cash" ? "cash" : "bank_transfer",
        referenceCode: payRef || undefined,
      });
      setPendingPayment(intent);
      paymentMutation.mutate({
        ownerId,
        invoiceId: Number(payTarget.id),
        intent,
      });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.set("page", "1");
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý hóa đơn &amp; Thanh toán
          </h1>
          <p className="text-sm text-slate-500">
            Sinh hóa đơn tự động theo kỳ, phát hành, ghi nhận thanh toán nhiều
            đợt và xuất PDF
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <InvoiceGenerationScope
            value={generationContractIds}
            onChange={setGenerationContractIds}
            disabled={generateMutation.isPending}
          />
          <Input
            label="Kỳ sinh HĐ"
            type="month"
            value={genPeriod}
            onChange={(e) => setGenPeriod(e.target.value)}
          />
          <Button
            disabled={!genPeriod || generationContractIds?.length === 0}
            isLoading={generateMutation.isPending}
            onClick={() => generateMutation.mutate()}
          >
            <Sparkles className="h-4 w-4" />
            Sinh hóa đơn
          </Button>
        </div>
      </div>

      <RoomMonthPanel period={genPeriod} />

      {generationIssues.length > 0 && (
        <section
          aria-label="Hóa đơn chưa được tạo"
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <h2 className="font-semibold">Các hợp đồng chưa được tạo hóa đơn</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {generationIssues.map((item) => (
              <li key={item.contractId}>
                {item.roomCode || `Hợp đồng #${item.contractId}`}:{" "}
                {item.reason === "INV_002"
                  ? "Đã có hóa đơn hợp lệ trong kỳ."
                  : item.reason === "INV_003"
                    ? "Thiếu chỉ số điện đúng hợp đồng trong kỳ."
                    : item.reason}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <Input
          label="Tìm hóa đơn hoặc phòng"
          value={keyword}
          onChange={(event) => updateParam("keyword", event.target.value)}
          placeholder="Mã hóa đơn, mã phòng..."
        />
        <input
          type="month"
          aria-label="Lọc theo kỳ hóa đơn"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          value={period}
          onChange={(e) => updateParam("period", e.target.value)}
        />
        <select
          aria-label="Lọc theo trạng thái hóa đơn"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          value={status}
          onChange={(e) => updateParam("status", e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="draft">Nháp</option>
          <option value="unpaid">Chưa thanh toán</option>
          <option value="partially_paid">Thanh toán một phần</option>
          <option value="paid">Đã thanh toán</option>
          <option value="overdue">Quá hạn</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : isError ? (
        <EmptyState
          title="Chưa tải được hóa đơn"
          action={<Button onClick={() => void refetch()}>Thử lại</Button>}
        />
      ) : !data?.data.length ? (
        <EmptyState title="Chưa có hóa đơn nào" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Mã HĐ / Phòng</th>
                <th className="px-4 py-3">Kỳ / Hạn TT</th>
                <th className="px-4 py-3">Tổng tiền</th>
                <th className="px-4 py-3">Đã thu / Còn nợ</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.data.map((inv) => {
                const badge = INVOICE_STATUS_BADGES[inv.status];
                const canPay =
                  inv.status === "unpaid" ||
                  inv.status === "partially_paid" ||
                  inv.status === "overdue";
                return (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {inv.code}
                      </div>
                      <div className="text-xs text-slate-500">
                        {inv.room?.code ?? `#${inv.roomId}`}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>{formatPeriod(inv.period)}</div>
                      <div>Hạn: {formatDate(inv.dueDate)}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {formatVnd(inv.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="text-emerald-700">
                        Thu: {formatVnd(inv.paidAmount)}
                      </div>
                      <div className="font-medium text-red-600">
                        Nợ: {formatVnd(inv.remainingAmount)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setHistoryTarget(inv)}
                        >
                          Lịch sử thu
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={isDownloading}
                          aria-label="PDF"
                          onClick={() =>
                            download(
                              `/admin/invoices/${inv.id}/pdf`,
                              `${inv.code}.pdf`,
                            )
                          }
                        >
                          <FileDown className="h-4 w-4" />
                        </Button>
                        {inv.status === "draft" && (
                          <Button
                            size="sm"
                            onClick={() => issueMutation.mutate(inv.id)}
                          >
                            <Send className="h-3.5 w-3.5" />
                            Phát hành
                          </Button>
                        )}
                        {(canPay ||
                          (ownerId &&
                            hasPaymentIntent(ownerId, Number(inv.id)))) && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openPayment(inv)}
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            {ownerId &&
                            hasPaymentIntent(ownerId, Number(inv.id))
                              ? "Kiểm tra khoản thu"
                              : "Thu tiền"}
                          </Button>
                        )}
                        {(inv.status === "draft" || inv.status === "unpaid") &&
                          Number(inv.paidAmount) === 0 && (
                            <Button
                              size="sm"
                              variant="ghost"
                              aria-label={`Hủy hóa đơn ${inv.code}`}
                              disabled={cancelMutation.isPending}
                              onClick={() => {
                                setCancelTarget(inv);
                                setCancelReason("");
                              }}
                            >
                              <XCircle className="h-4 w-4 text-red-600" />
                            </Button>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {data?.meta && (
        <Pagination
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          onPageChange={(p) => updateParam("page", String(p))}
        />
      )}

      {historyTarget && (
        <PaymentHistoryModal
          key={historyTarget.id}
          invoiceId={historyTarget.id}
          code={historyTarget.code}
          onClose={() => setHistoryTarget(null)}
        />
      )}

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => {
          if (!cancelMutation.isPending) setCancelTarget(null);
        }}
        title={`Hủy hóa đơn — ${cancelTarget?.code ?? ""}`}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Chỉ hủy hóa đơn nháp hoặc chưa thanh toán và chưa nhận tiền. Hóa đơn
            đã hủy vẫn được giữ trong lịch sử.
          </p>
          <Input
            label="Lý do hủy"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
            disabled={cancelMutation.isPending}
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={cancelMutation.isPending}
              onClick={() => setCancelTarget(null)}
            >
              Quay lại
            </Button>
            <Button
              isLoading={cancelMutation.isPending}
              disabled={!cancelReason.trim()}
              onClick={() => {
                if (cancelTarget && cancelReason.trim()) {
                  cancelMutation.mutate({
                    id: cancelTarget.id,
                    reason: cancelReason.trim(),
                  });
                }
              }}
            >
              Xác nhận hủy hóa đơn
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(payTarget)}
        onClose={() => {
          if (!paymentMutation.isPending) setPayTarget(null);
        }}
        title={`Ghi nhận thanh toán — ${payTarget?.code ?? ""}`}
      >
        {payTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Công nợ còn lại:{" "}
              <strong className="text-red-600">
                {formatVnd(payTarget.remainingAmount)}
              </strong>
            </p>
            {pendingPayment && (
              <p
                role="status"
                className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
              >
                Khoản thu đang chờ xác nhận. Giữ nguyên thông tin và xác nhận
                lại để kiểm tra kết quả, không tạo thêm phiếu thu.
              </p>
            )}
            <Input
              disabled={Boolean(pendingPayment) || paymentMutation.isPending}
              label="Số tiền thu (VNĐ)"
              type="number"
              min={1}
              step={1}
              max={Math.min(Number(payTarget.remainingAmount), 999999999999)}
              error={
                payAmount && !Number.isInteger(Number(payAmount))
                  ? "Nhập số tiền nguyên đồng, không dùng phần thập phân"
                  : undefined
              }
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
            />
            <div className="space-y-1">
              <label
                htmlFor="payment-method"
                className="block text-sm font-medium text-slate-700"
              >
                Phương thức
              </label>
              <select
                id="payment-method"
                disabled={Boolean(pendingPayment) || paymentMutation.isPending}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
              >
                <option value="bank_transfer">Chuyển khoản (VietQR)</option>
                <option value="cash">Tiền mặt</option>
              </select>
            </div>
            <Input
              label="Mã giao dịch (tùy chọn)"
              disabled={Boolean(pendingPayment) || paymentMutation.isPending}
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={paymentMutation.isPending}
                onClick={() => setPayTarget(null)}
              >
                Hủy
              </Button>
              <Button
                isLoading={paymentMutation.isPending}
                disabled={
                  !pendingPayment &&
                  (!Number.isInteger(Number(payAmount)) ||
                    Number(payAmount) <= 0 ||
                    Number(payAmount) > 999999999999 ||
                    Number(payAmount) > Number(payTarget.remainingAmount))
                }
                onClick={submitPayment}
              >
                {pendingPayment
                  ? "Xác nhận lại khoản thu"
                  : "Xác nhận thu tiền"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
