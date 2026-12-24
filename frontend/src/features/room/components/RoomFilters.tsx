import { useState } from "react";
import { useSearchParams } from "react-router";
import { Button, Input } from "@/shared/components/ui";
import { useAmenities } from "../hooks/useRooms";

export const RoomFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  return <RoomFilterForm key={searchParams.toString()} initial={searchParams} apply={setSearchParams} />;
};

function RoomFilterForm({ initial, apply }: { initial: URLSearchParams; apply: (params: URLSearchParams) => void }) {
  const [searchParams, setSearchParams] = useState(() => new URLSearchParams(initial));
  const { data: amenities = [] } = useAmenities();

  const selectedAmenityIds = (searchParams.get("amenity_ids") ?? "")
    .split(",")
    .filter(Boolean);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set("page", "1");
    setSearchParams(next);
  };

  const toggleAmenity = (id: string) => {
    const set = new Set(selectedAmenityIds);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    updateParam("amenity_ids", Array.from(set).join(","));
  };

  const clearAll = () => { setSearchParams(new URLSearchParams()); apply(new URLSearchParams()); };

  return (
    <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={event => { event.preventDefault(); apply(searchParams); }}>
      <h2 className="font-semibold text-slate-900">Tiêu chí tìm phòng</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          label="Tìm kiếm"
          placeholder="Mã phòng, tên phòng..."
          value={searchParams.get("keyword") ?? ""}
          onChange={(e) => updateParam("keyword", e.target.value)}
        />
        <Input
          label="Giá thuê từ (₫)"
          type="number"
          min={0}
          placeholder="1000000"
          value={searchParams.get("min_price") ?? ""}
          onChange={(e) => updateParam("min_price", e.target.value)}
        />
        <Input
          label="Giá thuê đến (₫)"
          type="number"
          min={0}
          placeholder="3000000"
          value={searchParams.get("max_price") ?? ""}
          onChange={(e) => updateParam("max_price", e.target.value)}
        />
        <Input
          label="Số người ở"
          type="number"
          min={1}
          placeholder="2"
          value={searchParams.get("occupants") ?? ""}
          onChange={(e) => updateParam("occupants", e.target.value)}
        />
        <div className="space-y-1">
          <label
            htmlFor="room-sort"
            className="block text-sm font-medium text-slate-700"
          >
            Sắp xếp
          </label>
          <select
            id="room-sort"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            value={`${searchParams.get("sort") ?? "created_at"}:${searchParams.get("order") ?? "desc"}`}
            onChange={(e) => {
              const [sort, order] = e.target.value.split(":");
              const next = new URLSearchParams(searchParams);
              next.set("sort", sort);
              next.set("order", order);
              next.set("page", "1");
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

      <details className="border-t border-slate-100 pt-3">
        <summary className="text-sm font-medium text-slate-600">
          Diện tích, tầng và trạng thái
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Diện tích từ (m²)"
            type="number"
            min={0}
            value={searchParams.get("min_area") ?? ""}
            onChange={(e) => updateParam("min_area", e.target.value)}
          />
          <Input
            label="Diện tích đến (m²)"
            type="number"
            min={0}
            value={searchParams.get("max_area") ?? ""}
            onChange={(e) => updateParam("max_area", e.target.value)}
          />
          <Input
            label="Tầng"
            type="number"
            min={0}
            value={searchParams.get("floor") ?? ""}
            onChange={(e) => updateParam("floor", e.target.value)}
          />
          <label className="space-y-1 text-sm font-medium text-slate-700">
            Trạng thái
            <select
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              value={searchParams.get("status") || "available"}
              onChange={(e) => updateParam("status", e.target.value)}
            >
              <option value="available">Còn trống</option>
              <option value="all">Tất cả phòng công khai</option>
              <option value="occupied">Đang thuê</option>
              <option value="reserved">Đã giữ chỗ</option>
            </select>
          </label>
        </div>
      </details>
      {amenities.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Tiện ích:</span>
          {amenities.map((a) => {
            const active = selectedAmenityIds.includes(String(a.id));
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleAmenity(String(a.id))}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {a.name}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
        <Button type="submit">Áp dụng bộ lọc</Button>
        {searchParams.toString() || initial.toString() ? <Button type="button" variant="ghost" onClick={clearAll}>Xóa bộ lọc</Button> : null}
      </div>
    </form>
  );
};
