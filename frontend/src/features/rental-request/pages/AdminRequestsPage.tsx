import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { ROUTES } from '@/routes/routes';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Spinner,
} from '@/shared/components/ui';
import { RENTAL_REQUEST_STATUS_BADGES } from '@/shared/constants/status-badges';
import type { RentalRequestStatus } from '@/shared/types/api.types';
import { formatDate } from '@/shared/utils';
import {
  useAdminRentalRequests,
  useRentalRequestMutations,
} from '../hooks/useRentalRequests';
import type { RentalRequestItem } from '../types/rental-request.types';

export const AdminRequestsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [scheduleTarget, setScheduleTarget] =
    useState<RentalRequestItem | null>(null);
  const [scheduleDate, setScheduleDate] = useState('');
  const [rejectTarget, setRejectTarget] = useState<RentalRequestItem | null>(
    null,
  );
  const [rejectReason, setRejectReason] = useState('');

  const status = (searchParams.get('status') as RentalRequestStatus) || undefined;
  const keyword = searchParams.get('keyword') ?? '';
  const page = Number(searchParams.get('page') ?? '1');

  const { data, isLoading } = useAdminRentalRequests({
    status,
    keyword: keyword || undefined,
    page,
    limit: 10,
  });

  const { scheduleRequest, approveRequest, rejectRequest } =
    useRentalRequestMutations();

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Quản lý yêu cầu thuê phòng
        </h1>
        <p className="text-sm text-slate-500">
          Hẹn lịch xem phòng, duyệt hoặc từ chối yêu cầu và chuyển thành hợp đồng
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="w-full max-w-xs">
          <Input
            placeholder="Tìm tên khách, SĐT, mã phòng..."
            value={keyword}
            onChange={(e) => updateParam('keyword', e.target.value)}
          />
        </div>
        <select
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          value={status ?? ''}
          onChange={(e) => updateParam('status', e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Chờ xử lý</option>
          <option value="scheduled">Đã hẹn xem</option>
          <option value="approved">Đã duyệt</option>
          <option value="converted">Đã lập HĐ</option>
          <option value="rejected">Từ chối</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !data?.data.length ? (
        <EmptyState title="Không có yêu cầu thuê phòng nào" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Phòng</th>
                <th className="px-4 py-3">Dự kiến vào</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.data.map((req) => {
                const badge = RENTAL_REQUEST_STATUS_BADGES[req.status];
                const canHandle =
                  req.status === 'pending' || req.status === 'scheduled';
                return (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {req.fullName}
                      </div>
                      <div className="text-xs text-slate-500">{req.phone}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {req.room?.code ?? `#${req.roomId}`}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>{formatDate(req.expectedMoveInDate)}</div>
                      <div>{req.occupants} người</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        {canHandle && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setScheduleTarget(req);
                                setScheduleDate('');
                              }}
                            >
                              Hẹn xem
                            </Button>
                            <Button
                              size="sm"
                              onClick={() =>
                                approveRequest.mutate({
                                  id: req.id,
                                  markRoomReserved: true,
                                })
                              }
                            >
                              Duyệt
                            </Button>
                          </>
                        )}
                        {(canHandle || req.status === 'approved') && (
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              setRejectTarget(req);
                              setRejectReason('');
                            }}
                          >
                            Từ chối
                          </Button>
                        )}
                        {req.status === 'approved' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              navigate(
                                `${ROUTES.ADMIN_CONTRACTS}?from_request=${req.id}`,
                              )
                            }
                          >
                            Tạo hợp đồng
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {data?.meta && (
        <Pagination
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          onPageChange={(p) => updateParam('page', String(p))}
        />
      )}

      <Modal
        isOpen={Boolean(scheduleTarget)}
        onClose={() => setScheduleTarget(null)}
        title={`Hẹn xem phòng — ${scheduleTarget?.fullName ?? ''}`}
      >
        <div className="space-y-4">
          <Input
            label="Ngày giờ hẹn xem"
            type="datetime-local"
            value={scheduleDate}
            onChange={(e) => setScheduleDate(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setScheduleTarget(null)}>
              Hủy
            </Button>
            <Button
              disabled={!scheduleDate}
              isLoading={scheduleRequest.isPending}
              onClick={() => {
                if (!scheduleTarget || !scheduleDate) return;
                scheduleRequest.mutate(
                  {
                    id: scheduleTarget.id,
                    scheduledViewingAt: new Date(scheduleDate).toISOString(),
                  },
                  { onSuccess: () => setScheduleTarget(null) },
                );
              }}
            >
              Xác nhận lịch hẹn
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Từ chối yêu cầu — ${rejectTarget?.fullName ?? ''}`}
      >
        <div className="space-y-4">
          <Input
            label="Lý do từ chối (bắt buộc)"
            placeholder="Ví dụ: Phòng đã có khách đặt cọc trước"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={!rejectReason.trim()}
              isLoading={rejectRequest.isPending}
              onClick={() => {
                if (!rejectTarget || !rejectReason.trim()) return;
                rejectRequest.mutate(
                  { id: rejectTarget.id, rejectReason: rejectReason.trim() },
                  { onSuccess: () => setRejectTarget(null) },
                );
              }}
            >
              Xác nhận từ chối
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
