import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';

type Row = { id: number; status: string; slug: string };
const data = (r: request.Response): Row => (r.body as { data: Row }).data;
describe('Week 7 room-month allocation with real MySQL', () => {
  let app: INestApplication<App>, admin: string, a: string;
  const suffix = Date.now().toString().slice(-8);
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());
  const day = (offset: number) =>
    new Date(Date.parse(today + 'T00:00:00Z') + offset * 86400000)
      .toISOString()
      .slice(0, 10);

  const post = (url: string, token: string, payload: object) =>
    request(app.getHttpServer())
      .post('/api/v1' + url)
      .auth(token, { type: 'bearer' })
      .send(payload);
  async function room(code: string) {
    return data(
      await post('/admin/rooms', admin, {
        code: 'W7' + suffix + code,
        name: 'Phòng mô phỏng W7 ' + code,
        floor: 1,
        area: 20,
        price: 1500000,
        deposit: 1500000,
        maxOccupants: 2,
      }).expect(201),
    );
  }
  beforeAll(async () => {
    if (!/^nhatro826_w7_\d+$/.test(process.env.DB_NAME || ''))
      throw Error('Isolated week7 database required');
    const m = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = m.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new AppValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
    const login = async (email: string, password: string) =>
      (
        (await post('/auth/login', '', { email, password }).expect(200))
          .body as { data: { accessToken: string } }
      ).data.accessToken;
    admin = await login('admin@nhatro826.vn', 'Admin@826');
    a = await login('khach1@nhatro826.vn', 'Customer@826');
  }, 60000);
  afterAll(async () => {
    if (app) await app.close();
  });
  it('finalizes one water pool and bills two occupants without repeating electricity or water', async () => {
    const r = await room('WATER');
    const old = data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        startDate: '2026-11-01',
        endDate: '2026-11-10',
        monthlyRent: 1500000,
        occupants: 1,
        electricStartReading: 120,
        tenants: [{ tenantId: 1, isRepresentative: true }],
      }).expect(201),
    );
    await post(`/admin/contracts/${old.id}/checkout`, admin, {
      idempotencyKey: randomUUID(),
      note: 'Trả phòng mô phỏng',
      electricReading: 160,
      checkoutDate: '2026-11-10',
    }).expect(201);
    const current = data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        startDate: '2026-11-11',
        endDate: day(90),
        monthlyRent: 1500000,
        occupants: 1,
        electricStartReading: 160,
        tenants: [{ tenantId: 2, isRepresentative: true }],
      }).expect(201),
    );
    const event = (
      contractId: number,
      boundaryDate: string,
      readingValue: number,
    ) =>
      post('/admin/meter-events', admin, {
        contractId,
        boundaryDate,
        readingValue,
      });
    await event(old.id, '2026-11-11', 160).expect(201);
    await event(current.id, '2026-12-01', 240).expect(201);
    const preview = (period = '2026-11') =>
      post('/admin/room-month-charges/preview', admin, {
        roomId: r.id,
        period,
      });
    type Preview = {
      version: string;
      allocations: Array<{
        contractId: number;
        amount: number;
        electricOld: number;
        electricNew: number;
      }>;
    };
    const before = (await preview().expect(201)).body as { data: Preview };
    expect(before.data.allocations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          contractId: old.id,
          amount: 5000,
          electricOld: 120,
          electricNew: 160,
        }),
        expect.objectContaining({
          contractId: current.id,
          amount: 10000,
          electricOld: 160,
          electricNew: 240,
        }),
      ]),
    );
    await post('/admin/room-month-charges/finalize', a, {
      roomId: r.id,
      period: '2026-11',
      expectedVersion: before.data.version,
    }).expect(403);
    const currentMonth = today.slice(0, 7);
    const pending = (await preview(currentMonth).expect(201)).body as {
      data: Preview;
    };
    await post('/admin/room-month-charges/finalize', admin, {
      roomId: r.id,
      period: currentMonth,
      expectedVersion: pending.data.version,
    }).expect(409);
    await post('/admin/room-month-charges/finalize', admin, {
      roomId: r.id,
      period: '2026-11',
      expectedVersion: '0'.repeat(64),
    }).expect(409);
    const finalize = () =>
      post('/admin/room-month-charges/finalize', admin, {
        roomId: r.id,
        period: '2026-11',
        expectedVersion: before.data.version,
      });
    const completed = await Promise.all([finalize(), finalize()]);
    expect(completed.map((v) => v.status)).toEqual([201, 201]);
    expect(data(completed[0]).id).toBe(data(completed[1]).id);
    expect(completed[0].body).toMatchObject({
      data: { roomId: r.id, status: 'finalized' },
    });
    await event(current.id, '2026-12-01', 241).expect(409);
    const generated = await post('/admin/invoices/generate', admin, {
      period: '2026-11',
      contractIds: [old.id, current.id],
    }).expect(201);
    const invoices = (
      generated.body as {
        data: { generated: Array<{ id: number; totalAmount: number }> };
      }
    ).data.generated;
    expect(invoices.map((i) => i.totalAmount)).toEqual([645000, 1290000]);
    const get = (id: number) =>
      request(app.getHttpServer())
        .get(`/api/v1/admin/invoices/${id}`)
        .auth(admin, { type: 'bearer' });
    const snapshots = await Promise.all(
      invoices.map((i) => get(i.id).expect(200)),
    );
    type Line = { itemType: string; amount: number };
    const water = snapshots.flatMap((v) =>
      (v.body as { data: { items: Line[] } }).data.items.filter(
        (i) => i.itemType === 'water',
      ),
    );
    expect(water.reduce((n, i) => n + i.amount, 0)).toBe(15000);
    await post(`/admin/invoices/${invoices[0].id}/cancel`, admin, {
      cancelReason: 'Thử lập lại giữ phân bổ',
    }).expect(201);
    await post(`/admin/contracts/${current.id}/terminate`, admin, {
      terminatedAt: '2026-11-20',
      depositRefund: 0,
    }).expect(409);
    const retry = await post('/admin/invoices/generate', admin, {
      period: '2026-11',
      contractIds: [old.id],
    }).expect(201);
    const replacement = (
      retry.body as {
        data: { generated: Array<{ id: number; totalAmount: number }> };
      }
    ).data.generated[0];
    expect(replacement.totalAmount).toBe(645000);
    expect(replacement.id).not.toBe(invoices[0].id);
    await post('/admin/contracts', admin, {
      roomId: r.id,
      startDate: '2026-11-20',
      endDate: day(90),
      monthlyRent: 1500000,
      occupants: 1,
      tenants: [{ tenantId: 1, isRepresentative: true }],
    }).expect(409);
    const correction = {
      roomId: r.id,
      period: '2026-11',
      expectedVersion: before.data.version,
      outgoingContractId: old.id,
      readingValue: 170,
      note: 'Sửa mốc bàn giao mô phỏng theo biên bản đối chiếu',
      idempotencyKey: randomUUID(),
    };
    const correct = (payload = correction, token = admin) =>
      post('/admin/room-month-charges/correct-handover', token, payload);
    await correct(correction, a).expect(403);
    await correct().expect(409); // Existing invoices must be cancelled first.
    for (const id of [replacement.id, invoices[1].id]) {
      await post(`/admin/invoices/${id}/cancel`, admin, {
        cancelReason: 'Đối chiếu sai mốc bàn giao mô phỏng',
      }).expect(201);
    }
    await correct({ ...correction, readingValue: 250 }).expect(409);
    const corrected = await Promise.all([correct(), correct()]);
    expect(corrected.map((v) => v.status)).toEqual([201, 201]);
    expect(corrected[0].body).toEqual(corrected[1].body);
    await correct({ ...correction, readingValue: 175 }).expect(409);
    await correct({ ...correction, idempotencyKey: randomUUID() }).expect(409);
    const newPreview = (await preview().expect(201)).body as { data: Preview };
    expect(newPreview.data.version).not.toBe(before.data.version);
    expect(newPreview.data.allocations).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          contractId: old.id,
          electricOld: 120,
          electricNew: 170,
          amount: 5000,
        }),
        expect.objectContaining({
          contractId: current.id,
          electricOld: 170,
          electricNew: 240,
          amount: 10000,
        }),
      ]),
    );
    const newBills = await post('/admin/invoices/generate', admin, {
      period: '2026-11',
      contractIds: [old.id, current.id],
    }).expect(201);
    expect(
      (
        newBills.body as { data: { generated: Array<{ totalAmount: number }> } }
      ).data.generated.map((i) => i.totalAmount),
    ).toEqual([680000, 1255000]);
    expect((await get(invoices[0].id).expect(200)).body).toMatchObject({
      data: { totalAmount: 645000, status: 'cancelled' },
    });
  });
});
