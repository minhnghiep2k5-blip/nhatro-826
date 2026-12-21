import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { contractService } from '@/features/contract/services/contract.service';
import { Input } from '@/shared/components/ui';

export function InvoiceGenerationScope({ value, onChange, disabled }: {
  value: number[] | undefined;
  onChange: (ids: number[] | undefined) => void;
  disabled: boolean;
}) {
  const [keyword, setKeyword] = useState('');
  const single = value !== undefined;
  const { data, isFetching, isError } = useQuery({
    queryKey: ['invoice-generation-contracts', keyword],
    queryFn: async () => (await contractService.getAdminList({ status: 'active', keyword, limit: 50 })).data,
    enabled: single,
  });
  const selectClass = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-50';
  return <fieldset disabled={disabled} className="w-full space-y-2 sm:w-72">
    <label className="block text-sm font-medium text-slate-700">
      Phạm vi sinh hóa đơn
      <select aria-label="Phạm vi sinh hóa đơn" className={selectClass} value={single ? 'single' : 'all'} onChange={event => onChange(event.target.value === 'single' ? [] : undefined)}>
        <option value="all">Tất cả hợp đồng đủ điều kiện</option>
        <option value="single">Một hợp đồng đang thuê</option>
      </select>
    </label>
    {single && <>
      <Input label="Tìm hợp đồng cần lập hóa đơn" value={keyword} placeholder="Mã phòng hoặc hợp đồng" onChange={event => { setKeyword(event.target.value); onChange([]); }} />
      <label className="block text-sm font-medium text-slate-700">
        Hợp đồng lập hóa đơn
        <select aria-label="Hợp đồng lập hóa đơn" className={selectClass} disabled={isFetching || isError} value={value[0] ?? ''} onChange={event => onChange(event.target.value ? [Number(event.target.value)] : [])}>
          <option value="">Chọn một hợp đồng</option>
          {data?.data.map(contract => <option key={contract.id} value={contract.id}>{contract.room?.code ?? 'Phòng'} — {contract.code}</option>)}
        </select>
      </label>
      <p role="status" className="text-xs text-slate-600">{isError ? 'Chưa tải được hợp đồng. Hãy thử tìm lại.' : isFetching ? 'Đang tìm hợp đồng…' : 'Chỉ lập cho hợp đồng đã chọn. Tìm theo mã nếu danh sách dài.'}</p>
    </>}
  </fieldset>;
}
