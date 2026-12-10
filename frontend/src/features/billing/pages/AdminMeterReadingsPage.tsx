import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button, EmptyState, Input, Spinner } from '@/shared/components/ui';
import { getErrorMessage } from '@/shared/utils';
import { billingService } from '../services/billing.service';

export const AdminMeterReadingsPage = () => {
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [readingDate, setReadingDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [edits, setEdits] = useState<Record<number, number>>({});

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['admin-meter-grid', period],
    queryFn: async () => (await billingService.getMeterGrid(period)).data.data,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      billingService.bulkSaveMeters({
        period,
        readingDate,
        readings: rows.map((r) => ({
          roomId: r.roomId,
          electricOld: r.electricOld,
          electricNew: edits[r.roomId] ?? r.electricNew,
        })),
      }),
    onSuccess: () => {
      setEdits({});
      queryClient.invalidateQueries({ queryKey: ['admin-meter-grid', period] });
      toast.success(`Đã lưu chỉ số điện kỳ ${period}`);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Nhập chỉ số điện hàng loạt
          </h1>
          <p className="text-sm text-slate-500">
            Chỉ số điện cũ lấy từ kỳ trước hoặc hợp đồng. Tiền nước cố định 15.000 đồng/phòng/tháng.
          </p>
        </div>
        <Button
          disabled={!rows.length}
          isLoading={saveMutation.isPending}
          onClick={() => saveMutation.mutate()}
        >
          <Save className="h-4 w-4" />
          Lưu toàn bộ kỳ {period}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 max-w-md">
        <Input
          label="Kỳ (YYYY-MM)"
          type="month"
          value={period}
          onChange={(e) => {
            setPeriod(e.target.value);
            setEdits({});
          }}
        />
        <Input
          label="Ngày chốt số"
          type="date"
          value={readingDate}
          onChange={(e) => setReadingDate(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !rows.length ? (
        <EmptyState title="Không có phòng nào đang thuê trong kỳ này" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Phòng</th>
                <th className="px-4 py-3">Điện cũ</th>
                <th className="px-4 py-3">Điện mới</th>
                <th className="px-4 py-3">Tiêu thụ (kWh)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r) => {
                const eNew = edits[r.roomId] ?? r.electricNew;
                return (
                  <tr key={r.roomId}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {r.roomCode}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.electricOld}</td>
                    <td className="px-4 py-3 w-32">
                      <input
                        type="number"
                        min={r.electricOld}
                        className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                        value={eNew}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [r.roomId]: Number(e.target.value),
                          }))
                        }
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-blue-600">
                      {Math.max(0, eNew - r.electricOld)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
