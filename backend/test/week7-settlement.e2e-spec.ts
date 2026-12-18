import { DataSource } from 'typeorm';
import { InvoiceEntity } from '../src/features/billing/entities/invoice.entity';
import { InvoiceStatus, InvoiceType } from '../src/shared/enums';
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
describe('Week 7 deposit and checkout with real MySQL', () => {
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
  it('tracks actual deposits, closes occupancy, pays debt from deposit and refunds exactly once', async () => {
    const r = await room('SETTLE');
    const c = data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        startDate: '2026-11-01',
        endDate: day(90),
        monthlyRent: 1500000,
        deposit: 1500000,
        occupants: 1,
        electricStartReading: 120,
        tenants: [{ tenantId: 1, isRepresentative: true }],
      }).expect(201),
    );
    const preview = () =>
      post(`/admin/contracts/${c.id}/settlement-preview`, admin, {});
    expect((await preview().expect(201)).body).toMatchObject({
      data: { depositReceived: 0, depositBalance: 0, ready: false },
    });
    const receipt = {
      amount: 1000000,
      method: 'cash',
      reference: 'MO-PHONG-PHIEU-COC',
      note: 'Cọc nhận thực tế mô phỏng',
      idempotencyKey: randomUUID(),
    };
    await post(`/admin/contracts/${c.id}/deposits`, a, receipt).expect(403);
    const receipts = await Promise.all(
      [1, 2].map(() =>
        post(`/admin/contracts/${c.id}/deposits`, admin, receipt),
      ),
    );
    expect(receipts.map((v) => v.status)).toEqual([201, 201]);
    expect(data(receipts[0]).id).toBe(data(receipts[1]).id);
    await post(`/admin/contracts/${c.id}/deposits`, admin, {
      ...receipt,
      amount: 900000,
    }).expect(409);
    expect((await preview().expect(201)).body).toMatchObject({
      data: { depositReceived: 1000000, depositBalance: 1000000 },
    });
    await post(`/admin/contracts/${c.id}/terminate`, admin, {
      terminatedAt: '2026-11-10',
      depositRefund: 1500000,
    }).expect(409);
    const checkout = {
      checkoutDate: '2026-11-10',
      electricReading: 160,
      note: 'Trả phòng mô phỏng',
      idempotencyKey: randomUUID(),
    };
    await post(`/admin/contracts/${c.id}/checkout`, admin, checkout).expect(
      201,
    );
    await post(`/admin/contracts/${c.id}/checkout`, admin, checkout).expect(
      201,
    );
    expect((await preview().expect(201)).body).toMatchObject({
      data: { status: 'closing', depositBalance: 1000000, ready: false },
    });
    const wp = await post('/admin/room-month-charges/preview', admin, {
      roomId: r.id,
      period: '2026-11',
    }).expect(201);
    const version = (wp.body as { data: { version: string } }).data.version;
    await post('/admin/room-month-charges/finalize', admin, {
      roomId: r.id,
      period: '2026-11',
      expectedVersion: version,
    }).expect(201);
    await post(
      `/admin/contracts/${c.id}/settlement-invoices`,
      admin,
      {},
    ).expect(201);
    const readyForPayment = (await preview().expect(201)).body as {
      data: {
        version: string;
        invoices: Array<{ id: number; totalAmount: number }>;
      };
    };
    const inv = readyForPayment.data.invoices[0];
    expect(inv.totalAmount).toBe(655000);
    // Simulate a historical settlement invoice only in this isolated fixture.
    const db = app.get(DataSource);
    await db
      .getRepository(InvoiceEntity)
      .update(inv.id, { type: InvoiceType.SETTLEMENT });
    const legacy = await preview().expect(201);
    expect(legacy.body).toMatchObject({
      data: { ready: false, missingPeriods: [] },
    });
    const preparedLegacy = await post(
      `/admin/contracts/${c.id}/settlement-invoices`,
      admin,
      {},
    ).expect(201);
    expect(preparedLegacy.body).toMatchObject({ data: { results: [] } });
    const directLegacy = await post('/admin/invoices/generate', admin, {
      period: '2026-11',
      contractIds: [c.id],
    }).expect(201);
    expect(directLegacy.body).toMatchObject({ data: { generated: [] } });
    await db
      .getRepository(InvoiceEntity)
      .update(inv.id, { type: InvoiceType.MONTHLY });
    const confirm = {
      expectedVersion: readyForPayment.data.version,
      idempotencyKey: randomUUID(),
      note: 'Hoàn cọc mô phỏng',
      refundReference: 'MO-PHONG-HOAN-COC',
    };
    await post(`/admin/contracts/${c.id}/settlements`, admin, confirm).expect(
      409,
    );
    await post(`/admin/invoices/${inv.id}/issue`, admin, {}).expect(201);
    await post(`/admin/invoices/${inv.id}/payments`, admin, {
      amount: 1,
      method: 'deposit',
    }).expect(400);
    const revenue = async () => {
      const r = await request(app.getHttpServer())
        .get('/api/v1/admin/reports/revenue?year=' + today.slice(0, 4))
        .auth(admin, { type: 'bearer' })
        .expect(200);
      return (r.body as { data: Array<{ revenue: number }> }).data.reduce(
        (sum, row) => sum + Number(row.revenue),
        0,
      );
    };
    const revenueBefore = await revenue();
    const cash = await post(`/admin/invoices/${inv.id}/payments`, admin, {
      amount: 200000,
      method: 'cash',
      referenceCode: 'MO-PHONG-NHAM',
    }).expect(201);
    expect(await revenue()).toBe(revenueBefore + 200000);
    const cashId = (cash.body as { data: { payment: { id: number } } }).data
      .payment.id;
    const reverse = {
      idempotencyKey: randomUUID(),
      note: 'Hoàn tác ghi nhầm mô phỏng',
    };
    await post(`/admin/payments/${cashId}/reverse`, a, reverse).expect(403);
    await post(`/admin/payments/${cashId}/reverse`, admin, {
      ...reverse,
      note: ' ',
    }).expect(400);
    const reversed = await Promise.all(
      [1, 2].map(() =>
        post(`/admin/payments/${cashId}/reverse`, admin, reverse),
      ),
    );
    expect(reversed.map((v) => v.status)).toEqual([201, 201]);
    expect(data(reversed[0]).id).toBe(data(reversed[1]).id);
    expect(await revenue()).toBe(revenueBefore);
    await post(`/admin/payments/${cashId}/reverse`, admin, {
      ...reverse,
      note: 'Nội dung khác',
    }).expect(409);
    await post(`/admin/payments/${cashId}/reverse`, admin, {
      ...reverse,
      idempotencyKey: randomUUID(),
    }).expect(409);
    const receiptHistory = await request(app.getHttpServer())
      .get(`/api/v1/admin/invoices/${inv.id}`)
      .auth(admin, { type: 'bearer' })
      .expect(200);
    expect(receiptHistory.body).toMatchObject({
      data: {
        paidAmount: 0,
        remainingAmount: 655000,
        payments: [
          {
            id: cashId,
            amount: 200000,
            reversedAt: expect.any(String) as unknown,
          },
        ],
      },
    });
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/payments/${cashId}`)
      .auth(admin, { type: 'bearer' })
      .expect(409);
    const apply = {
      invoiceId: inv.id,
      amount: 655000,
      note: 'Bù nợ bằng cọc theo đối soát mô phỏng',
      reference: 'MO-PHONG-BU-NO',
      idempotencyKey: randomUUID(),
    };
    await post(`/admin/contracts/${c.id}/deposit-applications`, admin, {
      ...apply,
      amount: 1000001,
      idempotencyKey: randomUUID(),
    }).expect(409);
    const applied = await post(
      `/admin/contracts/${c.id}/deposit-applications`,
      admin,
      apply,
    ).expect(201);
    await post(
      `/admin/contracts/${c.id}/deposit-applications`,
      admin,
      apply,
    ).expect(201);
    const applicationEvent = data(applied).id;
    const receiptEvent = data(receipts[0]).id;
    const reverseDeposit = (eventId: number, token: string, payload: object) =>
      post(
        `/admin/contracts/${c.id}/deposit-events/${eventId}/reverse`,
        token,
        payload,
      );
    const undo = {
      idempotencyKey: randomUUID(),
      note: 'Hoàn tác bù cọc mô phỏng',
    };
    await reverseDeposit(applicationEvent, a, undo).expect(403);
    await reverseDeposit(receiptEvent, admin, {
      ...undo,
      idempotencyKey: randomUUID(),
    }).expect(409);
    const undoResults = await Promise.all(
      [1, 2].map(() => reverseDeposit(applicationEvent, admin, undo)),
    );
    expect(undoResults.map((v) => v.status)).toEqual([201, 201]);
    expect(data(undoResults[0]).id).toBe(data(undoResults[1]).id);
    expect((await preview().expect(201)).body).toMatchObject({
      data: { depositBalance: 1000000, depositApplied: 0, totalDebt: 655000 },
    });
    await reverseDeposit(applicationEvent, admin, {
      ...undo,
      idempotencyKey: randomUUID(),
    }).expect(409);
    const undoReceipt = {
      idempotencyKey: randomUUID(),
      note: 'Hoàn tác nhận cọc ghi nhầm mô phỏng',
    };
    await reverseDeposit(receiptEvent, admin, undoReceipt).expect(201);
    expect((await preview().expect(201)).body).toMatchObject({
      data: { depositReceived: 0, depositBalance: 0, totalDebt: 655000 },
    });
    await post(`/admin/contracts/${c.id}/deposits`, admin, {
      ...receipt,
      idempotencyKey: randomUUID(),
    }).expect(201);
    await post(`/admin/contracts/${c.id}/deposit-applications`, admin, {
      ...apply,
      idempotencyKey: randomUUID(),
    }).expect(201);

    const paymentId = (applied.body as { data: { paymentId: number } }).data
      .paymentId;
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/payments/${paymentId}`)
      .auth(admin, { type: 'bearer' })
      .expect(409);
    await post('/admin/contracts', admin, {
      roomId: r.id,
      startDate: '2026-12-01',
      endDate: day(90),
      monthlyRent: 1500000,
      deposit: 1500000,
      occupants: 1,
      electricStartReading: 160,
      tenants: [{ tenantId: 2, isRepresentative: true }],
    }).expect(201);
    const finalPreview = (await preview().expect(201)).body as {
      data: { version: string };
    };
    expect(finalPreview).toMatchObject({
      data: {
        status: 'closing',
        ready: true,
        depositBalance: 345000,
        totalDebt: 0,
      },
    });
    await post(`/admin/contracts/${c.id}/settlements`, admin, confirm).expect(
      409,
    );
    const final = { ...confirm, expectedVersion: finalPreview.data.version };
    const done = await Promise.all(
      [1, 2].map(() =>
        post(`/admin/contracts/${c.id}/settlements`, admin, final),
      ),
    );
    expect(done.map((v) => v.status)).toEqual([201, 201]);
    expect(data(done[0]).id).toBe(data(done[1]).id);
    expect((await preview().expect(201)).body).toMatchObject({
      data: {
        status: 'terminated',
        depositBalance: 0,
        depositRefunded: 345000,
      },
    });
    await post(`/admin/payments/${paymentId}/reverse`, admin, {
      idempotencyKey: randomUUID(),
      note: 'Thử hoàn tác sau quyết toán',
    }).expect(409);
    const roomState = await request(app.getHttpServer())
      .get(`/api/v1/admin/rooms/${r.id}`)
      .auth(admin, { type: 'bearer' })
      .expect(200);
    expect(roomState.body).toMatchObject({ data: { status: 'occupied' } });
  });
  it('keeps checkout in the current month pending and blocks early refund', async () => {
    const r = await room('PENDING');
    const c = data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        startDate: today.slice(0, 7) + '-01',
        endDate: day(90),
        monthlyRent: 1500000,
        deposit: 1500000,
        occupants: 1,
        electricStartReading: 10,
        tenants: [{ tenantId: 1, isRepresentative: true }],
      }).expect(201),
    );
    await post(`/admin/contracts/${c.id}/checkout`, admin, {
      checkoutDate: today,
      electricReading: 20,
      note: 'Trả phòng trong tháng mô phỏng',
      idempotencyKey: randomUUID(),
    }).expect(201);
    const p = await post(
      `/admin/contracts/${c.id}/settlement-preview`,
      admin,
      {},
    ).expect(201);
    expect(p.body).toMatchObject({
      data: { status: 'closing', ready: false, depositBalance: 0 },
    });
    const info = p.body as { data: { version: string; issues: string[] } };
    expect(info.data.issues.some((i) => i.includes('chờ kết thúc tháng'))).toBe(
      true,
    );
    await post(`/admin/contracts/${c.id}/settlements`, admin, {
      expectedVersion: info.data.version,
      note: 'Thử quyết toán sớm',
      idempotencyKey: randomUUID(),
    }).expect(409);
  });

  it('transfers renewal deposit once without creating a cash payment', async () => {
    const r = await room('TRANSFER');
    const c = data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        startDate: '2026-11-01',
        endDate: '2026-11-30',
        monthlyRent: 1500000,
        deposit: 1500000,
        occupants: 1,
        electricStartReading: 120,
        tenants: [{ tenantId: 1, isRepresentative: true }],
      }).expect(201),
    );
    await post(`/admin/contracts/${c.id}/deposits`, admin, {
      amount: 1000000,
      method: 'cash',
      reference: 'MO-PHONG-TRANSFER',
      note: 'Cọc thử gia hạn',
      idempotencyKey: randomUUID(),
    }).expect(201);
    await request(app.getHttpServer())
      .put('/api/v1/admin/meter-readings/bulk')
      .auth(admin, { type: 'bearer' })
      .send({
        period: '2026-11',
        readingDate: '2026-11-30',
        readings: [{ roomId: r.id, electricOld: 120, electricNew: 160 }],
      })
      .expect(200);
    const gen = await post('/admin/invoices/generate', admin, {
      period: '2026-11',
      contractIds: [c.id],
    }).expect(201);
    const inv = (
      gen.body as {
        data: { generated: Array<{ id: number; totalAmount: number }> };
      }
    ).data.generated[0];
    await post(`/admin/invoices/${inv.id}/issue`, admin, {}).expect(201);
    const next = data(
      await post(`/admin/contracts/${c.id}/renew`, admin, {
        newEndDate: day(90),
      }).expect(201),
    );
    await post(`/admin/contracts/${next.id}/activate`, admin, {
      electricReading: 160,
    }).expect(201);
    const preview = async () =>
      (
        await post(
          `/admin/contracts/${c.id}/settlement-preview`,
          admin,
          {},
        ).expect(201)
      ).body as { data: { version: string } };
    const dto = {
      targetContractId: next.id,
      amount: 1000000,
      note: 'Chuyển cọc gia hạn mô phỏng',
      idempotencyKey: randomUUID(),
      expectedVersion: (await preview()).data.version,
    };
    await post(`/admin/contracts/${c.id}/deposit-transfers`, a, dto).expect(
      403,
    );
    await post(`/admin/contracts/${c.id}/deposit-transfers`, admin, dto).expect(
      409,
    );
    await post(`/admin/invoices/${inv.id}/payments`, admin, {
      amount: inv.totalAmount,
      method: 'cash',
      note: 'Thanh toán mô phỏng trước gia hạn',
    }).expect(201);
    dto.expectedVersion = (await preview()).data.version;
    await post(`/admin/contracts/${c.id}/deposit-transfers`, admin, {
      ...dto,
      amount: 1000001,
      idempotencyKey: randomUUID(),
    }).expect(409);
    await post(`/admin/contracts/${c.id}/deposit-transfers`, admin, {
      ...dto,
      targetContractId: c.id,
      idempotencyKey: randomUUID(),
    }).expect(409);

    const results = await Promise.all(
      [1, 2].map(() =>
        post(`/admin/contracts/${c.id}/deposit-transfers`, admin, dto),
      ),
    );
    expect(results.map((x) => x.status)).toEqual([201, 201]);
    expect(data(results[0]).id).toBe(data(results[1]).id);
    await post(`/admin/contracts/${c.id}/deposit-transfers`, admin, {
      ...dto,
      amount: 900000,
    }).expect(409);
    const invoiceAfter = await request(app.getHttpServer())
      .get(`/api/v1/admin/invoices/${inv.id}`)
      .auth(admin, { type: 'bearer' })
      .expect(200);
    expect(
      (invoiceAfter.body as { data: { payments: unknown[] } }).data.payments,
    ).toHaveLength(1);

    expect(
      (await post(`/admin/contracts/${c.id}/settlement-preview`, admin, {}))
        .body,
    ).toMatchObject({
      data: { depositBalance: 0, depositTransferredOut: 1000000 },
    });
    expect(
      (await post(`/admin/contracts/${next.id}/settlement-preview`, admin, {}))
        .body,
    ).toMatchObject({
      data: { depositBalance: 1000000, depositTransferredIn: 1000000 },
    });
    await post(`/admin/contracts/${c.id}/deposit-transfers`, admin, {
      ...dto,
      idempotencyKey: randomUUID(),
    }).expect(409);

    const transferId = data(results[0]).id;
    const undo = {
      idempotencyKey: randomUUID(),
      note: 'Đảo chuyển cọc ghi nhầm mô phỏng',
    };
    const reverseUrl = `/admin/contracts/${c.id}/deposit-events/${transferId}/reverse`;
    await post(reverseUrl, a, undo).expect(403);
    // Synthetic invoice exists only in the isolated test database.
    const targetInvoice = await app
      .get(DataSource)
      .getRepository(InvoiceEntity)
      .save({
        code: 'UNDO-' + suffix,
        contractId: next.id,
        roomId: r.id,
        period: '2026-12',
        type: InvoiceType.SETTLEMENT,
        subtotal: 100000,
        totalAmount: 100000,
        status: InvoiceStatus.UNPAID,
        createdBy: 1,
      });
    const applied = data(
      await post(`/admin/contracts/${next.id}/deposit-applications`, admin, {
        invoiceId: Number(targetInvoice.id),
        amount: 100000,
        note: 'Bù nợ mô phỏng để kiểm chặn đảo chuyển',
        reference: 'MO-PHONG-UNDO-TRANSFER',
        idempotencyKey: randomUUID(),
      }).expect(201),
    );
    await post(reverseUrl, admin, undo).expect(409);
    await post(
      `/admin/contracts/${next.id}/deposit-events/${applied.id}/reverse`,
      admin,
      {
        note: 'Hoàn tác bù nợ mô phỏng',
        idempotencyKey: randomUUID(),
      },
    ).expect(201);
    const reversed = await Promise.all(
      [1, 2].map(() => post(reverseUrl, admin, undo)),
    );
    expect(reversed.map((x) => x.status)).toEqual([201, 201]);
    expect(data(reversed[0]).id).toBe(data(reversed[1]).id);
    await post(reverseUrl, admin, {
      ...undo,
      idempotencyKey: randomUUID(),
    }).expect(409);
    await post(reverseUrl, admin, { ...undo, note: 'Nội dung khác' }).expect(
      409,
    );
    expect(
      (await post(`/admin/contracts/${c.id}/settlement-preview`, admin, {}))
        .body,
    ).toMatchObject({
      data: { depositBalance: 1000000, depositTransferredOut: 0 },
    });
    expect(
      (await post(`/admin/contracts/${next.id}/settlement-preview`, admin, {}))
        .body,
    ).toMatchObject({
      data: { depositBalance: 0, depositReceived: 0, depositTransferredIn: 0 },
    });
    const transferAgain = data(
      await post(`/admin/contracts/${c.id}/deposit-transfers`, admin, {
        ...dto,
        idempotencyKey: randomUUID(),
        expectedVersion: (await preview()).data.version,
      }).expect(201),
    );
    await post(`/admin/contracts/${c.id}/settlements`, admin, {
      expectedVersion: (await preview()).data.version,
      note: 'Quyết toán nguồn mô phỏng sau chuyển cọc',
      idempotencyKey: randomUUID(),
    }).expect(201);
    await post(
      `/admin/contracts/${c.id}/deposit-events/${transferAgain.id}/reverse`,
      admin,
      {
        ...undo,
        idempotencyKey: randomUUID(),
      },
    ).expect(409);
  }, 60000);
});
