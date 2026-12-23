import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource } from 'typeorm';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';
import { StorageService } from '../src/core/storage/storage.service';
import { PaymentIdempotency1798040000000 } from '../src/core/database/migrations/1798040000000_payment_idempotency';

type Row = {
  id: number;
  totalAmount: number;
  paidAmount: number;
  generated: Row[];
  replayed: boolean;
  payment: { id: number; reversedAt: string | null };
  invoice: { paidAmount: number; status: string };
};
const data = (r: request.Response) => (r.body as { data: Row }).data;

describe('Partial payment retry identity with real MySQL', () => {
  let app: INestApplication<App>,
    admin: string,
    customer: string,
    db: DataSource;
  let n = 0;
  const suffix = Date.now().toString().slice(-8);
  const post = (url: string, body: object, token = admin) =>
    request(app.getHttpServer())
      .post('/api/v1' + url)
      .auth(token, { type: 'bearer' })
      .send(body);
  const payload = (amount = 100000) => ({
    amount,
    method: 'cash',
    referenceCode: 'MO-PHONG-IDEMP',
    note: 'Synthetic retry check',
    idempotencyKey: randomUUID(),
  });
  const pay = (id: number, body: object, token = admin) =>
    post(`/admin/invoices/${id}/payments`, body, token);
  async function fixture() {
    const room = data(
      await post('/admin/rooms', {
        code: `ID${suffix}${++n}`,
        name: 'MO PHONG IDEMP',
        floor: 1,
        area: 20,
        price: 1500000,
        deposit: 0,
        maxOccupants: 1,
        isVisible: false,
      }).expect(201),
    );
    const contract = data(
      await post('/admin/contracts', {
        roomId: room.id,
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        monthlyRent: 1500000,
        deposit: 0,
        occupants: 1,
        electricStartReading: 0,
        tenants: [{ tenantId: 1, isRepresentative: true }],
        services: [],
      }).expect(201),
    );
    await request(app.getHttpServer())
      .put('/api/v1/admin/meter-readings/bulk')
      .auth(admin, { type: 'bearer' })
      .send({
        period: '2026-12',
        readingDate: '2026-12-31',
        readings: [{ roomId: room.id, electricOld: 0, electricNew: 40 }],
      })
      .expect(200);
    const invoice = data(
      await post('/admin/invoices/generate', {
        period: '2026-12',
        contractIds: [contract.id],
      }).expect(201),
    ).generated[0];
    expect(Number(invoice.totalAmount)).toBeGreaterThan(1500000);
    await post(`/admin/invoices/${invoice.id}/issue`, {}).expect(201);
    return invoice;
  }
  beforeAll(async () => {
    if (!/^nhatro826_w7_\d+$/.test(process.env.DB_NAME || ''))
      throw Error('Isolated local fixture required');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new AppValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
    db = app.get(DataSource);
    async function login(email: string, password: string) {
      const r = await post('/auth/login', { email, password }, '').expect(200);
      return (r.body as { data: { accessToken: string } }).data.accessToken;
    }
    admin = await login('admin@nhatro826.vn', 'Admin@826');
    customer = await login('khach1@nhatro826.vn', 'Customer@826');
  }, 60000);
  afterAll(async () => {
    if (app) await app.close();
  });
  it('replays a partial receipt without another row, amount or notification', async () => {
    const i = await fixture(),
      p = payload(),
      emit = jest.spyOn(app.get(EventEmitter2), 'emit');
    try {
      const first = data(await pay(i.id, p).expect(201)),
        second = data(await pay(i.id, p).expect(201));
      expect(first.replayed).toBe(false);
      expect(second.replayed).toBe(true);
      expect(second.payment.id).toBe(first.payment.id);
      expect(second.invoice.paidAmount).toBe(100000);
      const events = emit.mock.calls.filter(
        ([name, details]) =>
          name === 'payment.recorded' &&
          (details as { invoiceId: number }).invoiceId === i.id,
      );
      expect(events).toHaveLength(1);
      const rows: unknown = await db.query(
        'SELECT id FROM payments WHERE invoice_id=?',
        [i.id],
      );
      expect(rows).toHaveLength(1);
    } finally {
      emit.mockRestore();
    }
  });
  it('serializes three concurrent partial retries into one receipt', async () => {
    const i = await fixture(),
      p = payload();
    const rs = await Promise.all([pay(i.id, p), pay(i.id, p), pay(i.id, p)]);
    expect(rs.map((r) => r.status)).toEqual([201, 201, 201]);
    expect(new Set(rs.map((r) => data(r).payment.id)).size).toBe(1);
    expect(rs.filter((r) => !data(r).replayed)).toHaveLength(1);
    expect(data(rs[2]).invoice.paidAmount).toBe(100000);
  });
  it('rejects changed amount, method, reference, note or date under the same key', async () => {
    const i = await fixture(),
      p = payload();
    await pay(i.id, p).expect(201);
    for (const change of [
      { amount: 100001 },
      { method: 'bank_transfer' },
      { referenceCode: 'different' },
      { note: 'different' },
      { paidAt: '2026-12-23T00:00:00Z' },
    ]) {
      const r = await pay(i.id, { ...p, ...change }).expect(409);
      expect(r.body).toMatchObject({ error: { code: 'PAY_004' } });
    }
    const r = data(await pay(i.id, p).expect(201));
    expect(r.invoice.paidAmount).toBe(100000);
  });
  it('allows distinct partial receipts with different keys', async () => {
    const i = await fixture();
    await pay(i.id, payload(100000)).expect(201);
    const r = data(await pay(i.id, payload(200000)).expect(201));
    expect(r.replayed).toBe(false);
    expect(r.invoice.paidAmount).toBe(300000);
  });
  it('replays after fully paid and rejects unauthorized replay', async () => {
    const i = await fixture(),
      p = payload(Number(i.totalAmount));
    const first = data(await pay(i.id, p).expect(201));
    const replay = data(await pay(i.id, p).expect(201));
    expect(replay.payment.id).toBe(first.payment.id);
    expect(replay.invoice.status).toBe('paid');
    await pay(i.id, p, customer).expect(403);
  });
  it('never charges again after reversal and cancellation', async () => {
    const i = await fixture(),
      p = payload(),
      first = data(await pay(i.id, p).expect(201));
    await post(`/admin/payments/${first.payment.id}/reverse`, {
      idempotencyKey: randomUUID(),
      note: 'Synthetic reversal',
    }).expect(201);
    await post(`/admin/invoices/${i.id}/cancel`, {
      cancelReason: 'Synthetic cleanup',
    }).expect(201);
    const r = data(await pay(i.id, p).expect(201));
    expect(r.replayed).toBe(true);
    expect(r.payment.reversedAt).toBeTruthy();
    expect(r.invoice.paidAmount).toBe(0);
    expect(r.invoice.status).toBe('cancelled');
  });
  it('uploads matching proof once and rejects different proof bytes', async () => {
    const i = await fixture(),
      key = randomUUID(),
      spy = jest
        .spyOn(app.get(StorageService), 'savePrivateImage')
        .mockResolvedValue('synthetic-proof.png');
    const send = (bytes: string) =>
      request(app.getHttpServer())
        .post(`/api/v1/admin/invoices/${i.id}/payments`)
        .auth(admin, { type: 'bearer' })
        .field('amount', '100000')
        .field('method', 'cash')
        .field('idempotencyKey', key)
        .attach('proof', Buffer.from(bytes), {
          filename: 'sample.png',
          contentType: 'image/png',
        });
    try {
      const first = data(await send('fixture-a').expect(201));
      const again = data(await send('fixture-a').expect(201));
      expect(again.payment.id).toBe(first.payment.id);
      await send('fixture-b').expect(409);
      expect(spy).toHaveBeenCalledTimes(1);
    } finally {
      spy.mockRestore();
    }
  });
  it('scopes keys per invoice and keeps old keyless clients compatible', async () => {
    const a = await fixture(),
      b = await fixture(),
      p = payload();
    await pay(a.id, p).expect(201);
    await pay(b.id, p).expect(201);
    const legacy = { amount: 100000, method: 'cash' };
    const r1 = data(await pay(a.id, legacy).expect(201)),
      r2 = data(await pay(a.id, legacy).expect(201));
    expect(r1.payment.id).not.toBe(r2.payment.id);
    expect(r2.invoice.paidAmount).toBe(300000);
  });
  it('refuses rollback after keyed receipts exist', async () => {
    const invoice = await fixture();
    await pay(invoice.id, payload()).expect(201);
    const q = db.createQueryRunner();
    await q.connect();
    try {
      await expect(
        new PaymentIdempotency1798040000000().down(q),
      ).rejects.toThrow('Rollback blocked');
      expect(await q.hasColumn('payments', 'idempotency_key')).toBe(true);
    } finally {
      await q.release();
    }
  });
});
