import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button, Input } from "@/shared/components/ui";
import { getErrorMessage, formatDate } from "@/shared/utils";
import {
  roomMonthService,
  type RoomMonthPreview,
} from "../services/billing.service";

export function HandoverCorrectionForm({
  preview,
  onSaved,
}: {
  preview: RoomMonthPreview;
  onSaved: () => void;
}) {
  const [outgoing, setOutgoing] = useState("");
  const [reading, setReading] = useState("");
  const [note, setNote] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const retry = useRef({ fingerprint: "", key: "" });
  const client = useQueryClient();
  const segments = [...preview.allocations].sort((a, b) =>
    a.segmentStart.localeCompare(b.segmentStart),
  );
  const pairs = segments
    .slice(0, -1)
    .filter(
      (a, i) =>
        new Date(Date.parse(a.segmentEnd + "T00:00:00Z") + 86400000)
          .toISOString()
          .slice(0, 10) === segments[i + 1].segmentStart,
    );
  const selected = segments.find((a) => a.contractId === Number(outgoing));
  const mutation = useMutation({
    mutationFn: async () => {
      const body = {
        roomId: preview.roomId,
        period: preview.period,
        expectedVersion: preview.version,
        outgoingContractId: Number(outgoing),
        readingValue: Number(reading),
        note: note.trim(),
      };
      const fingerprint = JSON.stringify(body);
      if (retry.current.fingerprint !== fingerprint)
        retry.current = { fingerprint, key: crypto.randomUUID() };
      return roomMonthService.correctHandover({
        ...body,
        idempotencyKey: retry.current.key,
      });
    },
    onSuccess: () => {
      setConfirmed(false);
      toast.success(
        "Đã lưu điều chỉnh. Hãy xem lại phân bổ và lập hóa đơn thay thế.",
      );
      void client.invalidateQueries({ queryKey: ["invoices"] });
      onSaved();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  if (!preview.id || !pairs.length) return null;
  return (
    <details className="rounded-lg border border-amber-200 p-3">
      <summary className="cursor-pointer font-medium">
        Điều chỉnh điện bàn giao của kỳ đã chốt
      </summary>
      <div className="mt-3 space-y-3">
        <p className="text-sm text-slate-600">
          Chỉ sửa phân bổ điện giữa hai hợp đồng nối tiếp. Cần hủy các hóa đơn
          chưa thu của kỳ trước; hợp đồng đã quyết toán không được điều chỉnh.
          Tổng điện và tiền nước của cả kỳ giữ nguyên. Mốc ghi ban đầu và hóa
          đơn cũ được giữ trong lịch sử.
        </p>
        <label className="block text-sm">
          Hợp đồng bàn giao
          <select
          aria-label="Hợp đồng bàn giao"
            className="mt-1 w-full rounded border p-2"
            value={outgoing}
            onChange={(e) => {
              setOutgoing(e.target.value);
              setConfirmed(false);
            }}
            disabled={mutation.isPending}
          >
            <option value="">Chọn đoạn bàn giao</option>
            {pairs.map((a) => (
              <option key={a.contractId} value={a.contractId}>
                Hợp đồng #{a.contractId} · kết thúc {formatDate(a.segmentEnd)}
              </option>
            ))}
          </select>
        </label>
        {selected && (
          <p className="text-sm">
            Chỉ số bàn giao đang dùng: {selected.electricNew} kWh
          </p>
        )}
        <Input
          label="Chỉ số bàn giao đã đối chiếu (kWh)"
          type="number"
          min="0"
          step="1"
          value={reading}
          disabled={mutation.isPending}
          onChange={(e) => {
            setReading(e.target.value);
            setConfirmed(false);
          }}
        />
        <Input
          label="Lý do và căn cứ điều chỉnh"
          value={note}
          maxLength={500}
          disabled={mutation.isPending}
          onChange={(e) => {
            setNote(e.target.value);
            setConfirmed(false);
          }}
        />
        <label className="flex gap-2 text-sm">
          <input
            type="checkbox"
            checked={confirmed}
            disabled={mutation.isPending}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          Tôi đã đối chiếu mốc điện với hai bên và xác nhận điều chỉnh
        </label>
        <Button
          disabled={
            !confirmed ||
            !outgoing ||
            !reading.trim() ||
            !Number.isInteger(Number(reading)) ||
            Number(reading) < 0 ||
            note.trim().length < 3
          }
          isLoading={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          Lưu điều chỉnh có lịch sử
        </Button>
      </div>
    </details>
  );
}
