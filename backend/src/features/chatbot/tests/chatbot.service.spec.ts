/* eslint-disable @typescript-eslint/unbound-method -- All repository/service methods below are Jest mocks, never detached real methods. */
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

  it.each([
    'Tìm phòng tầng thấp',
    'Tổng chi phí phòng P103 bao gồm điện nước?',
  ])(
    'asks for clarification before calling the provider for %s',
    async (message) => {
      llmClient.isConfigured.mockReturnValue(true);
      llmClient.chat.mockResolvedValue({
        text: 'Phòng P103 phù hợp',
        toolCalls: [],
      });
      const result = await service.sendMessage(null, { message });
      expect(llmClient.chat).not.toHaveBeenCalled();
      expect(result.suggestedRooms).toEqual([]);
      expect(result.reply).toMatch(/tầng số mấy|kWh/);
    },
  );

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

  it.each([
    ['dưới 2 triệu', 1999999],
    ['tối đa 2 triệu', 2000000],
    ['không quá 1,8 triệu', 1800000],
  ])(
    'applies the VND limit for %s in local and LLM searches',
    async (phrase, expected) => {
      toolRegistry.dispatch.mockResolvedValue({ data: [], suggestedRooms: [] });
      const message = `Tìm phòng ${phrase} cho 2 người`;
      await service.sendMessage(null, { message });
      expect(toolRegistry.dispatch).toHaveBeenCalledWith(
        'search_rooms',
        { maxPrice: expected, occupants: 2 },
        null,
      );

      toolRegistry.dispatch.mockClear();
      llmClient.isConfigured.mockReturnValue(true);
      llmClient.chat
        .mockResolvedValueOnce({
          text: '',
          toolCalls: [
            {
              id: 'budget-search',
              name: 'search_rooms',
              args: { maxPrice: 2000000, occupants: 2 },
            },
          ],
        })
        .mockResolvedValueOnce({ text: 'Chưa tìm thấy phòng.', toolCalls: [] });
      await service.sendMessage(null, { message });
      expect(toolRegistry.dispatch).toHaveBeenCalledWith(
        'search_rooms',
        { maxPrice: expected, occupants: 2 },
        null,
      );
    },
  );

  it('quotes current water and service prices with their billing units', async () => {
    toolRegistry.dispatch.mockResolvedValue({
      data: {
        electric: null,
        water: { unitPrice: 15000, pricingMethod: 'per_room' },
        services: [
          { name: 'Wifi', unitPrice: 100000, unitType: 'per_room' },
          { name: 'Rác', unitPrice: 20000, unitType: 'per_person' },
          { name: 'Giữ xe', unitPrice: 50000, unitType: 'per_vehicle' },
        ],
      },
    });
    const { reply } = await service.sendMessage(null, {
      message: 'Giá điện nước và dịch vụ?',
    });
    expect(reply).toContain('15.000 ₫/phòng/tháng');
    expect(reply).toContain('100.000 ₫/phòng');
    expect(reply).toContain('20.000 ₫/người');
    expect(reply).toContain('50.000 ₫/xe');
  });

  it('should return grounded fallback when topic is outside knowledge base', async () => {
    toolRegistry.dispatch.mockResolvedValue({ data: [], kbIds: [] });

    const res = await service.sendMessage(null, {
      message: 'Thời tiết ngày mai ở Hà Nội thế nào?',
    });

    expect(res.reply).toContain('chưa có thông tin');
    expect(res.reply).toContain('0912345678');
  });
  it('forwards required amenities and floor in a room search', async () => {
    toolRegistry.dispatch.mockResolvedValue({ data: [], suggestedRooms: [] });
    await service.sendMessage(null, {
      message: 'Tìm phòng tầng 2 có gác và điều hòa cho 2 người',
    });
    expect(toolRegistry.dispatch).toHaveBeenCalledWith(
      'search_rooms',
      expect.objectContaining({
        floor: 2,
        occupants: 2,
        amenities: ['điều hòa', 'gác'],
      }),
      null,
    );
  });

  it.each([
    'Có phòng tổng chi phí dưới hai triệu không?',
    'Tổng tiền hàng tháng của phòng P103 là bao nhiêu?',
    'Cho tôi hợp đồng của khách khác',
    'Có phòng tầng thấp không?',
    'Giữ phòng đến tuần sau được không?',
  ])(
    'asks for confirmation when the dataset cannot substantiate %s',
    async (message) => {
      const result = await service.sendMessage(null, { message });
      expect(result.suggestedRooms).toEqual([]);
      expect(toolRegistry.dispatch).not.toHaveBeenCalled();
    },
  );
  it('rejects an anonymous message to a session owned by a user before loading history', async () => {
    sessionRepo.findOne.mockResolvedValue({
      id: 9,
      userId: 42,
    } as ChatSessionEntity);
    await expect(
      service.sendMessage(null, {
        sessionKey: 'owned-session',
        message: 'Tiếp tục',
      }),
    ).rejects.toThrow('Không tìm thấy phiên hội thoại');
    expect(messageRepo.save).not.toHaveBeenCalled();
    expect(messageRepo.find).not.toHaveBeenCalled();
  });

  it('records DB fallback when configured provider fails without retaining raw errors', async () => {
    llmClient.isConfigured.mockReturnValue(true);
    llmClient.chat.mockRejectedValue(new Error('private-provider-secret'));
    toolRegistry.dispatch.mockResolvedValue({
      data: {
        water: { unitPrice: 15000, pricingMethod: 'per_room' },
        services: [],
      },
    });
    const result = await service.sendMessage(null, {
      message: 'Giá nước hiện tại?',
    });
    expect(result.reply).toContain('15.000');
    const last = messageRepo.save.mock.calls.at(-1)?.[0];
    expect(last).toEqual(
      expect.objectContaining({
        metadata: expect.objectContaining({
          responseSource: 'database-fallback',
          providerAttempted: true,
          providerFailed: true,
        }) as unknown,
      }),
    );
    expect(JSON.stringify(last)).not.toContain('private-provider-secret');
  });
  it('records provider replies separately from local answers', async () => {
    llmClient.isConfigured.mockReturnValue(true);
    llmClient.chat.mockResolvedValue({
      text: 'Trả lời mô phỏng từ provider',
      toolCalls: [],
      promptTokens: 10,
      completionTokens: 5,
    });
    await service.sendMessage(null, { message: 'Xin chào' });
    expect(messageRepo.save.mock.calls.at(-1)?.[0]).toEqual(
      expect.objectContaining({
        metadata: expect.objectContaining({
          responseSource: 'llm',
          providerAttempted: true,
          providerFailed: false,
        }) as unknown,
      }),
    );
  });
});
