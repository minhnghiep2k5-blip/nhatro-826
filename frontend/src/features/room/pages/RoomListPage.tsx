import { useSearchParams } from 'react-router';
import { EmptyState, Pagination, Spinner } from '@/shared/components/ui';
import { RoomCard } from '../components/RoomCard';
import { RoomFilters } from '../components/RoomFilters';
import { useRooms } from '../hooks/useRooms';
import type { QueryRoomParams } from '../types/room.types';

export const RoomListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const params: QueryRoomParams = {
    keyword: searchParams.get('keyword') || undefined,
    min_price: searchParams.get('min_price')
      ? Number(searchParams.get('min_price'))
      : undefined,
    max_price: searchParams.get('max_price')
      ? Number(searchParams.get('max_price'))
      : undefined,
    occupants: searchParams.get('occupants')
      ? Number(searchParams.get('occupants'))
      : undefined,
    amenity_ids: searchParams.get('amenity_ids') || undefined,
    sort:
      (searchParams.get('sort') as QueryRoomParams['sort']) ?? 'created_at',
    order: (searchParams.get('order') as QueryRoomParams['order']) ?? 'desc',
    page: Number(searchParams.get('page') ?? '1'),
    limit: 12,
    status: 'available',
  };

  const { data, isLoading } = useRooms(params);

  const onPageChange = (page: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(page));
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Danh sách phòng cho thuê
        </h1>
        <p className="text-sm text-slate-500">
          Lọc theo khoảng giá, số người và tiện ích phù hợp nhu cầu của bạn
        </p>
      </div>

      <RoomFilters />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !data?.data.length ? (
        <EmptyState
          title="Không tìm thấy phòng phù hợp"
          description="Hãy thử nới lỏng điều kiện lọc giá hoặc tiện ích."
        />
      ) : (
        <>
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
