import { useQuery } from '@tanstack/react-query';
import { FileDown } from 'lucide-react';
import { Badge, Button, EmptyState, Spinner } from '@/shared/components/ui';
import { CONTRACT_STATUS_BADGES } from '@/shared/constants/status-badges';
import { useBlobDownload } from '@/shared/hooks/useBlobDownload';
import { formatDate, formatVnd } from '@/shared/utils';
import { contractService } from '../services/contract.service';

export const MyContractsPage = () => {
  const { download, isDownloading } = useBlobDownload();
  const { data: contracts = [], isLoading } = useQuery({
    queryKey: ['my-contracts'],
    queryFn: async () => (await contractService.getMyContracts()).data.data,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hợp đồng của tôi</h1>
        <p className="text-sm text-slate-500">
          Xem thông tin chi tiết và tải bản in PDF hợp đồng thuê phòng
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !contracts.length ? (
        <EmptyState title="Bạn chưa có hợp đồng nào" />
      ) : (
        <div className="space-y-4">
          {contracts.map((c) => {
            const badge = CONTRACT_STATUS_BADGES[c.status];
            return (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {c.code} — {c.room?.code} ({c.room?.name})
                    </h2>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    isLoading={isDownloading}
                    onClick={() =>
                      download(`/my/contracts/${c.id}/pdf`, `${c.code}.pdf`)
                    }
                  >
                    <FileDown className="h-4 w-4" />
                    Tải PDF
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-slate-500">Giá thuê/tháng</p>
                    <p className="font-semibold text-blue-600">
                      {formatVnd(c.monthlyRent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Tiền cọc</p>
                    <p className="font-semibold text-slate-900">
                      {formatVnd(c.deposit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Hiệu lực</p>
                    <p className="font-medium text-slate-800">
                      {formatDate(c.startDate)} → {formatDate(c.endDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Ngày chốt tiền</p>
                    <p className="font-medium text-slate-800">
                      Ngày {c.billingDay} hằng tháng
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
