import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';

describe('Checkpoint 3 — UC2 Rental Request (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken = '';
  let customerToken = '';
  let roomId = 0;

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

    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@nhatro826.vn', password: 'Admin@826' })
      .expect(200);
    adminToken = (adminLogin.body as { data: { accessToken: string } }).data
      .accessToken;

    const email = `uc2_${Date.now()}@example.com`;
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email, password: 'Password123', fullName: 'Khách UC2' })
      .expect(201);

    const custLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email, password: 'Password123' })
      .expect(200);
    customerToken = (custLogin.body as { data: { accessToken: string } }).data
      .accessToken;

    const roomRes = await request(app.getHttpServer())
      .post('/api/v1/admin/rooms')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: `R${String(Date.now()).slice(-5)}`,
        name: 'Phòng E2E UC2',
        floor: 1,
        area: 20,
        price: 1800000,
        deposit: 1800000,
        maxOccupants: 2,
      })
      .expect(201);
    roomId = (roomRes.body as { data: { id: number } }).data.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('Customer submits request -> BR-04 duplicate blocked -> Admin schedules & approves', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/v1/rental-requests')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        roomId,
        fullName: 'Khách UC2',
        phone: '0912345670',
        expectedMoveInDate: '2026-12-15',
        occupants: 2,
      })
      .expect(201);

    const requestId = (createRes.body as { data: { id: number } }).data.id;

    // Duplicate open request blocked (BR-04 -> REQ_002)
    const dupRes = await request(app.getHttpServer())
      .post('/api/v1/rental-requests')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        roomId,
        fullName: 'Khách UC2',
        phone: '0912345670',
        expectedMoveInDate: '2026-12-15',
        occupants: 1,
      })
      .expect(409);
    expect((dupRes.body as { error: { code: string } }).error.code).toBe(
      'REQ_002',
    );

    // Admin schedule
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/rental-requests/${requestId}/schedule`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ scheduledViewingAt: '2026-12-05T10:00:00+07:00' })
      .expect(200);

    // Admin approve
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/rental-requests/${requestId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ markRoomReserved: true })
      .expect(200);

    // Contract draft ready
    const draftRes = await request(app.getHttpServer())
      .get(`/api/v1/admin/rental-requests/${requestId}/contract-draft`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect((draftRes.body as { data: { roomId: number } }).data.roomId).toBe(
      roomId,
    );
  });
});
