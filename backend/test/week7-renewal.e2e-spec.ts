import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';

type Row = { id: number; status: string; slug: string };
const data = (r: request.Response): Row => (r.body as { data: Row }).data;
describe('Week 7 renewal with real MySQL', () => {
  let app: INestApplication<App>, admin: string, a: string, b: string;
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
    b = await login('khach2@nhatro826.vn', 'Customer@826');
  }, 60000);
  afterAll(async () => {
    if (app) await app.close();
  });
  const detail = (id: number, token = admin) =>
    request(app.getHttpServer())
      .get('/api/v1/' + (token === admin ? 'admin' : 'my') + '/contracts/' + id)
      .auth(token, { type: 'bearer' });
  async function original(label: string, endDate: string) {
    const r = await room(label);
    return data(
      await post('/admin/contracts', admin, {
        roomId: r.id,
        startDate: day(-90),
        endDate,
        monthlyRent: 1500000,
        occupants: 1,
        electricStartReading: 120,
        tenants: [{ tenantId: 1, isRepresentative: true }],
      }).expect(201),
    );
  }
  it('plans next-day renewal without ending the current contract or copying its opening reading', async () => {
    const old = await original('PLAN', day(20));
    const result = await post(`/admin/contracts/${old.id}/renew`, admin, {
      newEndDate: day(200),
    }).expect(201);
    expect(result.body).toMatchObject({
      data: {
        status: 'planned',
        startDate: day(21),
        electricStartReading: null,
        parentContractId: old.id,
      },
    });
    expect((await detail(old.id)).body).toMatchObject({
      data: { status: 'active' },
    });
    const next = data(result);
    await post(`/admin/contracts/${next.id}/activate`, admin, {
      electricReading: 160,
    }).expect(409);
    await post(`/admin/contracts/${old.id}/terminate`, admin, {
      terminatedAt: today,
    }).expect(409);
  });
  it('allows only one successor under concurrent renewal', async () => {
    const old = await original('RACE', day(10));
    const results = await Promise.all(
      [1, 2].map(() =>
        post(`/admin/contracts/${old.id}/renew`, admin, {
          newEndDate: day(100),
        }),
      ),
    );
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect((await detail(old.id)).body).toMatchObject({
      data: { status: 'active' },
    });
  });
  it('validates handover, atomically activates once, and preserves historical access', async () => {
    const old = await original('ACT', day(-1));
    const previousEnd = new Date(
      Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 0),
    )
      .toISOString()
      .slice(0, 10);
    const period = previousEnd.slice(0, 7);
    const oldDetail = (await detail(old.id)).body as {
      data: { roomId: number };
    };
    const roomId = oldDetail.data.roomId;
    await request(app.getHttpServer())
      .put('/api/v1/admin/meter-readings/bulk')
      .auth(admin, { type: 'bearer' })
      .send({
        period,
        readingDate: previousEnd,
        readings: [{ roomId, electricOld: 120, electricNew: 150 }],
      })
      .expect(200);
    const generated = await post('/admin/invoices/generate', admin, {
      period,
      contractIds: [old.id],
    }).expect(201);
    const invoice = (
      generated.body as {
        data: { generated: Array<{ id: number; totalAmount: number }> };
      }
    ).data.generated[0];
    expect(invoice).toBeDefined();
    await post(`/admin/invoices/${invoice.id}/issue`, admin, {}).expect(201);
    const next = data(
      await post(`/admin/contracts/${old.id}/renew`, admin, {
        newEndDate: day(90),
      }).expect(201),
    );
    await post(`/admin/contracts/${next.id}/activate`, a, {
      electricReading: 160,
    }).expect(403);
    await post(`/admin/contracts/${next.id}/activate`, admin, {}).expect(400);
    await post(`/admin/contracts/${next.id}/activate`, admin, {
      electricReading: 119,
    }).expect(400);
    expect((await detail(old.id)).body).toMatchObject({
      data: { status: 'active' },
    });
    await post(`/admin/contracts/${next.id}/activate`, admin, {
      electricReading: 149,
    }).expect(400);
    const race = await Promise.all(
      [1, 2].map(() =>
        post(`/admin/contracts/${next.id}/activate`, admin, {
          electricReading: 160,
        }),
      ),
    );
    expect(race.map((r) => r.status).sort()).toEqual([201, 409]);
    expect((await detail(next.id)).body).toMatchObject({
      data: { status: 'active', electricStartReading: 160 },
    });
    expect((await detail(old.id, a)).body).toMatchObject({
      data: { status: 'ended' },
    });
    await detail(old.id, b).expect(404);
    const historical = await request(app.getHttpServer())
      .get(`/api/v1/my/invoices/${invoice.id}`)
      .auth(a, { type: 'bearer' })
      .expect(200);
    expect(historical.body).toMatchObject({
      data: { contractId: old.id, totalAmount: invoice.totalAmount },
    });
    const raw: unknown = await app
      .get(DataSource)
      .query(
        'SELECT reading_value,contract_id FROM meter_events WHERE room_id=?',
        [roomId],
      );
    const events = raw as Array<{ reading_value: string; contract_id: string }>;
    expect(events).toHaveLength(1);
    expect(Number(events[0].reading_value)).toBe(160);
    expect(Number(events[0].contract_id)).toBe(next.id);
    const roomState = await request(app.getHttpServer())
      .get(`/api/v1/admin/rooms/${roomId}`)
      .auth(admin, { type: 'bearer' })
      .expect(200);
    expect(roomState.body).toMatchObject({ data: { status: 'occupied' } });
  });
});
