import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileDown } from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Modal,
  Spinner,
} from '@/shared/components/ui';
import { INVOICE_STATUS_BADGES } from '@/shared/constants/status-badges';
import { useBlobDownload } from '@/shared/hooks/useBlobDownload';
import { formatDate, formatPeriod, formatVnd } from '@/shared/utils';
import { VietQrCard } from '../components/VietQrCard';
import { billingService } from '../services/billing.service';

export const MyInvoicesPage = () => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { download, isDownloading } = useBlobDownload();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-invoices'],
    queryFn: async () => (await billingService.getMyInvoices({ limit: 20 })).data,
  });

  const { data: detail, isLoading: loadingDetail } = useQuery({
    queryKey: ['my-invoice-detail', selectedId],
    queryFn: async () =>
      (await billingService.getMyInvoiceDetail(selectedId!)).data.data,
    enabled: Boolean(selectedId),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hóa đơn của tôi</h1>
        <p className="text-sm text-slate-500">
          Xem chi tiết tiền phòng, điện nước, mã VietQR chuyển khoản và tải PDF
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : isError ? (
        <EmptyState title="Chưa tải được dữ liệu" description="Kiểm tra kết nối và thử lại." action={<Button onClick={() => void refetch()}>Thử lại</Button>} />
      ) : !data?.data.length ? (
        <EmptyState title="Bạn chưa có hóa đơn nào" />
      ) : (
        <div className="space-y-3">
          {data.data.map((inv) => {
            const badge = INVOICE_STATUS_BADGES[inv.status];
            return (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{inv.code}</span>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">
                    {formatPeriod(inv.period)} • Hạn thanh toán:{' '}
                    {formatDate(inv.dueDate)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold text-blue-600">
                      {formatVnd(inv.totalAmount)}
                    </p>
                    {inv.remainingAmount > 0 && (
                      <p className="text-xs text-red-600">
                        Còn nợ: {formatVnd(inv.remainingAmount)}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedId(inv.id)}
                  >
                    Chi tiết &amp; VietQR
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={detail ? `Chi tiết hóa đơn ${detail.code}` : 'Chi tiết hóa đơn'}
        maxWidthClass="max-w-2xl"
      >
        {loadingDetail || !detail ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Khoản mục</th>
                    <th className="px-3 py-2 text-right">SL</th>
                    <th className="px-3 py-2 text-right">Đơn giá</th>
                    <th className="px-3 py-2 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {detail.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2">{item.description}</td>
                      <td className="px-3 py-2 text-right">{item.quantity}</td>
                      <td className="px-3 py-2 text-right">
                        {formatVnd(item.unitPrice)}
                      </td>
                      <td className="px-3 py-2 text-right font-medium">
                        {item.itemType === 'discount' ? '-' : ''}
                        {formatVnd(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Tổng cần thanh toán:</span>
              <span className="text-lg text-blue-600">
                {formatVnd(detail.totalAmount)}
              </span>
            </div>

            {detail.vietQr && <VietQrCard vietQr={detail.vietQr} />}

            <div className="flex justify-end">
              <Button
                variant="outline"
                isLoading={isDownloading}
                onClick={() =>
                  download(
                    `/my/invoices/${detail.id}/pdf`,
                    `${detail.code}.pdf`,
                  )
                }
              >
                <FileDown className="h-4 w-4" />
                Tải hóa đơn PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
