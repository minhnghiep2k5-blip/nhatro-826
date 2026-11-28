import { Link } from 'react-router';
import { ROUTES } from '@/routes/routes';
import { Badge } from '@/shared/components/ui';
import { ROOM_STATUS_BADGES } from '@/shared/constants/status-badges';
import { formatVnd, resolveUploadUrl } from '@/shared/utils';
import type { RoomSummary } from '../types/room.types';

interface RoomCardProps {
  room: RoomSummary;
  compact?: boolean;
}

export const RoomCard = ({ room, compact = false }: RoomCardProps) => {
  const badge = ROOM_STATUS_BADGES[room.status];
  const detailUrl = ROUTES.ROOM_DETAIL.replace(':slug', room.slug);
  const imageSrc = resolveUploadUrl(room.thumbnailUrl);

  return (
    <Link
      to={detailUrl}
      className="group block overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-blue-300 hover:shadow-md"
    >
      <div
        className={`w-full overflow-hidden bg-slate-100 ${compact ? 'h-28' : 'h-48'}`}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={room.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Phòng {room.code}
          </div>
        )}
      </div>

      <div className="space-y-2 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-semibold text-slate-900">{room.name}</h3>
          <Badge variant={badge.variant}>{badge.label}</Badge>
        </div>

        <p className="text-base font-bold text-blue-600">
          {formatVnd(room.price)}
          <span className="text-xs font-normal text-slate-500">/tháng</span>
        </p>

        <p className="text-xs text-slate-500">
          {room.area} m² • Tầng {room.floor} • Tối đa {room.maxOccupants} người
        </p>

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
      </div>
    </Link>
  );
};
