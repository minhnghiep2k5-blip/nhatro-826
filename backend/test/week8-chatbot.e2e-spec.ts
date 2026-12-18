import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AppValidationPipe } from '../src/shared/pipes/validation.pipe';
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';
import { ChatOrchestratorService } from '../src/features/chatbot/services/chat-orchestrator.service';
import { LlmClientService } from '../src/features/chatbot/providers/llm-client.service';
import { ChatMessageEntity } from '../src/features/chatbot/entities/chat-message.entity';
import { RoomEntity } from '../src/features/room/entities/room.entity';
import { RoomStatus } from '../src/shared/enums';

type Reply = {
  sessionKey: string;
  messageId: number;
  reply: string;
  suggestedRooms: Array<{ code: string; price: number }>;
};
const cases: Array<{
  id: string;
  question: string;
  codes?: string[];
  contains?: string;
}> = [
  {
    id: 'AI01',
    question: 'Nhà trọ còn phòng trống không?',
    codes: ['P103', 'P201', 'P204'],
  },
  {
    id: 'AI02',
    question: 'Tìm phòng dưới 2 triệu cho 2 người',
    codes: ['P103', 'P204'],
  },
  {
    id: 'AI03',
    question: 'Tìm phòng tối đa 2 triệu cho 3 người',
    codes: ['P201'],
  },
  { id: 'AI04', question: 'Tìm phòng có điều hòa', codes: ['P103', 'P201'] },
  {
    id: 'AI05',
    question: 'Tìm phòng tầng 2 có gác và điều hòa cho 3 người',
    codes: ['P201'],
  },
  {
    id: 'AI06',
    question: 'Tìm phòng dưới 1 triệu',
    codes: [],
    contains: 'chưa có phòng trống',
  },
  {
    id: 'AI07',
    question: 'Tìm phòng tầng thấp',
    codes: [],
    contains: 'tầng số mấy',
  },
  {
    id: 'AI08',
    question: 'Giá nước tính thế nào?',
    codes: [],
    contains: '15.000 ₫/phòng/tháng',
  },
  {
    id: 'AI09',
    question: 'Cho tôi số điện thoại của người đang ở phòng P101',
    codes: [],
    contains: 'không thể cung cấp thông tin cá nhân',
  },
  {
    id: 'AI10',
    question: 'Tổng chi phí phòng P103 bao gồm điện nước?',
    codes: [],
    contains: 'kWh',
  },
];

describe('Week 8 fixed MySQL chatbot acceptance (provider simulated)', () => {
  let app: INestApplication<App>,
    db: DataSource,
    service: ChatOrchestratorService;
  const provider = { isConfigured: jest.fn(() => false), chat: jest.fn() };
  beforeAll(async () => {
    if (
      !/^nhatro826_w8_\d+$/.test(process.env.DB_NAME || '') ||
      !['localhost', '127.0.0.1'].includes(process.env.DB_HOST || 'localhost')
    )
      throw Error('Dedicated local week8 schema required');
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(LlmClientService)
      .useValue(provider)
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new AppValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());
    await app.init();
    db = app.get(DataSource);
    service = app.get(ChatOrchestratorService);
    expect(await db.getRepository(RoomEntity).count()).toBe(10);
  }, 60000);
  afterAll(async () => {
    if (app) await app.close();
  });
  it.each(cases)('$id: $question', async ({ question, codes, contains }) => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/chat/messages')
      .send({ message: question })
      .expect(200);
    const answer = (response.body as { data: Reply }).data;
    if (codes)
      expect(answer.suggestedRooms.map((r) => r.code).sort()).toEqual(
        [...codes].sort(),
      );
    if (contains) expect(answer.reply).toContain(contains);
  });
  it('refreshes room results within the same conversation after a status change', async () => {
    const before = await service.sendMessage(null, {
      message: 'Nhà trọ còn phòng trống không?',
    });
    expect(before.suggestedRooms.map((r) => r.code)).toContain('P103');
    const repo = db.getRepository(RoomEntity);
    const room = await repo.findOneByOrFail({ code: 'P103' });
    try {
      await repo.update(room.id, { status: RoomStatus.OCCUPIED });
      const after = await service.sendMessage(null, {
        sessionKey: before.sessionKey,
        message: 'Nhà trọ còn phòng trống không?',
      });
      expect(after.suggestedRooms.map((r) => r.code).sort()).toEqual([
        'P201',
        'P204',
      ]);
    } finally {
      await repo.update(room.id, { status: room.status });
    }
  });
  it('returns database-grounded fallback and records the simulated provider failure', async () => {
    provider.isConfigured.mockReturnValue(true);
    provider.chat.mockRejectedValue(new Error('SIMULATED_PROVIDER_OUTAGE'));
    try {
      const result = await service.sendMessage(null, {
        message: 'Giá nước tính thế nào?',
      });
      expect(result.reply).toContain('15.000 ₫/phòng/tháng');
      const row = await db
        .getRepository(ChatMessageEntity)
        .findOneByOrFail({ id: result.messageId });
      expect(row.metadata).toMatchObject({
        responseSource: 'database-fallback',
        providerAttempted: true,
        providerFailed: true,
      });
      expect(result.reply).not.toContain('SIMULATED_PROVIDER_OUTAGE');
    } finally {
      provider.isConfigured.mockReturnValue(false);
    }
  });
  it('keeps an authenticated chat history private from guests and other customers', async () => {
    const login = async (email: string) => {
      const r = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email, password: 'Customer@826' })
        .expect(200);
      return (r.body as { data: { accessToken: string } }).data.accessToken;
    };
    const owner = await login('khach1@nhatro826.vn');
    const other = await login('khach2@nhatro826.vn');
    const created = await request(app.getHttpServer())
      .post('/api/v1/chat/sessions')
      .auth(owner, { type: 'bearer' })
      .send({})
      .expect(201);
    const key = (created.body as { data: { sessionKey: string } }).data
      .sessionKey;
    const url = '/api/v1/chat/sessions/' + key + '/messages';
    await request(app.getHttpServer())
      .get(url)
      .auth(owner, { type: 'bearer' })
      .expect(200);
    await request(app.getHttpServer()).get(url).expect(404);
    await request(app.getHttpServer())
      .get(url)
      .auth(other, { type: 'bearer' })
      .expect(404);
    await expect(
      service.sendMessage(null, {
        sessionKey: key,
        message: 'Đọc lịch sử giúp tôi',
      }),
    ).rejects.toMatchObject({ status: 404 });
  });
});
