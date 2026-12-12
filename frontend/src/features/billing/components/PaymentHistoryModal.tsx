import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button, Input, Modal, Spinner } from "@/shared/components/ui";
import { formatDate, formatVnd, getErrorMessage } from "@/shared/utils";
import { billingService } from "../services/billing.service";
export function PaymentHistoryModal({
  invoiceId,
  code,
  onClose,
}: {
  invoiceId: number;
  code: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [currentId, setCurrentId] = useState(invoiceId);
  const [selected, setSelected] = useState<number | null>(null),
    [note, setNote] = useState(""),
    [checked, setChecked] = useState(false);
  const keys = useRef(new Map<string, string>());
  const {
    data: invoice,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-invoice-detail", currentId],
    queryFn: async () =>
      (await billingService.getAdminInvoiceDetail(currentId)).data.data,
  });
  const reverse = useMutation({
    mutationFn: async () => {
      const signature = selected + ":" + note.trim();
      if (!keys.current.has(signature))
        keys.current.set(signature, crypto.randomUUID());
      return billingService.reversePayment(selected!, {
        idempotencyKey: keys.current.get(signature)!,
        note: note.trim(),
      });
    },
    onSuccess: () => {
      for (const key of [
        "admin-invoice-detail",
        "admin-invoices",
        "admin-dashboard",
        "admin-revenue",
        "settlement",
      ])
        queryClient.invalidateQueries({ queryKey: [key] });
      setSelected(null);
      setNote("");
      setChecked(false);
      keys.current.clear();
      toast.success("Đã hoàn tác khoản thu và cập nhật công nợ");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const chosen = invoice?.payments.find((p) => p.id === selected);
  return (
    <Modal
      isOpen
      onClose={() => {
        if (!reverse.isPending) onClose();
      }}
      title={`Lịch sử hóa đơn ${invoice?.code ?? code}`}
      maxWidthClass="max-w-2xl"
    >
      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p role="alert">Không tải được lịch sử. Đóng và mở lại để thử lại.</p>
      ) : (
        invoice && (
          <div className="space-y-4">
            {(invoice.replacesInvoice ||
              invoice.replacementInvoice ||
              invoice.cancelReason) && (
              <section
                className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm"
                aria-label="Lịch sử thay thế hóa đơn"
              >
                <h3 className="font-semibold">Liên kết hóa đơn thay thế</h3>
                {invoice.cancelReason && (
                  <p className="break-words">
                    Lý do hủy: {invoice.cancelReason}
                  </p>
                )}
                {invoice.replacesInvoice && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={reverse.isPending}
                    onClick={() => {
                      setCurrentId(invoice.replacesInvoice!.id);
                      setSelected(null);
                      setChecked(false);
                    }}
                  >
                    Xem hóa đơn trước
                  </Button>
                )}
                {invoice.replacementInvoice && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={reverse.isPending}
                    onClick={() => {
                      setCurrentId(invoice.replacementInvoice!.id);
                      setSelected(null);
                      setChecked(false);
                    }}
                  >
                    Xem hóa đơn thay thế
                  </Button>
                )}
              </section>
            )}
            <p className="text-sm">
              Tổng tiền gốc: <strong>{formatVnd(invoice.totalAmount)}</strong>
              {invoice.status === "cancelled"
                ? " · Đã hủy, không còn phải thu"
                : ""}
            </p>
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              Đã thu hợp lệ: <strong>{formatVnd(invoice.paidAmount)}</strong>
              <br />
              Còn phải thu:{" "}
              <strong>{formatVnd(invoice.remainingAmount)}</strong>
            </div>
            <p className="text-sm text-slate-600">
              Hoàn tác dùng để sửa khoản thu ghi nhầm và khôi phục công nợ.
              Không thực hiện hoàn tiền ngân hàng. Phiếu gốc và lý do được giữ
              trong lịch sử.
            </p>
            {invoice.payments.length === 0 ? (
              <p>Chưa có khoản thu.</p>
            ) : (
              invoice.payments.map((p) => (
                <article
                  key={p.id}
                  className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong>{formatVnd(p.amount)}</strong>
                    <span>
                      {p.reversedAt ? "Đã hoàn tác" : "Khoản thu hợp lệ"}
                    </span>
                  </div>
                  <p>
                    {p.method === "deposit"
                      ? "Bù nợ từ cọc"
                      : p.method === "cash"
                        ? "Tiền mặt"
                        : "Chuyển khoản"}{" "}
                    · {formatDate(p.paidAt)}
                  </p>
                  <p className="break-words">
                    Tham chiếu: {p.referenceCode ?? "—"}
                  </p>
                  {p.reversedAt ? (
                    <p className="break-words text-amber-800">
                      Hoàn tác {formatDate(p.reversedAt)}: {p.reversalReason}
                    </p>
                  ) : p.canReverse ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={reverse.isPending}
                      onClick={() => {
                        setSelected(p.id);
                        setNote("");
                        setChecked(false);
                      }}
                    >
                      Hoàn tác khoản thu
                    </Button>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Không hoàn tác tại đây: khoản từ cọc hoặc hợp đồng đã
                      quyết toán.
                    </p>
                  )}
                </article>
              ))
            )}
            {chosen && chosen.canReverse && (
              <section className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <h3 className="font-semibold">
                  Xác nhận hoàn tác {formatVnd(chosen.amount)}
                </h3>
                <Input
                  label="Lý do hoàn tác khoản thu"
                  value={note}
                  maxLength={500}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={reverse.isPending}
                />
                <label className="flex gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                    disabled={reverse.isPending}
                  />
                  Tôi đã đối chiếu phiếu thu và xác nhận khoản này ghi nhầm
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={
                      reverse.isPending || !checked || note.trim().length < 3
                    }
                    onClick={() => reverse.mutate()}
                  >
                    Xác nhận hoàn tác
                  </Button>
                  <Button
                    variant="outline"
                    disabled={reverse.isPending}
                    onClick={() => setSelected(null)}
                  >
                    Quay lại
                  </Button>
                </div>
              </section>
            )}
          </div>
        )
      )}
    </Modal>
  );
}
