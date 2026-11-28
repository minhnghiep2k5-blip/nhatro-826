import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button, Input, Spinner } from '@/shared/components/ui';
import { formatDate, formatVnd, getErrorMessage } from '@/shared/utils';
import { billingService, type ServiceItem } from '../services/billing.service';

export const AdminPricingPage = () => {
  const queryClient = useQueryClient();
  const [utilType, setUtilType] = useState<'electric' | 'water'>('electric');
  const [method, setMethod] = useState<'per_unit' | 'per_person'>('per_unit');
  const [unitPrice, setUnitPrice] = useState('3500');
  const [effectiveFrom, setEffectiveFrom] = useState(
    () => new Date().toISOString().slice(0, 10),
  );

  const [srvName, setSrvName] = useState('');
  const [srvUnitType, setSrvUnitType] =
    useState<ServiceItem['unitType']>('per_room');
  const [srvPrice, setSrvPrice] = useState('100000');

  const { data: prices = [], isLoading: loadingPrices } = useQuery({
    queryKey: ['admin-utility-prices'],
    queryFn: async () => (await billingService.getUtilityPrices()).data.data,
  });

  const { data: services = [], isLoading: loadingServices } = useQuery({
    queryKey: ['admin-services'],
    queryFn: async () => (await billingService.getAdminServices()).data.data,
  });

  const addUtility = useMutation({
    mutationFn: () =>
      billingService.createUtilityPrice({
        type: utilType,
        pricingMethod: method,
        unitPrice: Number(unitPrice),
        effectiveFrom,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-utility-prices'] });
      toast.success('Đã thêm đơn giá mới');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const addService = useMutation({
    mutationFn: () =>
      billingService.createService({
        name: srvName.trim(),
        unitType: srvUnitType,
        unitPrice: Number(srvPrice),
      }),
    onSuccess: () => {
      setSrvName('');
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
      toast.success('Đã thêm dịch vụ mới');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const handleUtilitySubmit = (e: FormEvent) => {
    e.preventDefault();
    addUtility.mutate();
  };

  const handleServiceSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!srvName.trim()) return;
    addService.mutate();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Đơn giá điện nước &amp; Dịch vụ
        </h1>
        <p className="text-sm text-slate-500">
          Thay đổi đơn giá tạo bản ghi lịch sử mới, không ảnh hưởng hóa đơn cũ
          (BR-10)
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Đơn giá Điện / Nước
        </h2>
        <form
          onSubmit={handleUtilitySubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-5 items-end"
        >
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Loại
            </label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={utilType}
              onChange={(e) =>
                setUtilType(e.target.value as 'electric' | 'water')
              }
            >
              <option value="electric">Điện</option>
              <option value="water">Nước</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Cách tính
            </label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={method}
              onChange={(e) =>
                setMethod(e.target.value as 'per_unit' | 'per_person')
              }
            >
              <option value="per_unit">Theo kWh / m³</option>
              <option value="per_person">Theo đầu người</option>
            </select>
          </div>
          <Input
            label="Đơn giá (VNĐ)"
            type="number"
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
          />
          <Input
            label="Hiệu lực từ"
            type="date"
            value={effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
          />
          <Button type="submit" isLoading={addUtility.isPending}>
            Lưu đơn giá
          </Button>
        </form>

        {loadingPrices ? (
          <Spinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Loại</th>
                  <th className="px-3 py-2">Cách tính</th>
                  <th className="px-3 py-2">Đơn giá</th>
                  <th className="px-3 py-2">Hiệu lực từ</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {prices.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2 font-medium">
                      {p.type === 'electric' ? 'Điện' : 'Nước'}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600">
                      {p.pricingMethod === 'per_person'
                        ? 'Theo người'
                        : 'Theo đồng hồ'}
                    </td>
                    <td className="px-3 py-2 font-semibold text-blue-600">
                      {formatVnd(p.unitPrice)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {formatDate(p.effectiveFrom)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Dịch vụ cố định (Wifi, Rác, Gửi xe...)
        </h2>
        <form
          onSubmit={handleServiceSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end"
        >
          <Input
            label="Tên dịch vụ"
            placeholder="Wifi tốc độ cao"
            value={srvName}
            onChange={(e) => setSrvName(e.target.value)}
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Đơn vị tính
            </label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={srvUnitType}
              onChange={(e) =>
                setSrvUnitType(e.target.value as ServiceItem['unitType'])
              }
            >
              <option value="per_room">Theo phòng</option>
              <option value="per_person">Theo người</option>
              <option value="per_vehicle">Theo xe</option>
              <option value="per_unit">Theo đơn vị</option>
            </select>
          </div>
          <Input
            label="Đơn giá (VNĐ)"
            type="number"
            value={srvPrice}
            onChange={(e) => setSrvPrice(e.target.value)}
          />
          <Button type="submit" isLoading={addService.isPending}>
            Thêm dịch vụ
          </Button>
        </form>

        {loadingServices ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {services.map((s) => (
              <div
                key={s.id}
                className="rounded-lg border border-slate-200 p-3 flex justify-between items-center"
              >
                <div>
                  <p className="font-medium text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.unitType}</p>
                </div>
                <p className="font-semibold text-blue-600">
                  {formatVnd(s.unitPrice)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
