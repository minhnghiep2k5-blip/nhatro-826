import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button, Input, Modal, Spinner } from "@/shared/components/ui";
import { formatVnd, getErrorMessage } from "@/shared/utils";
import { settlementService } from "../services/settlement.service";
import { billingService } from "../services/billing.service";
const eventLabels: Record<string, string> = {
  room_month_corrected: "Điều chỉnh điện bàn giao (không đổi cọc)",
  deposit_transfer_in_reversed: "Hoàn tác cọc chuyển vào",
  deposit_transfer_out_reversed: "Hoàn tác cọc chuyển đi",
  deposit_transfer_in: "Nhận cọc chuyển từ hợp đồng trước",
  deposit_transfer_out: "Chuyển cọc sang hợp đồng gia hạn",
  payment_reversed: "Hoàn tác khoản thu (không đổi cọc)",
  deposit_receipt_reversed: "Hoàn tác nhận cọc",
  deposit_application_reversed: "Hoàn tác bù nợ từ cọc",
  deposit_received: "Nhận cọc",
  deposit_applied: "Bù nợ từ cọc",
  checkout: "Ghi trả phòng",
  settlement_confirmed: "Hoàn cọc và quyết toán",
};
export function SettlementModal({
  contractId,
  code,
  onClose,
}: {
  contractId: number;
  code: string;
  onClose: () => void;
}) {
  const query = useQueryClient();
  const [reverseId, setReverseId] = useState<number | null>(null),
    [reverseNote, setReverseNote] = useState(""),
    [reverseChecked, setReverseChecked] = useState(false);
  const {
    data: p,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["settlement", contractId],
    queryFn: async () =>
      (await settlementService.preview(contractId)).data.data,
  });
  const [note, setNote] = useState(""),
    [amount, setAmount] = useState(""),
    [reference, setReference] = useState("");
  const [applyReference, setApplyReference] = useState("");
  const [method, setMethod] = useState<"cash" | "bank_transfer">("cash");
  const [checkoutDate, setCheckoutDate] = useState(() =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
      new Date(),
    ),
  );
  const [electricReading, setElectricReading] = useState(""),
    [invoiceId, setInvoiceId] = useState(""),
    [applyAmount, setApplyAmount] = useState("");
  const [refundReference, setRefundReference] = useState(""),
    [refundChecked, setRefundChecked] = useState(false);
  const [transferAmount, setTransferAmount] = useState(""), [transferChecked, setTransferChecked] = useState(false);
  const keys = useRef(new Map<string, string>());
  const key = (action: string, payload: object) => {
    const k = action + JSON.stringify(payload);
    if (!keys.current.has(k)) keys.current.set(k, crypto.randomUUID());
    return keys.current.get(k)!;
  };
  const refresh = () => {
    for (const q of [
      "settlement",
      "admin-contracts",
      "admin-rooms",
      "rooms",
      "admin-invoices",
      "admin-invoice-detail",
      "admin-dashboard",
    ])
      query.invalidateQueries({ queryKey: [q] });
  };
  const action = useMutation({
    mutationFn: async (
      kind:
        | "transfer"
        | "receipt"
        | "checkout"
        | "prepare"
        | "apply"
        | "confirm"
        | "issue"
        | "reverse",
    ) => {
      if (kind === "transfer") {
        const payload = {targetContractId:p!.renewalTarget!.id,amount:Number(transferAmount),expectedVersion:p!.version,note:note.trim()};
        return settlementService.transfer(contractId,{...payload,idempotencyKey:key(kind,payload)});
      }
      if (kind === "reverse") {
        const payload = { eventId: reverseId!, note: reverseNote.trim() };
        return settlementService.reverseDeposit(contractId, reverseId!, {
          note: payload.note,
          idempotencyKey: key(kind, payload),
        });
      }
      if (kind === "receipt") {
        const payload = {
          amount: Number(amount),
          method,
          reference: reference.trim(),
          note: note.trim(),
        };
        return settlementService.receipt(contractId, {
          ...payload,
          idempotencyKey: key(kind, payload),
        });
      }
      if (kind === "checkout") {
        const payload = {
          checkoutDate,
          electricReading: Number(electricReading),
          note: note.trim(),
        };
        return settlementService.checkout(contractId, {
          ...payload,
          idempotencyKey: key(kind, payload),
        });
      }
      if (kind === "prepare") return settlementService.prepare(contractId);
      if (kind === "issue")
        return billingService.issueInvoice(Number(invoiceId));
      if (kind === "apply") {
        const payload = {
          invoiceId: Number(invoiceId),
          amount: Number(applyAmount),
          reference: applyReference.trim(),
          note: note.trim(),
        };
        return settlementService.apply(contractId, {
          ...payload,
          idempotencyKey: key(kind, payload),
        });
      }
      const payload = {
        expectedVersion: p!.version,
        refundReference: refundReference.trim() || undefined,
        note: note.trim(),
      };
      return settlementService.confirm(contractId, {
        ...payload,
        idempotencyKey: key(kind, payload),
      });
    },
    onSuccess: (_data, kind) => {
      refresh();
      keys.current.clear();
      setRefundChecked(false);
      setTransferChecked(false);
      setTransferAmount("");
      setReverseId(null);
      setReverseChecked(false);
      setReverseNote("");
      if (kind === "receipt") {
        setAmount("");
        setReference("");
      }
      if (kind === "apply") {
        setApplyAmount("");
        setApplyReference("");
      }
      toast.success("Đã ghi nhận. Số liệu quyết toán được cập nhật.");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const busy = action.isPending,
    validNote = note.trim().length >= 3,
    selected = p?.invoices.find((i) => i.id === Number(invoiceId));
  return (
    <Modal
      isOpen
      maxWidthClass="max-w-2xl"
      onClose={onClose}
      title={`Cọc và quyết toán ${code}`}
    >
      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <p role="alert">
          Không tải được dữ liệu quyết toán. Đóng và mở lại để thử lại.
        </p>
      ) : (
        p && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
              <p>
                Cọc thỏa thuận
                <br />
                <strong>{formatVnd(p.agreedDeposit)}</strong>
              </p>
              <p>
                Cọc nhận và chuyển vào
                <br />
                <strong>{formatVnd(p.depositReceived)}</strong>
              </p>
              <p>
                Đã bù nợ
                <br />
                <strong>{formatVnd(p.depositApplied)}</strong>
              </p>
              <p>
                Đã hoàn
                <br />
                <strong>{formatVnd(p.depositRefunded)}</strong>
              </p>
              <p>
                Cọc còn giữ
                <br />
                <strong>{formatVnd(p.depositBalance)}</strong>
              </p>
              <p>
                Công nợ còn lại
                <br />
                <strong>{formatVnd(p.totalDebt)}</strong>
              </p>
            </div>
            <p className="text-sm text-slate-600">
              Chỉ ghi nhận khoản tiền đã kiểm tra thực nhận hoặc đã hoàn. Cọc
              thỏa thuận không tự trở thành cọc thực nhận. Quét QR không xác
              nhận đã thu tiền.
            </p>
            {p.status !== "terminated" && (
              <Input
                label="Nội dung đối soát hoặc lý do"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
              />
            )}
            <p className="text-sm">Cọc chuyển vào: {formatVnd(p.depositTransferredIn ?? 0)} · Cọc đã chuyển đi: {formatVnd(p.depositTransferredOut ?? 0)}</p>
            {p.status === "ended" && p.renewalTarget && (
              <details className="rounded-lg border p-3">
                <summary className="cursor-pointer font-semibold">Chuyển cọc sang hợp đồng gia hạn</summary>
                <div className="mt-3 space-y-3">
                  <p>Hợp đồng nhận: <strong>{p.renewalTarget.code}</strong>. Chỉ chuyển sau khi đối chiếu đủ kỳ và hết nợ; không ghi nhận thu tiền mới.</p>
                  <Input label="Số cọc chuyển gia hạn (đồng)" type="number" min="1" max={p.depositBalance} step="1" value={transferAmount} onChange={e=>setTransferAmount(e.target.value)} />
                  <label className="flex gap-2"><input type="checkbox" checked={transferChecked} onChange={e=>setTransferChecked(e.target.checked)} />Tôi đã đối chiếu số dư và hợp đồng nhận cọc</label>
                  <Button disabled={busy || !p.ready || !validNote || !transferChecked || !Number.isInteger(Number(transferAmount)) || Number(transferAmount)<=0 || Number(transferAmount)>p.depositBalance} onClick={()=>action.mutate("transfer")}>Xác nhận chuyển cọc</Button>
                </div>
              </details>
            )}
            {["active", "closing", "ended"].includes(p.status) && (
              <details className="rounded-lg border p-3">
                <summary className="cursor-pointer font-semibold">
                  Ghi nhận cọc thực nhận
                </summary>
                <div className="mt-3 space-y-3">
                  <Input
                    label="Số cọc đã nhận (đồng)"
                    type="number"
                    min="1"
                    step="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                  <label className="block text-sm">
                    Cách nhận cọc
                    <select
                      aria-label="Cách nhận cọc"
                      className="mt-1 w-full rounded border p-2"
                      value={method}
                      onChange={(e) =>
                        setMethod(e.target.value as "cash" | "bank_transfer")
                      }
                    >
                      <option value="cash">Tiền mặt</option>
                      <option value="bank_transfer">Chuyển khoản</option>
                    </select>
                  </label>
                  <Input
                    label="Mã phiếu hoặc tham chiếu nhận cọc"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    maxLength={100}
                  />
                  <Button
                    disabled={
                      busy ||
                      !validNote ||
                      !reference.trim() ||
                      !Number.isInteger(Number(amount)) ||
                      Number(amount) <= 0
                    }
                    onClick={() => action.mutate("receipt")}
                  >
                    Xác nhận đã nhận cọc
                  </Button>
                </div>
              </details>
            )}
            {p.status === "active" && (
              <section className="space-y-3 rounded-lg border p-3">
                <h3 className="font-semibold">Ghi trả phòng</h3>
                <p className="text-sm text-slate-600">
                  Ngày trả phòng vẫn tính tiền thuê. Phòng được mở cho khách
                  mới; hợp đồng cũ chờ chốt nước, công nợ và cọc.
                </p>
                <Input
                  label="Ngày trả phòng"
                  type="date"
                  value={checkoutDate}
                  onChange={(e) => setCheckoutDate(e.target.value)}
                />
                <Input
                  label="Chỉ số điện khi trả phòng (kWh)"
                  type="number"
                  min="0"
                  step="1"
                  value={electricReading}
                  onChange={(e) => setElectricReading(e.target.value)}
                />
                <Button
                  disabled={
                    busy ||
                    !validNote ||
                    !checkoutDate ||
                    electricReading.trim() === "" ||
                    !Number.isInteger(Number(electricReading)) ||
                    Number(electricReading) < 0
                  }
                  onClick={() => action.mutate("checkout")}
                >
                  Xác nhận trả phòng và chờ quyết toán
                </Button>
              </section>
            )}
            {p.issues.length > 0 && p.status !== "terminated" && (
              <ul
                role="status"
                className="list-inside list-disc rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
              >
                {p.issues.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            )}
            {["closing", "ended"].includes(p.status) && (
              <section className="space-y-3">
                <p className="text-sm text-slate-600">
                  Chốt phân bổ nước tại màn hình Hóa đơn trước khi tạo khoản còn
                  thiếu. Hóa đơn cũ được giữ lại, không cộng thêm một hóa đơn
                  quyết toán cho cùng khoản.
                </p>
                <Button
                  variant="outline"
                  disabled={busy || p.missingPeriods.length === 0}
                  onClick={() => action.mutate("prepare")}
                >
                  Tạo hóa đơn còn thiếu
                </Button>
                {p.invoices.length > 0 && (
                  <div className="space-y-3 rounded-lg border p-3">
                    <h3 className="font-semibold">
                      Đối chiếu hóa đơn và bù nợ từ cọc
                    </h3>
                    <select
                      aria-label="Hóa đơn đối soát"
                      className="w-full rounded border p-2 text-sm"
                      value={invoiceId}
                      onChange={(e) => setInvoiceId(e.target.value)}
                    >
                      <option value="">Chọn hóa đơn</option>
                      {p.invoices.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.code} · còn {formatVnd(i.remainingAmount)}
                          {i.status === "draft" ? " · Nháp" : ""}
                        </option>
                      ))}
                    </select>
                    {selected?.status === "draft" && (
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => action.mutate("issue")}
                      >
                        Xác nhận và phát hành hóa đơn
                      </Button>
                    )}
                    <Input
                      label="Số tiền cọc dùng bù nợ (đồng)"
                      type="number"
                      min="1"
                      step="1"
                      value={applyAmount}
                      onChange={(e) => setApplyAmount(e.target.value)}
                    />
                    <Input
                      label="Mã phiếu đối soát bù nợ"
                      value={applyReference}
                      onChange={(e) => setApplyReference(e.target.value)}
                      maxLength={100}
                    />
                    <Button
                      disabled={
                        busy ||
                        !validNote ||
                        !applyReference.trim() ||
                        !selected ||
                        !["unpaid", "partially_paid", "overdue"].includes(
                          selected.status,
                        ) ||
                        !Number.isInteger(Number(applyAmount)) ||
                        Number(applyAmount) <= 0 ||
                        Number(applyAmount) >
                          Math.min(p.depositBalance, selected.remainingAmount)
                      }
                      onClick={() => action.mutate("apply")}
                    >
                      Xác nhận bù nợ từ cọc
                    </Button>
                    <p className="text-xs text-slate-500">
                      Nếu cọc không đủ, ghi khoản khách trả thêm tại màn hình
                      Hóa đơn rồi mở lại quyết toán.
                    </p>
                  </div>
                )}
                <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                  <h3 className="font-semibold">Hoàn cọc và hoàn tất</h3>
                  <p className="text-sm">
                    Cọc còn phải hoàn:{" "}
                    <strong>{formatVnd(p.depositBalance)}</strong>.
                  </p>
                  {p.depositBalance > 0 && (
                    <>
                      <Input
                        label="Mã chứng từ hoàn cọc"
                        value={refundReference}
                        onChange={(e) => setRefundReference(e.target.value)}
                        maxLength={100}
                      />
                      <label className="flex gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={refundChecked}
                          onChange={(e) => setRefundChecked(e.target.checked)}
                        />
                        Tôi đã hoàn đủ số cọc còn giữ và đối chiếu chứng từ
                      </label>
                    </>
                  )}
                  <Button
                    disabled={
                      busy ||
                      !validNote ||
                      !p.ready ||
                      (p.depositBalance > 0 &&
                        (!refundChecked || !refundReference.trim()))
                    }
                    onClick={() => action.mutate("confirm")}
                  >
                    Hoàn tất quyết toán
                  </Button>
                </div>
              </section>
            )}
            {p.status === "terminated" && (
              <p className="rounded-lg bg-emerald-50 p-3 font-medium text-emerald-800">
                Hợp đồng đã kết thúc. Xem sổ đối soát bên dưới để phân biệt giao
                dịch mới với hồ sơ lịch sử.
              </p>
            )}
            <section className="space-y-2">
              <h3 className="font-semibold">Sổ đối soát cọc và trả phòng</h3>
              {p.events.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Chưa có giao dịch được ghi nhận trong sổ mới.
                </p>
              ) : (
                p.events.map((e) => (
                  <div
                    key={e.id}
                    aria-label={`Giao dịch cọc ${e.id}`}
                    className="space-y-2 rounded border border-slate-200 p-2 text-sm"
                  >
                    <strong>
                      {eventLabels[e.kind] ?? e.kind} · {formatVnd(e.amount)}
                    </strong>
                    <p>
                      {e.reference ?? "—"} · {e.note}
                    </p>
                    {e.reversedByEventId && (
                      <p className="text-amber-800">
                        Đã hoàn tác · giao dịch #{e.reversedByEventId}
                      </p>
                    )}
                    {e.reversesEventId && (
                      <p className="text-slate-500">
                        Đảo giao dịch gốc #{e.reversesEventId}
                      </p>
                    )}
                    {e.canReverse && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          setReverseId(e.id);
                          setReverseNote("");
                          setReverseChecked(false);
                        }}
                      >
                        Hoàn tác giao dịch cọc
                      </Button>
                    )}
                  </div>
                ))
              )}
              <p className="text-xs text-slate-500">
                Chỉ sửa giao dịch cọc ghi nhầm trước quyết toán. Cọc đã dùng
                phải hoàn tác bù nợ trước khi đảo nhận cọc. Không chuyển tiền
                ngân hàng hoặc mở lại khoản hoàn cọc đã chốt.
              </p>
              {reverseId &&
                p.events.some((e) => e.id === reverseId && e.canReverse) && (
                  <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <h4 className="font-semibold">
                      Hoàn tác giao dịch cọc #{reverseId}
                    </h4>
                    <Input
                      label="Lý do hoàn tác cọc"
                      value={reverseNote}
                      onChange={(e) => setReverseNote(e.target.value)}
                      maxLength={500}
                      disabled={busy}
                    />
                    <label className="flex gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={reverseChecked}
                        onChange={(e) => setReverseChecked(e.target.checked)}
                        disabled={busy}
                      />
                      Tôi đã đối chiếu và xác nhận giao dịch cọc ghi nhầm
                    </label>
                    <Button
                      disabled={
                        busy || !reverseChecked || reverseNote.trim().length < 3
                      }
                      onClick={() => action.mutate("reverse")}
                    >
                      Xác nhận hoàn tác cọc
                    </Button>
                  </div>
                )}
            </section>
          </div>
        )
      )}
    </Modal>
  );
}
