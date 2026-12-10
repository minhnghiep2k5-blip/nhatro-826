import { Link, useSearchParams } from 'react-router';
import { ROUTES } from '@/routes/routes';
import {
  Badge,
  Button,
  EmptyState,
  Pagination,
  Spinner,
} from '@/shared/components/ui';
import { RENTAL_REQUEST_STATUS_BADGES } from '@/shared/constants/status-badges';
import { formatDate, formatVnd } from '@/shared/utils';
import {
  useMyRentalRequests,
  useRentalRequestMutations,
} from '../hooks/useRentalRequests';

export const MyRequestsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') ?? '1');

  const { data, isLoading, isError, refetch } = useMyRentalRequests({ page, limit: 10 });
  const { cancelRequest } = useRentalRequestMutations();

  const onPageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Yêu cầu thuê phòng của tôi
          </h1>
          <p className="text-sm text-slate-500">
            Theo dõi lịch hẹn xem phòng và trạng thái xét duyệt từ chủ trọ 826
          </p>
        </div>
        <Link to={ROUTES.ROOMS}>
          <Button variant="outline" size="sm">
            Tìm phòng khác
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : isError ? (
        <EmptyState title="Chưa tải được dữ liệu" description="Kiểm tra kết nối và thử lại." action={<Button onClick={() => void refetch()}>Thử lại</Button>} />
      ) : !data?.data.length ? (
        <EmptyState
          title="Bạn chưa gửi yêu cầu thuê nào"
          description="Hãy chọn một phòng trống phù hợp và bấm Đăng ký thuê."
          action={
            <Link to={ROUTES.ROOMS}>
              <Button>Xem phòng trống</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {data.data.map((req) => {
            const badge = RENTAL_REQUEST_STATUS_BADGES[req.status];
            const canCancel =
              req.status === 'pending' || req.status === 'scheduled';
            return (
              <div
                key={req.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-slate-900">
                        {req.room
                          ? `${req.room.code} — ${req.room.name}`
                          : `Phòng #${req.roomId}`}
                      </h2>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>
                    {req.room && (
                      <p className="text-sm font-medium text-blue-600">
                        {formatVnd(req.room.price)}/tháng
                      </p>
                    )}
                  </div>
                  {canCancel && (
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={cancelRequest.isPending}
                      onClick={() => {
                        if (window.confirm('Xác nhận hủy yêu cầu thuê này?')) {
                          cancelRequest.mutate(req.id);
                        }
                      }}
                    >
                      Hủy yêu cầu
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-3">
                  <div>
                    Dự kiến vào ở:{' '}
                    <span className="font-medium text-slate-900">
                      {formatDate(req.expectedMoveInDate)}
                    </span>
                  </div>
                  <div>
                    Số người ở:{' '}
                    <span className="font-medium text-slate-900">
                      {req.occupants} người
                    </span>
                  </div>
                  <div>
                    Ngày gửi:{' '}
                    <span className="font-medium text-slate-900">
                      {formatDate(req.createdAt)}
                    </span>
                  </div>
                </div>

                {req.scheduledViewingAt && (
                  <div className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900">
                    Lịch hẹn xem phòng:{' '}
                    <strong>{formatDate(req.scheduledViewingAt)}</strong>
                  </div>
                )}

                {req.rejectReason && (
                  <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">
                    Lý do từ chối: <strong>{req.rejectReason}</strong>
                  </div>
                )}
              </div>
            );
          })}

          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
};
