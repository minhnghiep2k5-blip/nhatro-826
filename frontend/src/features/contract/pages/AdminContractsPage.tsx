import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileDown, Plus, RefreshCw, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { roomKeys } from '@/features/room';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Spinner,
} from '@/shared/components/ui';
import { CONTRACT_STATUS_BADGES } from '@/shared/constants/status-badges';
import { useBlobDownload } from '@/shared/hooks/useBlobDownload';
import type { ContractStatus } from '@/shared/types/api.types';
import { formatDate, formatVnd, getErrorMessage } from '@/shared/utils';
import {
  contractService,
  type ContractItem,
} from '../services/contract.service';

export const AdminContractsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { download, isDownloading } = useBlobDownload();

  const [createOpen, setCreateOpen] = useState(
    () => Boolean(searchParams.get('from_request')),
  );
  const [activateTarget, setActivateTarget] = useState<ContractItem | null>(null);
  const [electricReading, setElectricReading] = useState('');
  const [renewTarget, setRenewTarget] = useState<ContractItem | null>(null);
  const [terminateTarget, setTerminateTarget] = useState<ContractItem | null>(
    null,
  );

  // Create form state
  const [roomId, setRoomId] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [startDate, setStartDate] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [endDate, setEndDate] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('2000000');
  const [deposit, setDeposit] = useState('2000000');
  const [occupants, setOccupants] = useState('1');

  // Renew / Terminate states
  const [newEndDate, setNewEndDate] = useState('');
  const [terminatedAt, setTerminatedAt] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [depositRefund, setDepositRefund] = useState('0');
  const [terminationNote, setTerminationNote] = useState('');

  const status = (searchParams.get('status') as ContractStatus) || undefined;
  const keyword = searchParams.get('keyword') ?? '';
  const page = Number(searchParams.get('page') ?? '1');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-contracts', { status, keyword, page }],
    queryFn: async () =>
      (
        await contractService.getAdminList({
          status,
          keyword: keyword || undefined,
          page,
          limit: 10,
        })
      ).data,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-contracts'] });
    queryClient.invalidateQueries({ queryKey: roomKeys.all });
  };

  const createMutation = useMutation({
    mutationFn: () =>
      contractService.create({
        roomId: Number(roomId),
        rentalRequestId: searchParams.get('from_request')
          ? Number(searchParams.get('from_request'))
          : undefined,
        startDate,
        endDate,
        monthlyRent: Number(monthlyRent),
        deposit: Number(deposit),
        occupants: Number(occupants),
        tenants: [{ tenantId: Number(tenantId), isRepresentative: true }],
      }),
    onSuccess: () => {
      invalidate();
      setCreateOpen(false);
      toast.success('Đã lập hợp đồng thành công');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const renewMutation = useMutation({
    mutationFn: () =>
      contractService.renew(renewTarget!.id, { newEndDate }),
    onSuccess: () => {
      invalidate();
      setRenewTarget(null);
      toast.success('Đã lập gia hạn chờ hiệu lực; hợp đồng hiện tại vẫn giữ nguyên');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const activateMutation = useMutation({
    mutationFn: () => contractService.activate(activateTarget!.id, Number(electricReading)),
    onSuccess: () => {
      invalidate();
      setActivateTarget(null);
      toast.success('Đã xác nhận bàn giao và kích hoạt hợp đồng gia hạn');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const terminateMutation = useMutation({
    mutationFn: () =>
      contractService.terminate(terminateTarget!.id, {
        terminatedAt,
        depositRefund: Number(depositRefund),
        terminationNote,
      }),
    onSuccess: () => {
      invalidate();
      setTerminateTarget(null);
      toast.success('Đã thanh lý hợp đồng và trả phòng về Trống');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý hợp đồng
          </h1>
          <p className="text-sm text-slate-500">
            Lập hợp đồng, gia hạn, thanh lý và xuất bản in PDF
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Lập hợp đồng
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="w-full max-w-xs">
          <Input
            placeholder="Tìm mã HĐ, mã phòng, tên khách..."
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
          <option value="planned">Chờ hiệu lực</option>
          <option value="active">Hiệu lực</option>
          <option value="ended">Đã kết thúc</option>
          <option value="terminated">Thanh lý trước hạn</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !data?.data.length ? (
        <EmptyState title="Chưa có hợp đồng nào" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Mã HĐ / Phòng</th>
                <th className="px-4 py-3">Khách đại diện</th>
                <th className="px-4 py-3">Thời hạn</th>
                <th className="px-4 py-3">Giá thuê / Cọc</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.data.map((c) => {
                const badge = CONTRACT_STATUS_BADGES[c.status];
                const rep = c.tenants.find((t) => t.isRepresentative);
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {c.code}
                      </div>
                      <div className="text-xs text-slate-500">
                        {c.room?.code ?? `#${c.roomId}`}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">
                        {rep?.fullName ?? '—'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {rep?.phone ?? ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatDate(c.startDate)} → {formatDate(c.endDate)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold text-blue-600">
                        {formatVnd(c.monthlyRent)}
                      </div>
                      <div className="text-slate-500">
                        Cọc: {formatVnd(c.deposit)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={isDownloading}
                          aria-label="Tải PDF"
                          onClick={() =>
                            download(
                              `/admin/contracts/${c.id}/pdf`,
                              `${c.code}.pdf`,
                            )
                          }
                        >
                          <FileDown className="h-4 w-4" />
                        </Button>
                        {c.status === 'planned' && (
                          <Button size="sm" variant="outline" onClick={() => { setActivateTarget(c); setElectricReading(''); }}>
                            Xác nhận bàn giao
                          </Button>
                        )}
                        {c.status === 'active' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRenewTarget(c);
                                setNewEndDate('');
                              }}
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Gia hạn
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => {
                                setTerminateTarget(c);
                                setDepositRefund(String(c.deposit));
                              }}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Thanh lý
                            </Button>
                          </>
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
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Lập hợp đồng thuê phòng"
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="ID Phòng"
              type="number"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
            />
            <Input
              label="ID Khách thuê đại diện"
              type="number"
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
            />
            <Input
              label="Ngày bắt đầu"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
            <Input
              label="Ngày kết thúc"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <Input
              label="Giá thuê/tháng (VNĐ)"
              type="number"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
            />
            <Input
              label="Tiền cọc (VNĐ)"
              type="number"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
            />
          </div>
          <Input
            label="Số người ở"
            type="number"
            value={occupants}
            onChange={(e) => setOccupants(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Hủy
            </Button>
            <Button
              isLoading={createMutation.isPending}
              disabled={!roomId || !tenantId || !endDate}
              onClick={() => createMutation.mutate()}
            >
              Tạo hợp đồng
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(renewTarget)}
        onClose={() => setRenewTarget(null)}
        title={`Gia hạn hợp đồng ${renewTarget?.code ?? ''}`}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Gia hạn bắt đầu từ ngày kế tiếp ngày kết thúc hiện tại. Hợp đồng hiện tại vẫn có hiệu lực. Đến ngày bắt đầu, cần xác nhận chỉ số điện bàn giao để kích hoạt.</p>
          <Input
            label="Ngày kết thúc mới"
            type="date"
            value={newEndDate}
            onChange={(e) => setNewEndDate(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRenewTarget(null)}>
              Hủy
            </Button>
            <Button
              disabled={!newEndDate}
              isLoading={renewMutation.isPending}
              onClick={() => renewMutation.mutate()}
            >
              Xác nhận gia hạn
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={Boolean(activateTarget)} onClose={() => setActivateTarget(null)} title={`Bàn giao gia hạn ${activateTarget?.code ?? ''}`}>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Ngày bắt đầu: {activateTarget ? formatDate(activateTarget.startDate) : ''}. Chỉ xác nhận khi đến ngày hiệu lực và đã đối chiếu chỉ số tại thời điểm bàn giao. Không dùng lại chỉ số đầu hợp đồng cũ.</p>
          <Input label="Chỉ số điện bàn giao (kWh)" type="number" min="0" step="1" value={electricReading} onChange={(e) => setElectricReading(e.target.value)} />
          <p className="text-sm text-slate-500">Thao tác này kết thúc hợp đồng cũ và kích hoạt gia hạn; lịch sử hóa đơn được giữ nguyên. Tiền cọc thỏa thuận không được tự ghi thành khoản đã nhận.</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setActivateTarget(null)}>Đóng</Button>
            <Button isLoading={activateMutation.isPending} disabled={electricReading.trim() === '' || !Number.isInteger(Number(electricReading)) || Number(electricReading) < 0} onClick={() => activateMutation.mutate()}>Kích hoạt gia hạn</Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(terminateTarget)}
        onClose={() => setTerminateTarget(null)}
        title={`Thanh lý hợp đồng ${terminateTarget?.code ?? ''}`}
      >
        <div className="space-y-3">
          <Input
            label="Ngày thanh lý"
            type="date"
            value={terminatedAt}
            onChange={(e) => setTerminatedAt(e.target.value)}
          />
          <Input
            label="Tiền cọc hoàn lại (VNĐ)"
            type="number"
            value={depositRefund}
            onChange={(e) => setDepositRefund(e.target.value)}
          />
          <Input
            label="Ghi chú quyết toán"
            value={terminationNote}
            onChange={(e) => setTerminationNote(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setTerminateTarget(null)}>
              Hủy
            </Button>
            <Button
              variant="danger"
              isLoading={terminateMutation.isPending}
              onClick={() => terminateMutation.mutate()}
            >
              Xác nhận thanh lý
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
