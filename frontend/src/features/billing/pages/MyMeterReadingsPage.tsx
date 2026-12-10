import { useQuery } from '@tanstack/react-query';
import { EmptyState, Spinner } from '@/shared/components/ui';
import { formatDate, formatPeriod } from '@/shared/utils';
import { billingService } from '../services/billing.service';

export const MyMeterReadingsPage = () => {
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['my-meter-readings'],
    queryFn: async () => (await billingService.getMyMeterReadings()).data.data,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Lịch sử chỉ số điện nước
        </h1>
        <p className="text-sm text-slate-500">
          Chỉ số điện dùng để tính tiền điện. Tiền nước cố định 15.000 đồng/phòng/tháng.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !rows.length ? (
        <EmptyState title="Chưa có dữ liệu chỉ số điện nước" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Kỳ</th>
                <th className="px-4 py-3">Phòng</th>
                <th className="px-4 py-3">Điện (cũ → mới)</th>
                <th className="px-4 py-3">Chỉ số nước đã lưu (tham khảo)</th>
                <th className="px-4 py-3">Ngày chốt</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">
                    {formatPeriod(r.period)}
                  </td>
                  <td className="px-4 py-3">{r.roomCode}</td>
                  <td className="px-4 py-3">
                    {r.electricOld} → {r.electricNew}{' '}
                    <span className="font-semibold text-blue-600">
                      ({r.electricUsed} kWh)
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {r.waterOld} → {r.waterNew}{' '}
                    <span className="font-semibold text-blue-600">
                      ({r.waterUsed} m³)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(r.readingDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
