import { HandoverCorrectionForm } from "./HandoverCorrectionForm";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button, Input } from "@/shared/components/ui";
import { roomService } from "@/features/room/services/room.service";
import { contractService } from "@/features/contract/services/contract.service";
import { formatDate, formatVnd, getErrorMessage } from "@/shared/utils";
import {
  roomMonthService,
  type RoomMonthPreview,
} from "../services/billing.service";

export function RoomMonthPanel({ period }: { period: string }) {
  const [roomId, setRoomId] = useState(""),
    [contractId, setContractId] = useState("");
  const [readingDate, setReadingDate] = useState(""),
    [reading, setReading] = useState("");
  const [preview, setPreview] = useState<RoomMonthPreview | null>(null);
  const rooms = useQuery({
    queryKey: ["room-month-room-options"],
    queryFn: async () =>
      (await roomService.getAdminRooms({ limit: 100 })).data.data,
  });
  const contracts = useQuery({
    queryKey: ["room-month-contract-options", roomId],
    enabled: Boolean(roomId),
    queryFn: async () =>
      (
        await contractService.getAdminList({
          room_id: Number(roomId),
          limit: 100,
        })
      ).data.data,
  });
  const showPreview =
    preview?.roomId === Number(roomId) && preview?.period === period
      ? preview
      : null;
  const load = useMutation({
    mutationFn: () => roomMonthService.preview(Number(roomId), period),
    onSuccess: (r) => setPreview(r.data.data),
    onError: (e) => {
      setPreview(null);
      toast.error(getErrorMessage(e));
    },
  });
  const finalize = useMutation({
    mutationFn: () =>
      roomMonthService.finalize(Number(roomId), period, showPreview!.version),
    onSuccess: (r) => {
      setPreview(r.data.data);
      toast.success("Đã chốt phân bổ. Có thể sinh hóa đơn cho kỳ này.");
    },
    onError: (e) => {
      setPreview(null);
      toast.error(getErrorMessage(e));
    },
  });
  const saveMeter = useMutation({
    mutationFn: () =>
      roomMonthService.recordBoundary(
        Number(contractId),
        new Date(Date.parse(readingDate + "T00:00:00Z") + 86400000)
          .toISOString()
          .slice(0, 10),
        Number(reading),
      ),
    onSuccess: () => {
      setPreview(null);
      toast.success("Đã lưu mốc điện cuối ngày");
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const selectClass =
    "w-full rounded-lg border border-slate-300 bg-white p-2 text-sm";
  return (
    <details className="rounded-xl border border-slate-200 bg-white p-4">
      <summary className="cursor-pointer font-semibold text-slate-900">
        Điện bàn giao và phân bổ nước khi đổi khách
      </summary>
      <div className="mt-4 space-y-4">
        <p className="text-sm text-slate-600">
          Kỳ {period}: tổng nước 15.000 đồng/phòng/tháng, chia theo ngày ở; ngày
          trống không tính cho khách. Chỉ chốt sau khi tháng kết thúc và đã đủ
          chỉ số đầu/cuối từng đoạn.
        </p>
        <label className="block space-y-1 text-sm font-medium">
          Phòng cần đối chiếu
          <select
            aria-label="Phòng cần đối chiếu"
            className={selectClass}
            value={roomId}
            onChange={(e) => {
              setRoomId(e.target.value);
              setContractId("");
              setPreview(null);
            }}
          >
            <option value="">Chọn phòng</option>
            {rooms.data?.map((r) => (
              <option key={r.id} value={r.id}>
                {r.code} — {r.name}
              </option>
            ))}
          </select>
        </label>
        {(rooms.isError || contracts.isError) && (
          <p role="alert" className="text-sm text-red-700">
            Không tải được danh sách. Vui lòng tải lại trang.
          </p>
        )}
        {roomId && (
          <div className="grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
            <label className="block space-y-1 text-sm font-medium">
              Hợp đồng ghi điện
              <select
                aria-label="Hợp đồng ghi điện"
                className={selectClass}
                value={contractId}
                onChange={(e) => setContractId(e.target.value)}
              >
                <option value="">Chọn hợp đồng</option>
                {contracts.data
                  ?.filter((c) => c.status !== "planned")
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {formatDate(c.startDate)} –{" "}
                      {formatDate(c.endDate)}
                    </option>
                  ))}
              </select>
            </label>
            <Input
              label="Ngày cuối đoạn sử dụng"
              type="date"
              value={readingDate}
              onChange={(e) => setReadingDate(e.target.value)}
            />
            <Input
              label="Chỉ số điện cuối ngày (kWh)"
              type="number"
              min="0"
              step="1"
              value={reading}
              onChange={(e) => setReading(e.target.value)}
            />
            <Button
              variant="outline"
              isLoading={saveMeter.isPending}
              disabled={
                !contractId ||
                !readingDate ||
                reading.trim() === "" ||
                !Number.isInteger(Number(reading)) ||
                Number(reading) < 0
              }
              onClick={() => saveMeter.mutate()}
            >
              Lưu mốc điện
            </Button>
            <p className="text-xs text-slate-500 sm:col-span-2">
              Chỉ số cuối ngày là mốc đầu ngày kế tiếp. Ví dụ bàn giao sau ngày
              10: nhập ngày 10; hợp đồng mới bắt đầu ngày 11 dùng cùng chỉ số.
              Không ước lượng điện theo số ngày.
            </p>
          </div>
        )}
        <Button
          variant="outline"
          disabled={!roomId}
          isLoading={load.isPending}
          onClick={() => load.mutate()}
        >
          Xem trước phân bổ
        </Button>
        {showPreview && (
          <div className="space-y-3" aria-label="Kết quả phân bổ nước">
            <p className="font-medium">
              {showPreview.roomCode} ·{" "}
              {showPreview.id ? "Đã chốt" : "Xem trước"} · Tổng nước{" "}
              {formatVnd(showPreview.totalAmount)}
            </p>
            {showPreview.issues.length > 0 && (
              <ul
                role="status"
                className="list-inside list-disc rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
              >
                {showPreview.issues.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="p-2">Hợp đồng</th>
                    <th className="p-2">Ngày ở</th>
                    <th className="p-2">Nước</th>
                    <th className="p-2">Điện đầu → cuối</th>
                  </tr>
                </thead>
                <tbody>
                  {showPreview.allocations.map((a) => (
                    <tr key={a.contractId} className="border-t">
                      <td className="p-2">
                        {contracts.data?.find((c) => c.id === a.contractId)
                          ?.code ?? "Hợp đồng #" + a.contractId}
                        <br />
                        <span className="text-xs text-slate-500">
                          {formatDate(a.segmentStart)} –{" "}
                          {formatDate(a.segmentEnd)}
                        </span>
                      </td>
                      <td className="p-2">{a.occupiedDays}</td>
                      <td className="p-2">{formatVnd(a.amount)}</td>
                      <td className="p-2">
                        {a.electricOld ?? "Chưa có"} →{" "}
                        {a.electricNew ?? "Chưa có"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <HandoverCorrectionForm
              key={showPreview.version}
              preview={showPreview}
              onSaved={() => {
                setPreview(null);
                load.mutate();
              }}
            />
            {(showPreview.corrections?.length ?? 0) > 0 && (
              <ul
                className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm"
                aria-label="Lịch sử điều chỉnh điện"
              >
                {showPreview.corrections?.map((c) => (
                  <li key={c.id}>
                    Điều chỉnh #{c.id} · {formatDate(c.boundaryDate)}:{" "}
                    {c.readingBefore} → {c.readingAfter} kWh. {c.note}
                  </li>
                ))}
              </ul>
            )}
            {!showPreview.id && (
              <Button
                disabled={!showPreview.ready}
                isLoading={finalize.isPending}
                onClick={() => finalize.mutate()}
              >
                Xác nhận ngày ở và chốt phân bổ
              </Button>
            )}
            <p className="text-xs text-slate-500">
              Sau khi chốt, dữ liệu gốc được giữ nguyên. Chỉ điều chỉnh phân bổ điện bàn giao qua mục có lịch sử ở trên. Hủy hóa đơn
              chưa thu để lập lại vẫn giữ nguyên khoản phân bổ; không thu thêm
              một khoản nước 15.000 đồng cho mỗi hợp đồng.
            </p>
          </div>
        )}
      </div>
    </details>
  );
}
