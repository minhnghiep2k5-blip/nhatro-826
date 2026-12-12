export interface Occupancy {
  contractId: number;
  start: string;
  end: string;
}
export function periodBounds(period: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(period))
    throw new Error('Kỳ phải có dạng YYYY-MM');
  const [y, m] = period.split('-').map(Number);
  return {
    start: period + '-01',
    end: period + '-' + new Date(Date.UTC(y, m, 0)).getUTCDate(),
  };
}
export function nextDay(day: string) {
  return new Date(Date.parse(day + 'T00:00:00Z') + 86400000)
    .toISOString()
    .slice(0, 10);
}
export function allocateRoomWater(period: string, occupancies: Occupancy[]) {
  const bounds = periodBounds(period);
  const ids = new Set<number>();
  const slices = occupancies
    .map((o) => {
      if (ids.has(o.contractId)) throw new Error('Hợp đồng bị trùng');
      ids.add(o.contractId);
      for (const day of [o.start, o.end])
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
          !Number.isFinite(Date.parse(day)) ||
          new Date(day).toISOString().slice(0, 10) !== day
        )
          throw new Error('Ngày không hợp lệ');
      if (o.end < o.start) throw new Error('Ngày kết thúc trước ngày bắt đầu');
      const start = o.start > bounds.start ? o.start : bounds.start,
        end = o.end < bounds.end ? o.end : bounds.end;
      return {
        ...o,
        start,
        end,
        occupiedDays: Math.max(
          0,
          Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1,
        ),
      };
    })
    .filter((o) => o.occupiedDays > 0)
    .sort((a, b) => a.start.localeCompare(b.start));
  for (let i = 1; i < slices.length; i++)
    if (slices[i].start <= slices[i - 1].end)
      throw new Error('Ngày ở các hợp đồng bị chồng');
  const days = slices.reduce((sum, o) => sum + o.occupiedDays, 0);
  const rows = slices.map((o) => ({
    contractId: o.contractId,
    occupiedDays: o.occupiedDays,
    amount: Math.floor((15000 * o.occupiedDays) / days),
    remainder: (15000 * o.occupiedDays) % days,
  }));
  let left = rows.length
    ? 15000 - rows.reduce((sum, r) => sum + r.amount, 0)
    : 0;
  rows.sort((a, b) => b.remainder - a.remainder || a.contractId - b.contractId);
  for (const row of rows)
    if (left > 0) {
      row.amount++;
      left--;
    }
  return rows
    .sort((a, b) => a.contractId - b.contractId)
    .map(({ contractId, occupiedDays, amount }) => ({
      contractId,
      occupiedDays,
      amount,
    }));
}
