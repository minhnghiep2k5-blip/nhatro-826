import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Clock, MapPin, Phone } from 'lucide-react';
import { settingService } from '@/features/setting';
import { ROUTES } from '@/routes/routes';
import { Button, EmptyState, Spinner } from '@/shared/components/ui';
import { RoomCard } from '../components/RoomCard';
import { useRooms } from '../hooks/useRooms';

export const HomePage = () => {
  const { data: roomsData, isLoading } = useRooms({
    status: 'available',
    page: 1,
    limit: 6,
  });

  const { data: houseInfo } = useQuery({
    queryKey: ['house-info'],
    queryFn: async () => (await settingService.getHouseInfo()).data.data,
    staleTime: 5 * 60_000,
  });

  return (
    <div>
      <section className="bg-gradient-to-br from-blue-700 to-indigo-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <h1 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            {houseInfo?.houseName ?? 'Nhà trọ 826'} — An toàn, tiện nghi tại TP.
            Thái Nguyên
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-blue-100 sm:text-base">
            Tra cứu phòng trống trực tuyến, xem bảng giá điện nước minh bạch,
            đăng ký thuê nhanh và hỏi trợ lý AI 24/7.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={ROUTES.ROOMS}>
              <Button variant="secondary" size="lg">
                Xem tất cả phòng trống
              </Button>
            </Link>
          </div>
          {houseInfo && (
            <div className="mt-8 flex flex-wrap gap-6 text-xs text-blue-100 sm:text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {houseInfo.houseAddress}
              </span>
              {houseInfo.ownerPhone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="h-4 w-4" />
                  {houseInfo.ownerPhone}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                Đóng cổng: {houseInfo.gateCloseTime}
              </span>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Phòng đang trống nổi bật
            </h2>
            <p className="text-sm text-slate-500">
              Cập nhật trạng thái thực tế theo thời gian thực
            </p>
          </div>
          <Link to={ROUTES.ROOMS}>
            <Button variant="outline" size="sm">
              Xem tất cả
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : !roomsData?.data.length ? (
          <EmptyState
            title="Hiện chưa có phòng trống"
            description="Bạn có thể xem lại sau hoặc liên hệ trực tiếp chủ trọ 826."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {roomsData.data.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
