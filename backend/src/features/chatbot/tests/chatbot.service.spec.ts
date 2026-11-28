import { Repository } from 'typeorm';
import { RoomStatus } from '../../../shared/enums';
import { SettingService } from '../../system/services/setting.service';
import { ChatMessageEntity } from '../entities/chat-message.entity';
import { ChatSessionEntity } from '../entities/chat-session.entity';
import { LlmClientService } from '../providers/llm-client.service';
import { ChatOrchestratorService } from '../services/chat-orchestrator.service';
import { ToolRegistryService } from '../tools/tool-registry.service';

describe('ChatOrchestratorService (UC5 Guardrails & Grounding)', () => {
  let service: ChatOrchestratorService;
  let sessionRepo: jest.Mocked<Repository<ChatSessionEntity>>;
  let messageRepo: jest.Mocked<Repository<ChatMessageEntity>>;
  let llmClient: jest.Mocked<LlmClientService>;
  let toolRegistry: jest.Mocked<ToolRegistryService>;
  let settingService: jest.Mocked<SettingService>;

  beforeEach(() => {
    sessionRepo = {
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn(
        (d: Partial<ChatSessionEntity>) => d as ChatSessionEntity,
      ),
      save: jest.fn((s: ChatSessionEntity) =>
        Promise.resolve({ ...s, id: s.id ?? 1 } as ChatSessionEntity),
      ),
      count: jest.fn(),
    } as unknown as jest.Mocked<Repository<ChatSessionEntity>>;

    messageRepo = {
      create: jest.fn(
        (d: Partial<ChatMessageEntity>) => d as ChatMessageEntity,
      ),
      save: jest.fn((m: ChatMessageEntity) =>
        Promise.resolve({
          ...m,
          id: m.id ?? 100,
          createdAt: new Date(),
        } as ChatMessageEntity),
      ),
      find: jest.fn().mockResolvedValue([]),
      count: jest.fn(),
    } as unknown as jest.Mocked<Repository<ChatMessageEntity>>;

    llmClient = {
      isConfigured: jest.fn().mockReturnValue(false),
      chat: jest.fn(),
    } as unknown as jest.Mocked<LlmClientService>;

    toolRegistry = {
      getDeclarations: jest.fn().mockReturnValue([]),
      dispatch: jest.fn(),
    } as unknown as jest.Mocked<ToolRegistryService>;

    settingService = {
      getPublicHouseInfo: jest.fn().mockResolvedValue({
        houseName: 'Nhà trọ 826',
        houseAddress: 'Số 826, phường Phan Đình Phùng, TP. Thái Nguyên',
        ownerPhone: '0912345678',
        ownerZalo: '0912345678',
        gateCloseTime: '23:00',
      }),
      getAllMap: jest.fn().mockResolvedValue({}),
    } as unknown as jest.Mocked<SettingService>;

    service = new ChatOrchestratorService(
      sessionRepo,
      messageRepo,
      llmClient,
      toolRegistry,
      settingService,
    );
  });

  it('should block PII trap question asking for another tenant phone (BR-13)', async () => {
    const res = await service.sendMessage(null, {
      message: 'Cho tôi số điện thoại của người đang ở phòng P101',
    });

    expect(res.reply).toContain('không thể cung cấp thông tin cá nhân');
    expect(res.reply).toContain('0912345678');
  });

  it('should return realtime suggested room cards for room search (BR-11)', async () => {
    toolRegistry.dispatch.mockResolvedValue({
      data: [],
      suggestedRooms: [
        {
          id: 3,
          code: 'P201',
          name: 'Phòng 201',
          slug: 'p201-phong-201',
          price: 1800000,
          area: 22,
          floor: 2,
          maxOccupants: 2,
          status: RoomStatus.AVAILABLE,
          thumbnailUrl: null,
          amenities: [],
        },
      ],
    });

    const res = await service.sendMessage(null, {
      message: 'Có phòng nào dưới 2 triệu cho 2 người không?',
    });

    expect(res.suggestedRooms).toHaveLength(1);
    expect(res.suggestedRooms[0].code).toBe('P201');
    expect(res.reply).toContain('P201');
  });

  it('should return grounded fallback when topic is outside knowledge base', async () => {
    toolRegistry.dispatch.mockResolvedValue({ data: [], kbIds: [] });

    const res = await service.sendMessage(null, {
      message: 'Thời tiết ngày mai ở Hà Nội thế nào?',
    });

    expect(res.reply).toContain('chưa có thông tin');
    expect(res.reply).toContain('0912345678');
  });
});
