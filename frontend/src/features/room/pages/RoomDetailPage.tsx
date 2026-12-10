import { isAxiosError } from "axios";
import { useHouseInfo } from "@/features/setting";
import { RoomCostEstimate } from "../components/RoomCostEstimate";
import { RoomLoadError } from "../components/RoomLoadError";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/features/auth";
import { useChatStore } from "@/features/chatbot";
import { RentalRequestModal } from "@/features/rental-request";
import { ROUTES } from "@/routes/routes";
import { Badge, Button, EmptyState, Spinner } from "@/shared/components/ui";
import { ROOM_STATUS_BADGES } from "@/shared/constants/status-badges";
import { formatVnd, resolveUploadUrl } from "@/shared/utils";
import { useRoomDetail } from "../hooks/useRooms";

const serviceUnits: Record<string, string> = {
  per_room: "phòng",
  per_person: "người",
  per_vehicle: "xe",
  per_unit: "đơn vị",
};

export const RoomDetailPage = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openWithPrompt = useChatStore((s) => s.openWithPrompt);
  const { data: house } = useHouseInfo();
  const { data: room, isLoading, error, refetch } = useRoomDetail(slug);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [requestOpen, setRequestOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (
    !room &&
    error &&
    !(isAxiosError(error) && error.response?.status === 404)
  ) {
    return <RoomLoadError onRetry={() => void refetch()} />;
  }

  if (!room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <EmptyState
          title="Không tìm thấy phòng"
          action={
            <Link to={ROUTES.ROOMS}>
              <Button>Quay lại danh sách phòng</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const badge = ROOM_STATUS_BADGES[room.status];
  const images =
    room.images.length > 0
      ? room.images.map((i) => resolveUploadUrl(i.imageUrl))
      : room.thumbnailUrl
        ? [resolveUploadUrl(room.thumbnailUrl)]
        : [];
  const activeImage = images[selectedIdx] ?? images[0];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        to={ROUTES.ROOMS}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách phòng
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {activeImage ? (
              <img
                src={activeImage}
                alt={room.name}
                className="h-72 w-full object-cover sm:h-96"
              />
            ) : (
              <div className="flex h-72 items-center justify-center text-slate-400">
                Chưa có hình ảnh cho phòng {room.code}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer ${
                    idx === selectedIdx
                      ? "border-blue-600"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={src}
                    alt={`${room.name} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Mô tả chi tiết
            </h2>
            <p className="whitespace-pre-line text-sm text-slate-600">
              {room.description ||
                "Chủ trọ đang cập nhật mô tả chi tiết cho phòng này."}
            </p>

            {room.amenities.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-800">
                  Tiện ích đi kèm
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {room.amenities.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>{a.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <RoomCostEstimate key={room.id} room={room} />
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Mã phòng: {room.code}
                </p>
                <h1 className="text-xl font-bold text-slate-900">
                  {room.name}
                </h1>
              </div>
              <Badge variant={badge.variant}>{badge.label}</Badge>
            </div>

            <div className="border-y border-slate-100 py-3">
              <p className="text-2xl font-bold text-blue-600">
                {formatVnd(room.price)}
                <span className="text-sm font-normal text-slate-500">
                  /tháng
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Tiền cọc mặc định: {formatVnd(room.deposit)}
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-slate-500">Diện tích</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {room.area} m²
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-slate-500">Tầng</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  Tầng {room.floor}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2">
                <dt className="text-slate-500">Tối đa</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {room.maxOccupants} người
                </dd>
              </div>
            </dl>

            {room.canRequest ? (
              <Button
                className="w-full"
                size="lg"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate(ROUTES.LOGIN, {
                      state: { from: location.pathname },
                    });
                    return;
                  }
                  setRequestOpen(true);
                }}
              >
                Đăng ký thuê phòng
              </Button>
            ) : (
              <Button className="w-full" size="lg" disabled>
                Phòng hiện không trống
              </Button>
            )}

            <Button
              variant="outline"
              className="w-full"
              onClick={() =>
                openWithPrompt(
                  `Cho mình hỏi thêm thông tin về phòng ${room.code} (${room.name}) nhé`,
                )
              }
            >
              Hỏi trợ lý AI về phòng này
            </Button>
          </div>

          {requestOpen && (
            <RentalRequestModal
              isOpen={requestOpen}
              onClose={() => setRequestOpen(false)}
              roomId={room.id}
              roomName={`${room.code} — ${room.name}`}
              maxOccupants={room.maxOccupants}
            />
          )}

          {room.pricing && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5 text-sm">
              <h3 className="font-semibold text-slate-900">
                Chi phí điện, nước &amp; dịch vụ
              </h3>
              {room.pricing.electric && (
                <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-slate-600">
                  <span>Tiền điện</span>
                  <span className="font-medium text-slate-900">
                    {formatVnd(room.pricing.electric.unitPrice)}/kWh
                  </span>
                </div>
              )}
              {room.pricing.water && (
                <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-slate-600">
                  <span>Tiền nước</span>
                  <span className="font-medium text-slate-900">
                    {formatVnd(room.pricing.water.unitPrice)}/phòng/tháng
                  </span>
                </div>
              )}
              {room.pricing.services.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-slate-600"
                >
                  <span>{s.name}</span>
                  <span className="font-medium text-slate-900">
                    {formatVnd(s.unitPrice)}/
                    {serviceUnits[s.unitType] ?? "đơn vị"}
                  </span>
                </div>
              ))}
            </div>
          )}
          <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 text-sm">
            <h2 className="font-semibold">Nội quy nhà trọ</h2>
            {house?.gateCloseTime && (
              <p>Giờ đóng cổng: {house.gateCloseTime}</p>
            )}
            <button
              className="font-medium text-blue-700 hover:underline"
              onClick={() =>
                openWithPrompt("Cho mình hỏi nội quy của Nhà trọ 826?")
              }
            >
              Hỏi trợ lý về nội quy
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
};
