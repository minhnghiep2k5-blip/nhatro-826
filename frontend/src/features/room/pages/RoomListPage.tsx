import { useSearchParams } from "react-router";
import { EmptyState, Pagination, Spinner } from "@/shared/components/ui";
import { RoomCard } from "../components/RoomCard";
import { RoomLoadError } from "../components/RoomLoadError";
import { RoomFilters } from "../components/RoomFilters";
import { useRooms } from "../hooks/useRooms";
import type { QueryRoomParams } from "../types/room.types";

export const RoomListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const params: QueryRoomParams = {
    keyword: searchParams.get("keyword") || undefined,
    min_price: searchParams.get("min_price")
      ? Number(searchParams.get("min_price"))
      : undefined,
    max_price: searchParams.get("max_price")
      ? Number(searchParams.get("max_price"))
      : undefined,
    occupants: searchParams.get("occupants")
      ? Number(searchParams.get("occupants"))
      : undefined,
    amenity_ids: searchParams.get("amenity_ids") || undefined,
    sort: (searchParams.get("sort") as QueryRoomParams["sort"]) ?? "created_at",
    order: (searchParams.get("order") as QueryRoomParams["order"]) ?? "desc",
    page: Number(searchParams.get("page") ?? "1"),
    limit: 12,
    status:
      (searchParams.get("status") as QueryRoomParams["status"]) || "available",
    min_area: searchParams.has("min_area")
      ? Number(searchParams.get("min_area"))
      : undefined,
    max_area: searchParams.has("max_area")
      ? Number(searchParams.get("max_area"))
      : undefined,
    floor: searchParams.has("floor")
      ? Number(searchParams.get("floor"))
      : undefined,
  };

  const { data, isLoading, isError, refetch } = useRooms(params);

  const onPageChange = (page: number) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(page));
    setSearchParams(next);
  };

  return (
    <div className="site-shell space-y-7 py-10 sm:py-12">
      <div className="page-intro">
        <p className="section-label">Nhà trọ 826</p>
        <h1 className="text-2xl font-bold text-slate-900">
          Danh sách phòng cho thuê
        </h1>
        <p className="text-sm text-slate-500">
          Tìm theo giá thuê, diện tích và tiện ích. Xem chi phí sinh hoạt trong
          từng phòng.
        </p>
      </div>

      <RoomFilters />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : isError ? (
        <RoomLoadError onRetry={() => void refetch()} />
      ) : !data?.data.length ? (
        <EmptyState
          title="Không tìm thấy phòng phù hợp"
          description="Bạn có thể tăng ngân sách hoặc chọn ít tiện ích hơn."
          action={searchParams.size > 0 ? <button className="rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white" onClick={() => setSearchParams({})}>Xem tất cả phòng trống</button> : undefined}
        />
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {data.meta.total} phòng phù hợp với lựa chọn của bạn
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>

          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  );
};
