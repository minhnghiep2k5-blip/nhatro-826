import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import express from 'express';
import request from 'supertest';
import sharp from 'sharp';
import { DataSource } from 'typeorm';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';

type Identity = { accessToken: string; user: { id: number } };
type Item = {
  id: number;
  slug: string;
  code: string;
  fullName: string;
  userId: number | null;
  hasIdCardFront: boolean;
};
const data = <T>(response: request.Response): T =>
  (response.body as { data: T }).data;

describe('Week 6 foundation with isolated MySQL', () => {
  let app: INestApplication<App>;
  let admin: Identity, customer: Identity, guest: Identity;
  let guestCookie: string[] = [];
  let room: Item, tenant: Item;
  const suffix = String(Date.now()).slice(-9);
  const email = `w6-${suffix}@example.test`;
  const card = `MO-PHONG-${suffix}`;
  const tenantBody = {
    fullName: 'Khách mô phỏng tuần 6',
    phone: '0900000000',
    idCardNumber: card,
    email,
  };

  beforeAll(async () => {
    if (!/^nhatro826_w6_\d+$/.test(process.env.DB_NAME || ''))
      throw new Error('Requires isolated week 6 database');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.use(cookieParser());
    app.use(
      '/uploads',
      express.static(process.env.UPLOAD_PUBLIC_DIR || './uploads/public'),
    );
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new AppValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
    const server = app.getHttpServer();
    admin = data<Identity>(
      await request(server)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@nhatro826.vn', password: 'Admin@826' })
        .expect(200),
    );
    customer = data<Identity>(
      await request(server)
        .post('/api/v1/auth/login')
        .send({ email: 'khach1@nhatro826.vn', password: 'Customer@826' })
        .expect(200),
    );
    await request(server)
      .post('/api/v1/auth/register')
      .send({
        email,
        password: 'Week6@826test',
        fullName: 'Khách tài khoản mô phỏng',
      })
      .expect(201);
    const login = await request(server)
      .post('/api/v1/auth/login')
      .send({ email, password: 'Week6@826test' })
      .expect(200);
    guest = data<Identity>(login);
    guestCookie = login.headers['set-cookie'] as unknown as string[];
  }, 60000);
  afterAll(async () => {
    if (app) await app.close();
  });

  it('blocks anonymous and customer access to admin rooms/users/tenants', async () => {
    for (const resource of ['rooms', 'users', 'tenants']) {
      await request(app.getHttpServer())
        .get(`/api/v1/admin/${resource}`)
        .expect(401);
      await request(app.getHttpServer())
        .get(`/api/v1/admin/${resource}`)
        .auth(customer.accessToken, { type: 'bearer' })
        .expect(403);
    }
  });
  it('public catalog has explicit amenities, water fee and no private fields', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/rooms?keyword=P103')
      .expect(200);
    const rooms =
      data<Array<{ slug: string; amenities: Array<{ name: string }> }>>(
        response,
      );
    expect(rooms).toHaveLength(1);
    expect(rooms[0].amenities.some((a) => a.name === 'Điều hòa')).toBe(true);
    const detail = await request(app.getHttpServer())
      .get(`/api/v1/rooms/${rooms[0].slug}`)
      .expect(200);
    expect(detail.body).toMatchObject({
      data: {
        pricing: { water: { unitPrice: 15000, pricingMethod: 'per_room' } },
      },
    });
    expect(JSON.stringify(detail.body)).not.toMatch(
      /passwordHash|idCardNumber|refreshToken|idCardFrontUrl/,
    );
  });
  it('creates, edits and reloads a room through real API/MySQL', async () => {
    room = data<Item>(
      await request(app.getHttpServer())
        .post('/api/v1/admin/rooms')
        .auth(admin.accessToken, { type: 'bearer' })
        .send({
          code: 'W6' + suffix,
          name: 'Phòng mô phỏng tuần 6',
          floor: 1,
          area: 22,
          price: 1800000,
          deposit: 1800000,
          maxOccupants: 2,
        })
        .expect(201),
    );
    const edited = data<Item>(
      await request(app.getHttpServer())
        .patch(`/api/v1/admin/rooms/${room.id}`)
        .auth(admin.accessToken, { type: 'bearer' })
        .send({ price: 1850000, name: 'Phòng tuần 6 đã cập nhật' })
        .expect(200),
    );
    room.slug = edited.slug;
    const detail = await request(app.getHttpServer())
      .get(`/api/v1/rooms/${room.slug}`)
      .expect(200);
    expect(detail.body).toMatchObject({
      data: { price: 1850000, name: 'Phòng tuần 6 đã cập nhật' },
    });
    await request(app.getHttpServer())
      .get(`/api/v1/admin/rooms/${room.id}`)
      .auth(customer.accessToken, { type: 'bearer' })
      .expect(403);
  });
  it('hides rooms from public detail and blocks invalid occupied transition', async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/rooms/${room.id}/visibility`)
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ isVisible: false })
      .expect(200);
    await request(app.getHttpServer())
      .get(`/api/v1/rooms/${room.slug}`)
      .expect(404);
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/rooms/${room.id}/status`)
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ status: 'occupied' })
      .expect(400);
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/rooms/${room.id}`)
      .auth(admin.accessToken, { type: 'bearer' })
      .expect(200);
    await request(app.getHttpServer())
      .get(`/api/v1/admin/rooms/${room.id}`)
      .auth(admin.accessToken, { type: 'bearer' })
      .expect(404);
  });
  it('rejects a tenant linked to an admin account', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/admin/tenants')
      .auth(admin.accessToken, { type: 'bearer' })
      .send({
        ...tenantBody,
        idCardNumber: 'ADM' + suffix,
        userId: admin.user.id,
      })
      .expect(400);
  });
  it('rejects a nonexistent linked account without returning SQL errors', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/admin/tenants')
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ ...tenantBody, idCardNumber: 'BAD' + suffix, userId: 99999999 })
      .expect(404);
  });
  it('creates/updates tenant, checks duplicate identity and own-profile boundary', async () => {
    tenant = data<Item>(
      await request(app.getHttpServer())
        .post('/api/v1/admin/tenants')
        .auth(admin.accessToken, { type: 'bearer' })
        .send({ ...tenantBody, userId: guest.user.id })
        .expect(201),
    );
    await request(app.getHttpServer())
      .post('/api/v1/admin/tenants')
      .auth(admin.accessToken, { type: 'bearer' })
      .send(tenantBody)
      .expect(409);
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/tenants/${tenant.id}`)
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ fullName: 'Tên mô phỏng đã sửa' })
      .expect(200);
    const mine = await request(app.getHttpServer())
      .get('/api/v1/my/tenant-profile')
      .auth(guest.accessToken, { type: 'bearer' })
      .expect(200);
    expect(data<Item>(mine)).toMatchObject({
      id: tenant.id,
      fullName: 'Tên mô phỏng đã sửa',
    });
    const account = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .auth(guest.accessToken, { type: 'bearer' })
      .expect(200);
    expect(account.body).toMatchObject({
      data: { isTenant: true, tenantId: tenant.id },
    });
    const other = await request(app.getHttpServer())
      .get('/api/v1/my/tenant-profile')
      .auth(customer.accessToken, { type: 'bearer' })
      .expect(200);
    expect(data<Item>(other).id).not.toBe(tenant.id);
    await request(app.getHttpServer())
      .get(`/api/v1/admin/tenants/${tenant.id}`)
      .auth(guest.accessToken, { type: 'bearer' })
      .expect(403);
  });
  it('link endpoint rejects admin and missing account too', async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/tenants/${tenant.id}/link-user`)
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ userId: admin.user.id })
      .expect(400);
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/tenants/${tenant.id}/link-user`)
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ userId: 99999999 })
      .expect(404);
  });
  it('private image endpoints require admin and do not expose internal path', async () => {
    const png = await sharp({
      create: { width: 32, height: 32, channels: 3, background: '#217c65' },
    })
      .png()
      .toBuffer();
    const response = await request(app.getHttpServer())
      .post(`/api/v1/admin/tenants/${tenant.id}/id-card`)
      .auth(admin.accessToken, { type: 'bearer' })
      .attach('front', png, {
        filename: 'synthetic-test.png',
        contentType: 'image/png',
      })
      .expect(201);
    expect(data<Item>(response).hasIdCardFront).toBe(true);
    const stored: Array<{ path: string }> = await app
      .get(DataSource)
      .query('SELECT id_card_front_url AS path FROM tenants WHERE id=?', [
        tenant.id,
      ]);
    await request(app.getHttpServer())
      .get('/uploads/' + stored[0].path)
      .expect(404);
    expect(JSON.stringify(response.body)).not.toMatch(
      /idCardFrontUrl|uploads\/private|id-cards\//,
    );
    await request(app.getHttpServer())
      .get(`/api/v1/admin/tenants/${tenant.id}/id-card/front`)
      .expect(401);
    await request(app.getHttpServer())
      .get(`/api/v1/admin/tenants/${tenant.id}/id-card/front`)
      .auth(guest.accessToken, { type: 'bearer' })
      .expect(403);
    const image = await request(app.getHttpServer())
      .get(`/api/v1/admin/tenants/${tenant.id}/id-card/front`)
      .auth(admin.accessToken, { type: 'bearer' })
      .expect(200);
    expect(image.headers['content-type']).toContain('image/webp');
    await request(app.getHttpServer())
      .get(`/uploads/private/id-cards/${tenant.id}/front.webp`)
      .expect(404);
  });
  it('unlinks deleted tenant and preserves profiles referenced by contracts', async () => {
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/tenants/${tenant.id}`)
      .auth(admin.accessToken, { type: 'bearer' })
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/my/tenant-profile')
      .auth(guest.accessToken, { type: 'bearer' })
      .expect(404);
    await request(app.getHttpServer())
      .delete('/api/v1/admin/tenants/1')
      .auth(admin.accessToken, { type: 'bearer' })
      .expect(400);
  });
  it('rotates refresh cookies and rejects replay after logout', async () => {
    const server = app.getHttpServer();
    const login = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'khach1@nhatro826.vn', password: 'Customer@826' })
      .expect(200);
    const cookies = login.headers['set-cookie'] as unknown as string[];
    const refreshed = await request(server)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookies)
      .expect(200);
    const next = refreshed.headers['set-cookie'] as unknown as string[];
    await request(server)
      .post('/api/v1/auth/logout')
      .auth(data<Identity>(refreshed).accessToken, { type: 'bearer' })
      .set('Cookie', next)
      .expect(200);
    await request(server)
      .post('/api/v1/auth/refresh')
      .set('Cookie', next)
      .expect(401);
  });
  it('admin list omits secrets and prevents self-lock', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .auth(admin.accessToken, { type: 'bearer' })
      .expect(200);
    expect(JSON.stringify(response.body)).not.toMatch(
      /passwordHash|password_hash|refreshToken/,
    );
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${admin.user.id}/status`)
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ isActive: false })
      .expect(400);
  });
  it('locking a user immediately blocks its existing access token and refresh cookie', async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${guest.user.id}/status`)
      .auth(admin.accessToken, { type: 'bearer' })
      .send({ isActive: false })
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .auth(guest.accessToken, { type: 'bearer' })
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', guestCookie)
      .expect(401);
  });
});
