import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';

describe('Checkpoint 1 — Auth & System (e2e)', () => {
  let app: INestApplication<App>;
  const uniqueEmail = `e2e_${Date.now()}@example.com`;
  let accessToken = '';
  let refreshCookie: string[] = [];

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
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health should return ok', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200);
    expect(res.body).toMatchObject({
      success: true,
      data: { status: 'ok' },
    });
  });

  it('GET /api/v1/house-info should return public house info', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/house-info')
      .expect(200);
    expect(res.body).toMatchObject({
      success: true,
      data: { houseName: expect.any(String) as string },
    });
  });

  it('POST /api/v1/auth/register -> login -> me -> refresh -> logout', async () => {
    // 1. Register
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: uniqueEmail,
        password: 'Password123',
        fullName: 'E2E Test Customer',
      })
      .expect(201);

    // 2. Login
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: uniqueEmail,
        password: 'Password123',
      })
      .expect(200);

    const loginBody = loginRes.body as {
      success: boolean;
      data: { accessToken: string; user: { email: string; role: string } };
    };
    expect(loginBody.success).toBe(true);
    expect(loginBody.data.user.email).toBe(uniqueEmail);
    accessToken = loginBody.data.accessToken;
    refreshCookie = loginRes.headers['set-cookie'] as unknown as string[];
    expect(refreshCookie).toBeDefined();

    // 3. /auth/me
    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect((meRes.body as { data: { email: string } }).data.email).toBe(
      uniqueEmail,
    );

    // 4. Customer blocked from /admin/users (403 AUTH_004)
    const forbiddenRes = await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);
    expect((forbiddenRes.body as { error: { code: string } }).error.code).toBe(
      'AUTH_004',
    );

    // 5. Refresh rotation
    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', refreshCookie)
      .expect(200);
    const newAccessToken = (
      refreshRes.body as { data: { accessToken: string } }
    ).data.accessToken;
    expect(newAccessToken).toBeTruthy();

    // 6. Logout
    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${newAccessToken}`)
      .set('Cookie', refreshRes.headers['set-cookie'] as unknown as string[])
      .expect(200);
  });
});
