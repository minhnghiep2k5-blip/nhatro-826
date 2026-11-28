import { useSearchParams } from 'react-router';
import { Button, Input } from '@/shared/components/ui';
import { useAmenities } from '../hooks/useRooms';

export const RoomFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: amenities = [] } = useAmenities();

  const selectedAmenityIds = (searchParams.get('amenity_ids') ?? '')
    .split(',')
    .filter(Boolean);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const toggleAmenity = (id: string) => {
    const set = new Set(selectedAmenityIds);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    updateParam('amenity_ids', Array.from(set).join(','));
  };

  const clearAll = () => setSearchParams(new URLSearchParams());

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          label="Tìm kiếm"
          placeholder="Mã phòng, tên phòng..."
          value={searchParams.get('keyword') ?? ''}
          onChange={(e) => updateParam('keyword', e.target.value)}
        />
        <Input
          label="Giá tối thiểu (₫)"
          type="number"
          placeholder="1000000"
          value={searchParams.get('min_price') ?? ''}
          onChange={(e) => updateParam('min_price', e.target.value)}
        />
        <Input
          label="Giá tối đa (₫)"
          type="number"
          placeholder="3000000"
          value={searchParams.get('max_price') ?? ''}
          onChange={(e) => updateParam('max_price', e.target.value)}
        />
        <Input
          label="Số người ở"
          type="number"
          min={1}
          placeholder="2"
          value={searchParams.get('occupants') ?? ''}
          onChange={(e) => updateParam('occupants', e.target.value)}
        />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">
            Sắp xếp
          </label>
          <select
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            value={`${searchParams.get('sort') ?? 'created_at'}:${searchParams.get('order') ?? 'desc'}`}
            onChange={(e) => {
              const [sort, order] = e.target.value.split(':');
              const next = new URLSearchParams(searchParams);
              next.set('sort', sort);
              next.set('order', order);
              next.set('page', '1');
              setSearchParams(next);
            }}
          >
            <option value="created_at:desc">Mới nhất</option>
            <option value="price:asc">Giá thấp đến cao</option>
            <option value="price:desc">Giá cao đến thấp</option>
            <option value="area:desc">Diện tích lớn nhất</option>
          </select>
        </div>
      </div>

      {amenities.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Tiện ích:</span>
          {amenities.map((a) => {
            const active = selectedAmenityIds.includes(String(a.id));
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => toggleAmenity(String(a.id))}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {a.name}
              </button>
            );
          })}
          {searchParams.toString() && (
            <Button variant="ghost" size="sm" onClick={clearAll}>
              Xóa lọc
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
