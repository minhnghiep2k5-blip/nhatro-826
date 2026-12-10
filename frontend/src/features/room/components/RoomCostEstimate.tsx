import { useState } from "react";
import { Calculator } from "lucide-react";
import { Input } from "@/shared/components/ui";
import { formatVnd } from "@/shared/utils";
import type { RoomDetail } from "../types/room.types";

const units: Record<string, string> = {
  per_room: "phòng",
  per_person: "người",
  per_vehicle: "xe",
  per_unit: "đơn vị",
};

export const RoomCostEstimate = ({ room }: { room: RoomDetail }) => {
  const [electricity, setElectricity] = useState(40);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const pricing = room.pricing;
  if (!pricing?.electric || !pricing.water) return null;

  const electricAmount = electricity * pricing.electric.unitPrice;
  const serviceAmount = pricing.services.reduce(
    (total, service) =>
      total + (quantities[service.id] ?? 0) * service.unitPrice,
    0,
  );
  const total =
    room.price + electricAmount + pricing.water.unitPrice + serviceAmount;

  return (
    <section className="surface space-y-5 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <Calculator size={22} className="text-blue-700" />
        <h2 className="text-lg font-semibold">Ước tính chi phí mỗi tháng</h2>
      </div>
      <p className="text-sm leading-6 text-slate-500">
        Nhập mức điện dự kiến và số lượng dịch vụ bạn sử dụng. Hóa đơn thực tế
        căn cứ hợp đồng, chỉ số điện và dịch vụ đã đăng ký.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Điện dự kiến (kWh/tháng)"
          type="number"
          min={0}
          max={10000}
          value={electricity}
          onChange={(event) =>
            setElectricity(
              Math.max(0, Math.min(10000, Number(event.target.value))),
            )
          }
        />
        {pricing.services.map((service) => (
          <Input
            key={service.id}
            label={service.name + " (" + units[service.unitType] + ")"}
            type="number"
            min={0}
            max={service.unitType === "per_room" ? 1 : 100}
            value={quantities[service.id] ?? 0}
            onChange={(event) =>
              setQuantities((previous) => ({
                ...previous,
                [service.id]: Math.max(
                  0,
                  Math.min(
                    service.unitType === "per_room" ? 1 : 100,
                    Number(event.target.value),
                  ),
                ),
              }))
            }
          />
        ))}
      </div>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Tiền phòng</dt>
          <dd>{formatVnd(room.price)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Điện · {electricity} kWh</dt>
          <dd>{formatVnd(electricAmount)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Nước · 1 phòng/tháng</dt>
          <dd>{formatVnd(pricing.water.unitPrice)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Dịch vụ đã chọn</dt>
          <dd>{formatVnd(serviceAmount)}</dd>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <dt className="font-medium">Tổng dự kiến / tháng</dt>
          <dd
            aria-live="polite"
            className="text-2xl font-semibold text-blue-700"
          >
            {formatVnd(total)}
          </dd>
        </div>
      </dl>
      <p className="text-xs text-slate-500">
        Tiền cọc ban đầu được ghi riêng là {formatVnd(room.deposit)}.
      </p>
    </section>
  );
};
