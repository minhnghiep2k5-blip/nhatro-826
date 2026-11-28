import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';

describe('Checkpoint 2 — UC1 Room (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken = '';
  const roomCode = `T${String(Date.now()).slice(-5)}`;
  let createdRoomId = 0;
  let createdRoomSlug = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new AppValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@nhatro826.vn', password: 'Admin@826' })
      .expect(200);
    adminToken = (loginRes.body as { data: { accessToken: string } }).data
      .accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('Admin creates room -> Public search/detail -> Status validation -> Soft delete', async () => {
    // 1. Admin create room
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/admin/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: roomCode,
        name: `Phòng E2E ${roomCode}`,
        floor: 2,
        area: 22.5,
        price: 2100000,
        deposit: 2100000,
        maxOccupants: 2,
        description: 'Phòng kiểm thử UC1',
      })
      .expect(201);

    const created = (
      createRes.body as { data: { id: number; slug: string; code: string } }
    ).data;
    createdRoomId = created.id;
    createdRoomSlug = created.slug;
    expect(created.code).toBe(roomCode);

    // 2. Public catalog filter finds the room
    const listRes = await request(app.getHttpServer())
      .get(
        `/api/v1/rooms?keyword=${roomCode}&min_price=2000000&max_price=2500000&occupants=2`,
      )
      .expect(200);
    const items = (listRes.body as { data: Array<{ code: string }> }).data;
    expect(items.some((r) => r.code === roomCode)).toBe(true);

    // 3. Public detail has canRequest = true (BR-01)
    const detailRes = await request(app.getHttpServer())
      .get(`/api/v1/rooms/${createdRoomSlug}`)
      .expect(200);
    expect(
      (detailRes.body as { data: { canRequest: boolean } }).data.canRequest,
    ).toBe(true);

    // 4. Direct transition to occupied is blocked (ROOM_004)
    const badStatusRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/rooms/${createdRoomId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'occupied' })
      .expect(400);
    expect((badStatusRes.body as { error: { code: string } }).error.code).toBe(
      'ROOM_004',
    );

    // 5. Hide room -> Public detail returns 404 ROOM_001
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/rooms/${createdRoomId}/visibility`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isVisible: false })
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/rooms/${createdRoomSlug}`)
      .expect(404);

    // 6. Soft delete room
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/rooms/${createdRoomId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });
});
