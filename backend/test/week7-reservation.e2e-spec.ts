import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { ToolRegistryService } from '../src/features/chatbot/tools/tool-registry.service';
import { AppModule } from '../src/app.module';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';

type Row = { id: number; status: string; slug: string };
const data = (r: request.Response): Row => (r.body as { data: Row }).data;
describe('Week 7 reservation with real MySQL', () => {
  let app: INestApplication<App>, admin: string, a: string, b: string;
  const suffix = Date.now().toString().slice(-8);
  const date = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
  const body = (roomId: number) => ({
    roomId,
    fullName: 'Khách mô phỏng tuần 7',
    phone: '0900000000',
    expectedMoveInDate: date,
    occupants: 1,
  });
  const post = (url: string, token: string, payload: object) =>
    request(app.getHttpServer())
      .post('/api/v1' + url)
      .auth(token, { type: 'bearer' })
      .send(payload);
  const patch = (url: string, payload: object) =>
    request(app.getHttpServer())
      .patch('/api/v1' + url)
      .auth(admin, { type: 'bearer' })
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
    b = await login('khach2@nhatro826.vn', 'Customer@826');
  }, 60000);
  afterAll(async () => {
    if (app) await app.close();
  });
  it('rejects dates in the past at the server', async () => {
    const r = await room('DATE');
    await post('/rental-requests', a, {
      ...body(r.id),
      expectedMoveInDate: '2020-01-01',
    }).expect(400);
  });
  it('serializes duplicate submissions from the same customer', async () => {
    const r = await room('DUP');
    const responses = await Promise.all([
      post('/rental-requests', a, body(r.id)),
      post('/rental-requests', a, body(r.id)),
    ]);
    expect(responses.map((x) => x.status).sort()).toEqual([201, 409]);
  });
  it('allows exactly one competing request to own reservation', async () => {
    const r = await room('RACE'),
      x = data(await post('/rental-requests', a, body(r.id)).expect(201)),
      y = data(await post('/rental-requests', b, body(r.id)).expect(201));
    const responses = await Promise.all([
      patch(`/admin/rental-requests/${x.id}/approve`, {
        markRoomReserved: true,
      }),
      patch(`/admin/rental-requests/${y.id}/approve`, {
        markRoomReserved: true,
      }),
    ]);
    expect(responses.map((v) => v.status).sort()).toEqual([200, 409]);
    const winner = responses.findIndex((v) => v.status === 200) === 0 ? x : y,
      loser = winner === x ? y : x;
    await patch(`/admin/rental-requests/${loser.id}/reject`, {
      rejectReason: 'Mô phỏng từ chối',
    }).expect(200);
    const before = await request(app.getHttpServer())
      .get(`/api/v1/rooms/${r.slug}`)
      .expect(200);
    expect(data(before).status).toBe('reserved');
    await patch(`/admin/rental-requests/${winner.id}/reject`, {
      rejectReason: 'Mô phỏng giải phóng đúng chủ',
    }).expect(200);
    const after = await request(app.getHttpServer())
      .get(`/api/v1/rooms/${r.slug}`)
      .expect(200);
    expect(data(after).status).toBe('available');
  });
  it('does not silently take a manually reserved room', async () => {
    const r = await room('MAN'),
      x = data(await post('/rental-requests', a, body(r.id)).expect(201));
    await patch(`/admin/rooms/${r.id}/status`, {
      status: 'reserved',
      reason: 'Giữ thủ công mô phỏng',
    }).expect(200);
    await patch(`/admin/rental-requests/${x.id}/approve`, {
      markRoomReserved: true,
    }).expect(409);
  });
  it('rejects conversion of an approved request for a different room', async () => {
    const r = await room('ONE'),
      other = await room('TWO'),
      x = data(await post('/rental-requests', a, body(r.id)).expect(201));
    await patch(`/admin/rental-requests/${x.id}/approve`, {}).expect(200);
    await post('/admin/contracts', admin, {
      roomId: other.id,
      rentalRequestId: x.id,
      startDate: date,
      endDate: '2027-12-31',
      monthlyRent: 1500000,
      occupants: 1,
      tenants: [{ tenantId: 1, isRepresentative: true }],
    }).expect(400);
  });
  it('configures a later demo tariff to check historical price lookup', async () => {
    const res = await post('/admin/utility-prices', admin, {
      type: 'electric',
      pricingMethod: 'per_unit',
      unitPrice: 4800,
      effectiveFrom: '2026-12-01',
      note: 'Mô phỏng đơn giá mới tuần 7',
    });
    expect([201, 409]).toContain(res.status);
  });
  it('runs request to paid invoice and updates chatbot room results', async () => {
    const r = await room('FLOW');
    const tools = app.get(ToolRegistryService);
    const before = await tools.dispatch(
      'search_rooms',
      { keyword: 'W7' + suffix + 'FLOW' },
      null,
    );
    expect(before.suggestedRooms?.map((v) => v.id)).toContain(r.id);
    const req = data(await post('/rental-requests', a, body(r.id)).expect(201));
    await patch(`/admin/rental-requests/${req.id}/approve`, {
      markRoomReserved: true,
    }).expect(200);
    // Historical bookkeeping fixture; expected request date is negotiated by admin.
    const contract = data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        rentalRequestId: req.id,
        startDate: '2026-11-01',
        endDate: '2027-11-01',
        monthlyRent: 1500000,
        deposit: 1500000,
        electricStartReading: 120,
        occupants: 2,
        terms: 'Dữ liệu hồi tố mô phỏng',
        tenants: [{ tenantId: 1, isRepresentative: true }],
        services: [
          { serviceId: 1, quantity: 1, unitPrice: 100000 },
          { serviceId: 2, quantity: 2, unitPrice: 20000 },
        ],
      }).expect(201),
    );
    const after = await tools.dispatch(
      'search_rooms',
      { keyword: 'W7' + suffix + 'FLOW' },
      null,
    );
    expect(after.suggestedRooms ?? []).toHaveLength(0);
    const meter = {
      period: '2026-11',
      readingDate: '2026-11-30',
      readings: [{ roomId: r.id, electricOld: 120, electricNew: 160 }],
    };
    await request(app.getHttpServer())
      .put('/api/v1/admin/meter-readings/bulk')
      .auth(admin, { type: 'bearer' })
      .send(meter)
      .expect(200);
    type Batch = {
      data: {
        generated: Array<{ id: number; totalAmount: number }>;
        skipped: unknown[];
      };
    };
    const generated = await Promise.all([
      post('/admin/invoices/generate', admin, {
        period: '2026-11',
        contractIds: [contract.id],
      }),
      post('/admin/invoices/generate', admin, {
        period: '2026-11',
        contractIds: [contract.id],
      }),
    ]);
    expect(generated.every((v) => v.status === 201)).toBe(true);
    const invoices = generated.flatMap((v) => (v.body as Batch).data.generated);
    expect(invoices).toHaveLength(1);
    expect(invoices[0].totalAmount).toBe(1795000);
    const invoice = invoices[0];
    await request(app.getHttpServer())
      .put('/api/v1/admin/meter-readings/bulk')
      .auth(admin, { type: 'bearer' })
      .send(meter)
      .expect(409);
    await post(`/admin/invoices/${invoice.id}/issue`, admin, {}).expect(201);
    await post(`/admin/invoices/${invoice.id}/payments`, admin, {
      amount: 1500000,
      method: 'cash',
    }).expect(201);
    const detail = await request(app.getHttpServer())
      .get(`/api/v1/my/invoices/${invoice.id}`)
      .auth(a, { type: 'bearer' })
      .expect(200);
    expect(detail.body).toMatchObject({
      data: { remainingAmount: 295000, paidAmount: 1500000 },
    });
    await request(app.getHttpServer())
      .get(`/api/v1/my/invoices/${invoice.id}`)
      .auth(b, { type: 'bearer' })
      .expect(404);
    await post(`/admin/invoices/${invoice.id}/cancel`, admin, {
      cancelReason: 'Mô phỏng không được hủy đã thu',
    }).expect(400);
    await post(`/admin/invoices/${invoice.id}/payments`, admin, {
      amount: 295000,
      method: 'bank_transfer',
    }).expect(201);
    const paid = await request(app.getHttpServer())
      .get(`/api/v1/my/invoices/${invoice.id}`)
      .auth(a, { type: 'bearer' })
      .expect(200);
    expect(paid.body).toMatchObject({
      data: { status: 'paid', remainingAmount: 0 },
    });
  });
  it('serializes payment against cancellation and can replace an unpaid cancelled invoice', async () => {
    const r = await room('FIN');
    const contract = data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        startDate: '2026-11-01',
        endDate: '2027-11-01',
        monthlyRent: 1500000,
        occupants: 1,
        tenants: [{ tenantId: 1, isRepresentative: true }],
      }).expect(201),
    );
    await request(app.getHttpServer())
      .put('/api/v1/admin/meter-readings/bulk')
      .auth(admin, { type: 'bearer' })
      .send({
        period: '2026-11',
        readingDate: '2026-11-30',
        readings: [{ roomId: r.id, electricOld: 0, electricNew: 40 }],
      })
      .expect(200);
    type Batch = {
      data: { generated: Array<{ id: number; totalAmount: number }> };
    };
    const generate = () =>
      post('/admin/invoices/generate', admin, {
        period: '2026-11',
        contractIds: [contract.id],
      });
    const first = ((await generate().expect(201)).body as Batch).data
      .generated[0];
    expect(first.totalAmount).toBe(1655000);
    await post(`/admin/invoices/${first.id}/cancel`, admin, {
      cancelReason: 'Mô phỏng thay nháp',
    }).expect(201);
    const cancelled = await request(app.getHttpServer())
      .get(`/api/v1/admin/invoices/${first.id}`)
      .auth(admin, { type: 'bearer' })
      .expect(200);
    expect(cancelled.body).toMatchObject({
      data: {
        status: 'cancelled',
        totalAmount: 1655000,
        paidAmount: 0,
        remainingAmount: 0,
      },
    });
    let replacement = ((await generate().expect(201)).body as Batch).data
      .generated[0];
    expect(replacement.id).not.toBe(first.id);
    expect(replacement.totalAmount).toBe(first.totalAmount);
    const detail = (id: number) =>
      request(app.getHttpServer())
        .get(`/api/v1/admin/invoices/${id}`)
        .auth(admin, { type: 'bearer' })
        .expect(200);
    expect((await detail(replacement.id)).body).toMatchObject({
      data: { replacesInvoiceId: first.id, replacesInvoice: { id: first.id } },
    });
    expect((await detail(first.id)).body).toMatchObject({
      data: { replacementInvoice: { id: replacement.id } },
    });
    const secondId = replacement.id;
    await post(`/admin/invoices/${secondId}/cancel`, admin, {
      cancelReason: 'Mô phỏng thay nháp lần hai',
    }).expect(201);
    const batches = await Promise.all([generate(), generate()]);
    expect(batches.map((v) => v.status)).toEqual([201, 201]);
    const created = batches.flatMap((v) => (v.body as Batch).data.generated);
    expect(created).toHaveLength(1);
    replacement = created[0];
    expect((await detail(replacement.id)).body).toMatchObject({
      data: { replacesInvoiceId: secondId },
    });
    expect((await detail(first.id)).body).toMatchObject({
      data: {
        replacementInvoice: { id: secondId },
        totalAmount: first.totalAmount,
        remainingAmount: 0,
      },
    });

    await post(`/admin/invoices/${replacement.id}/issue`, admin, {}).expect(
      201,
    );
    const race = await Promise.all([
      post(`/admin/invoices/${replacement.id}/cancel`, admin, {
        cancelReason: 'Mô phỏng cạnh tranh',
      }),
      post(`/admin/invoices/${replacement.id}/payments`, admin, {
        amount: 100000,
        method: 'cash',
      }),
    ]);
    expect(race.map((v) => v.status).sort()).toEqual([201, 400]);
    const final = await request(app.getHttpServer())
      .get(`/api/v1/admin/invoices/${replacement.id}`)
      .auth(admin, { type: 'bearer' })
      .expect(200);
    const invoice = (
      final.body as { data: { status: string; paidAmount: number } }
    ).data;
    expect(invoice).toMatchObject(
      invoice.status === 'cancelled'
        ? { status: 'cancelled', paidAmount: 0 }
        : { status: 'partially_paid', paidAmount: 100000 },
    );
  });
});
