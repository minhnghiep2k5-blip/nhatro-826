import { ArrowUpRight, Scan, Users } from "lucide-react";
import { Link } from "react-router";
import { ROUTES } from "@/routes/routes";
import { Badge } from "@/shared/components/ui";
import { ROOM_STATUS_BADGES } from "@/shared/constants/status-badges";
import { formatVnd, resolveUploadUrl } from "@/shared/utils";
import type { RoomSummary } from "../types/room.types";

interface RoomCardProps {
  room: RoomSummary;
  compact?: boolean;
  onSelect?: () => void;
}

export const RoomCard = ({
  room,
  compact = false,
  onSelect,
}: RoomCardProps) => {
  const badge = ROOM_STATUS_BADGES[room.status];
  const detailUrl = ROUTES.ROOM_DETAIL.replace(":slug", room.slug);
  const imageSrc = resolveUploadUrl(room.thumbnailUrl);

  return (
    <Link
      to={detailUrl}
      onClick={onSelect}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg"
    >
      <div
        className={`relative w-full shrink-0 overflow-hidden bg-slate-100 ${compact ? "h-28" : "h-56"}`}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={room.name}
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Phòng {room.code}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white px-1 py-0.5 shadow-sm"><Badge variant={badge.variant}>{badge.label}</Badge></span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 font-semibold text-slate-900">{room.name}</h3>

        </div>

        <p className="text-xl font-semibold text-blue-600">
          {formatVnd(room.price)}
          <span className="text-xs font-normal text-slate-500">/tháng</span>
        </p>

        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Scan size={14} />
            {room.area} m²
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users size={14} />
            {room.maxOccupants} người
          </span>
          <span>Tầng {room.floor}</span>
        </div>

        {!compact && room.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {room.amenities.slice(0, 4).map((a) => (
              <span
                key={a.id}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
              >
                {a.name}
              </span>
            ))}
            {room.amenities.length > 4 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
                +{room.amenities.length - 4}
              </span>
            )}
          </div>
        )}
        {!compact && (
          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="text-slate-500">
              Cọc {formatVnd(room.deposit)}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-blue-700">
              Xem phòng <ArrowUpRight size={16} />
            </span>
          </div>
        )}
      </div>
    </Link>
  );
};
