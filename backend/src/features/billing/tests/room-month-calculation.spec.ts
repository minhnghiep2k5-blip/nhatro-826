import { allocateRoomWater } from '../services/room-month-calculation';
describe('Room monthly water allocation TK-03', () => {
  it('allocates 15000 over 10 and 20 occupied days', () => {
    expect(
      allocateRoomWater('2026-11', [
        { contractId: 1, start: '2026-11-01', end: '2026-11-10' },
        { contractId: 2, start: '2026-11-11', end: '2026-11-30' },
      ]),
    ).toEqual([
      { contractId: 1, occupiedDays: 10, amount: 5000 },
      { contractId: 2, occupiedDays: 20, amount: 10000 },
    ]);
  });
  it('excludes vacant days and does not prorate the room total', () => {
    expect(
      allocateRoomWater('2026-11', [
        { contractId: 1, start: '2026-11-01', end: '2026-11-07' },
        { contractId: 2, start: '2026-11-20', end: '2026-11-27' },
      ]).map((r) => r.amount),
    ).toEqual([7000, 8000]);
  });
  it('distributes remainder deterministically by contract ID', () => {
    expect(
      allocateRoomWater('2026-11', [
        { contractId: 4, start: '2026-11-07', end: '2026-11-13' },
        { contractId: 2, start: '2026-11-01', end: '2026-11-06' },
      ]).map((r) => r.amount),
    ).toEqual([6923, 8077]);
  });
  it('charges one partial-month occupant the room total and vacant months nothing', () => {
    expect(
      allocateRoomWater('2028-02', [
        { contractId: 1, start: '2028-02-29', end: '2028-03-10' },
      ]),
    ).toEqual([{ contractId: 1, occupiedDays: 1, amount: 15000 }]);
    expect(allocateRoomWater('2026-11', [])).toEqual([]);
  });
  it('rejects overlapping occupancy, invalid period and reversed dates', () => {
    expect(() =>
      allocateRoomWater('2026-11', [
        { contractId: 1, start: '2026-11-01', end: '2026-11-10' },
        { contractId: 2, start: '2026-11-10', end: '2026-11-30' },
      ]),
    ).toThrow();
    expect(() => allocateRoomWater('2026-13', [])).toThrow();
    expect(() =>
      allocateRoomWater('2026-11', [
        { contractId: 1, start: '2026-11-15', end: '2026-11-10' },
      ]),
    ).toThrow();
  });
});
