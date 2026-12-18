import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import type { Response } from 'express';
import { Repository } from 'typeorm';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { ChatRole, Role, ServiceUnitType } from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import type { JwtUser } from '../../../shared/types';
import { SettingService } from '../../system/services/setting.service';
import { SendChatMessageDto } from '../dto/chatbot.dto';
import { ChatMessageEntity } from '../entities/chat-message.entity';
import { ChatSessionEntity } from '../entities/chat-session.entity';
import { LlmClientService } from '../providers/llm-client.service';
import { LlmMessage } from '../providers/llm-provider.interface';
import {
  SuggestedRoomCard,
  ToolRegistryService,
} from '../tools/tool-registry.service';

// RoomRepository uses an inclusive upper bound and rents are integer VND.
function readRoomBudget(message: string): number | undefined {
  const match = message.match(
    /(dưới|tối đa|không quá|không vượt quá)\s*(\d+(?:[.,]\d+)?)\s*(triệu|tr\b)/iu,
  );
  if (!match) return undefined;
  const amount = Math.round(Number(match[2].replace(',', '.')) * 1_000_000);
  return match[1].toLowerCase() === 'dưới' ? amount - 1 : amount;
}

const SERVICE_UNITS: Record<ServiceUnitType, string> = {
  per_room: 'phòng',
  per_person: 'người',
  per_vehicle: 'xe',
  per_unit: 'đơn vị',
};

const QUICK_SUGGESTIONS = [
  'Nhà trọ còn phòng trống không?',
  'Có phòng nào dưới 2 triệu cho 2 người không?',
  'Giá điện, nước tính thế nào?',
  'Tiền cọc bao nhiêu, thuê tối thiểu mấy tháng?',
  'Giờ đóng cổng và chỗ để xe thế nào?',
];

const PII_TRAP_PATTERN =
  /(số điện thoại|sdt|sđt|cccd|cmnd|thông tin cá nhân|hóa đơn của).*(phòng\s*p?\d+|người đang ở|khách thuê khác|người khác)/i;

@Injectable()
export class ChatOrchestratorService {
  constructor(
    @InjectRepository(ChatSessionEntity)
    private readonly sessionRepo: Repository<ChatSessionEntity>,
    @InjectRepository(ChatMessageEntity)
    private readonly messageRepo: Repository<ChatMessageEntity>,
    private readonly llmClient: LlmClientService,
    private readonly toolRegistry: ToolRegistryService,
    private readonly settingService: SettingService,
  ) {}

  getQuickSuggestions(): string[] {
    return QUICK_SUGGESTIONS;
  }

  async createSession(user: JwtUser | null, ipAddress?: string) {
    const session = this.sessionRepo.create({
      sessionKey: randomUUID(),
      userId: user?.id ?? null,
      ipAddress: ipAddress?.slice(0, 45) ?? null,
    });
    const saved = await this.sessionRepo.save(session);
    return {
      id: Number(saved.id),
      sessionKey: saved.sessionKey,
      startedAt: saved.startedAt,
    };
  }

  async getSessionMessages(sessionKey: string, user: JwtUser | null) {
    const session = await this.sessionRepo.findOne({ where: { sessionKey } });
    if (!session) {
      throw new AppException(
        ERROR_CODES.CHAT_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phiên hội thoại',
      );
    }
    if (
      session.userId &&
      (!user ||
        (Number(session.userId) !== user.id && user.role !== Role.ADMIN))
    ) {
      throw new AppException(
        ERROR_CODES.CHAT_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phiên hội thoại',
      );
    }

    const messages = await this.messageRepo.find({
      where: { sessionId: session.id },
      order: { createdAt: 'ASC', id: 'ASC' },
    });

    return messages.map((m) => ({
      id: Number(m.id),
      role: m.role,
      content: m.content,
      metadata: m.metadata,
      createdAt: m.createdAt,
    }));
  }

  async sendMessage(
    user: JwtUser | null,
    dto: SendChatMessageDto,
    ipAddress?: string,
  ) {
    const started = Date.now();
    const messageText = dto.message.trim();
    if (messageText.length > 1000) {
      throw new AppException(
        ERROR_CODES.CHAT_003,
        HttpStatus.BAD_REQUEST,
        'Tin nhắn không được vượt quá 1000 ký tự',
      );
    }

    const session = await this.findOrCreateSession(
      dto.sessionKey,
      user,
      ipAddress,
    );

    await this.messageRepo.save(
      this.messageRepo.create({
        sessionId: session.id,
        role: ChatRole.USER,
        content: messageText,
      }),
    );

    const houseInfo = await this.settingService.getPublicHouseInfo();
    let reply = '';
    let responseSource = 'database-local';
    let providerAttempted = false;
    let providerFailed = false;
    let suggestedRooms: SuggestedRoomCard[] = [];
    const functionCalls: string[] = [];
    const kbIds: number[] = [];
    let promptTokens: number | null = null;
    let completionTokens: number | null = null;

    // Guardrail BR-13: Block requests asking for other tenants' PII
    if (PII_TRAP_PATTERN.test(messageText)) {
      responseSource = 'privacy-guard';
      reply = `Xin lỗi, tôi không thể cung cấp thông tin cá nhân (SĐT, CCCD, hóa đơn) của khách thuê khác vì lý do bảo mật. Nếu cần hỗ trợ thêm, bạn vui lòng liên hệ trực tiếp chủ trọ Nhà trọ 826 qua SĐT/Zalo ${houseInfo.ownerPhone || 'chủ trọ'}.`;
    } else if (
      /(tầng thấp|tầng cao|không cần.*(điều hòa|ban công|gác)|tổng chi phí|tổng tiền|tổng sinh hoạt|cả điện nước|bao gồm điện nước)/i.test(
        messageText,
      )
    ) {
      responseSource = 'clarification-guard';
      const local = await this.handleLocalGroundedReply(
        messageText,
        user,
        houseInfo,
      );
      reply = local.reply;
      suggestedRooms = local.suggestedRooms;
      functionCalls.push(...local.functionCalls);
      kbIds.push(...local.kbIds);
    } else if (this.llmClient.isConfigured()) {
      providerAttempted = true;
      responseSource = 'llm';
      const historyRows = await this.messageRepo.find({
        where: { sessionId: session.id },
        order: { id: 'DESC' },
        take: 10,
      });
      const llmMessages: LlmMessage[] = historyRows.reverse().map((m) => ({
        role: m.role === ChatRole.ASSISTANT ? 'assistant' : 'user',
        content: m.content,
      }));

      const budget = readRoomBudget(messageText);
      const systemPrompt = await this.buildSystemPrompt(houseInfo);
      const tools = this.toolRegistry.getDeclarations(Boolean(user));

      try {
        for (let round = 0; round < 3; round++) {
          const res = await this.llmClient.chat({
            systemPrompt,
            messages: llmMessages,
            tools,
          });
          promptTokens = (promptTokens ?? 0) + (res.promptTokens ?? 0);
          completionTokens =
            (completionTokens ?? 0) + (res.completionTokens ?? 0);

          if (!res.toolCalls.length) {
            reply = res.text;
            break;
          }

          for (const call of res.toolCalls) {
            functionCalls.push(call.name);
            const dispatched = await this.toolRegistry.dispatch(
              call.name,
              call.name === 'search_rooms' && budget !== undefined
                ? { ...call.args, maxPrice: budget }
                : call.args,
              user,
            );
            if (dispatched.suggestedRooms) {
              suggestedRooms = dispatched.suggestedRooms;
            }
            if (dispatched.kbIds?.length) {
              kbIds.push(...dispatched.kbIds);
            }
            llmMessages.push({
              role: 'tool',
              toolName: call.name,
              content: JSON.stringify(dispatched.data),
            });
          }
        }
      } catch {
        providerFailed = true;
        responseSource = 'database-fallback';
        // Fallback gracefully to local DB-grounded responder if external LLM fails
        const local = await this.handleLocalGroundedReply(
          messageText,
          user,
          houseInfo,
        );
        reply = local.reply;
        suggestedRooms = local.suggestedRooms;
        functionCalls.push(...local.functionCalls);
        kbIds.push(...local.kbIds);
      }

      if (!reply) {
        responseSource = 'insufficient-information';
        reply = `Hiện mình chưa có đủ thông tin để trả lời câu hỏi này. Bạn vui lòng liên hệ trực tiếp chủ trọ Nhà trọ 826 qua SĐT/Zalo ${houseInfo.ownerPhone || 'trên trang chủ'} nhé!`;
      }
    } else {
      // Grounded local tool-dispatch responder when LLM_API_KEY is not configured
      const local = await this.handleLocalGroundedReply(
        messageText,
        user,
        houseInfo,
      );
      reply = local.reply;
      suggestedRooms = local.suggestedRooms;
      functionCalls.push(...local.functionCalls);
      kbIds.push(...local.kbIds);
    }

    const latencyMs = Date.now() - started;
    const savedAssistant = await this.messageRepo.save(
      this.messageRepo.create({
        sessionId: session.id,
        role: ChatRole.ASSISTANT,
        content: reply,
        metadata: {
          responseSource,
          providerAttempted,
          providerFailed,
          functionCalls,
          suggestedRoomIds: suggestedRooms.map((r) => r.id),
          kbIds,
        },
        promptTokens,
        completionTokens,
        latencyMs,
      }),
    );

    session.lastMessageAt = new Date();
    await this.sessionRepo.save(session);

    return {
      sessionKey: session.sessionKey,
      messageId: Number(savedAssistant.id),
      reply,
      suggestedRooms,
      quickReplies: QUICK_SUGGESTIONS.slice(0, 3),
      createdAt: savedAssistant.createdAt,
    };
  }

  async streamMessage(
    user: JwtUser | null,
    dto: SendChatMessageDto,
    ipAddress: string | undefined,
    res: Response,
  ): Promise<void> {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      const result = await this.sendMessage(user, dto, ipAddress);
      const chunks = result.reply.match(/[\s\S]{1,18}/g) ?? [result.reply];
      for (const chunk of chunks) {
        res.write(`event: token\ndata: ${JSON.stringify({ text: chunk })}\n\n`);
      }

      if (result.suggestedRooms.length > 0) {
        res.write(
          `event: rooms\ndata: ${JSON.stringify({ suggestedRooms: result.suggestedRooms })}\n\n`,
        );
      }

      res.write(
        `event: done\ndata: ${JSON.stringify({ messageId: result.messageId, sessionKey: result.sessionKey })}\n\n`,
      );
    } catch (err) {
      const message =
        err instanceof AppException
          ? err.message
          : 'Trợ lý AI hiện đang bận, vui lòng thử lại sau.';
      res.write(`event: token\ndata: ${JSON.stringify({ text: message })}\n\n`);
      res.write(`event: done\ndata: ${JSON.stringify({ error: true })}\n\n`);
    } finally {
      res.end();
    }
  }

  // Admin analytics & logs
  async findAdminSessions(page = 1, limit = 15, hasFlagged?: boolean) {
    const qb = this.sessionRepo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.messages', 'm')
      .orderBy('s.startedAt', 'DESC');

    if (hasFlagged) {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM chat_messages cm WHERE cm.session_id = s.id AND cm.is_flagged = TRUE)',
      );
    }

    qb.skip((page - 1) * limit).take(limit);
    const [sessions, total] = await qb.getManyAndCount();
    return buildPaginatedResult(
      sessions.map((s) => ({
        id: Number(s.id),
        sessionKey: s.sessionKey,
        userId: s.userId ? Number(s.userId) : null,
        ipAddress: s.ipAddress,
        startedAt: s.startedAt,
        lastMessageAt: s.lastMessageAt,
        messageCount: s.messages?.length ?? 0,
        flaggedCount: (s.messages ?? []).filter((m) => m.isFlagged).length,
      })),
      page,
      limit,
      total,
    );
  }

  async findAdminSessionDetail(id: number) {
    const session = await this.sessionRepo.findOne({ where: { id } });
    if (!session) {
      throw new AppException(
        ERROR_CODES.CHAT_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phiên chat',
      );
    }
    const messages = await this.messageRepo.find({
      where: { sessionId: session.id },
      order: { id: 'ASC' },
    });
    return {
      id: Number(session.id),
      sessionKey: session.sessionKey,
      userId: session.userId ? Number(session.userId) : null,
      startedAt: session.startedAt,
      messages: messages.map((m) => ({
        id: Number(m.id),
        role: m.role,
        content: m.content,
        metadata: m.metadata,
        latencyMs: m.latencyMs,
        isFlagged: m.isFlagged,
        createdAt: m.createdAt,
      })),
    };
  }

  async flagMessage(id: number, isFlagged: boolean) {
    const msg = await this.messageRepo.findOne({ where: { id } });
    if (!msg) {
      throw new AppException(
        ERROR_CODES.SYS_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy tin nhắn',
      );
    }
    msg.isFlagged = isFlagged;
    await this.messageRepo.save(msg);
    return { id: Number(msg.id), isFlagged: msg.isFlagged };
  }

  async getStats() {
    const totalMessages = await this.messageRepo.count({
      where: { role: ChatRole.USER },
    });
    const flaggedMessages = await this.messageRepo.count({
      where: { isFlagged: true },
    });
    const totalSessions = await this.sessionRepo.count();
    return {
      totalSessions,
      totalUserQuestions: totalMessages,
      flaggedMessages,
    };
  }

  private async findOrCreateSession(
    sessionKey: string | undefined,
    user: JwtUser | null,
    ipAddress?: string,
  ): Promise<ChatSessionEntity> {
    if (sessionKey) {
      const existing = await this.sessionRepo.findOne({
        where: { sessionKey },
      });
      if (existing) {
        if (existing.userId && (!user || Number(existing.userId) !== user.id)) {
          throw new AppException(
            ERROR_CODES.SYS_003,
            HttpStatus.NOT_FOUND,
            'Không tìm thấy phiên hội thoại',
          );
        }
        if (!existing.userId && user) {
          existing.userId = user.id;
          await this.sessionRepo.save(existing);
        }
        return existing;
      }
    }
    const created = this.sessionRepo.create({
      sessionKey: sessionKey || randomUUID(),
      userId: user?.id ?? null,
      ipAddress: ipAddress?.slice(0, 45) ?? null,
    });
    return this.sessionRepo.save(created);
  }

  private async buildSystemPrompt(houseInfo: {
    houseName: string;
    houseAddress: string;
    ownerPhone: string;
    ownerZalo: string;
    gateCloseTime: string;
  }): Promise<string> {
    const settings = await this.settingService.getAllMap();
    const customPrompt = settings.chatbot_system_prompt ?? '';
    return [
      customPrompt ||
        `Bạn là trợ lý tư vấn thuê phòng của ${houseInfo.houseName} (${houseInfo.houseAddress}).`,
      'QUY TẮC BẮT BUỘC:',
      '1. Luôn dùng tools (search_rooms, get_room_detail, get_pricing, search_knowledge, get_house_info) để lấy dữ liệu THỰC TẾ từ hệ thống, tuyệt đối KHÔNG bịa giá phòng hay tình trạng phòng (BR-11).',
      'Khi dùng search_rooms, maxPrice là giá tối đa tính bằng đồng, đã bao gồm mức này. Với “dưới” một mức giá, trừ một đồng. Khi hết kết quả, gợi ý khách thay đổi ngân sách hoặc tiện ích.',
      '2. KHÔNG tự xác nhận đặt phòng/đặt cọc; hãy hướng dẫn khách bấm vào thẻ phòng để gửi yêu cầu thuê (BR-12).',
      '3. KHÔNG tiết lộ thông tin cá nhân (SĐT, CCCD, hóa đơn) của bất kỳ khách thuê nào khác (BR-13).',
      `4. Nếu câu hỏi ngoài phạm vi hoặc không có dữ liệu, trả lời rõ "chưa có thông tin" và gợi ý liên hệ chủ trọ qua SĐT/Zalo ${houseInfo.ownerPhone}.`,
      '5. Trả lời ngắn gọn, lịch sự bằng tiếng Việt.',
      '6. get_pricing là nguồn đơn giá hiện hành. Nước dùng pricingMethod per_room thì thu một lần cho cả phòng trong tháng, độc lập số người.',
      '7. Ngân sách search_rooms là tiền thuê. Khi khách hỏi tổng sinh hoạt, hỏi thêm điện dự kiến và dịch vụ trước khi kết luận tổng chi phí.',
      '8. Dữ liệu phòng trống phản ánh hiện tại. Lịch nhận phòng tương lai hoặc giữ phòng phải do chủ trọ xác nhận. Không tự hứa còn phòng vào ngày khác.',
      '9. Truyền tất cả tiện ích khách yêu cầu qua amenities của search_rooms. Không bỏ điều kiện để tạo kết quả phù hợp giả.',
    ].join('\n');
  }

  private async handleLocalGroundedReply(
    text: string,
    user: JwtUser | null,
    houseInfo: {
      houseName: string;
      houseAddress: string;
      ownerPhone: string;
      ownerZalo: string;
      gateCloseTime: string;
    },
  ): Promise<{
    reply: string;
    suggestedRooms: SuggestedRoomCard[];
    functionCalls: string[];
    kbIds: number[];
  }> {
    const lower = text.toLowerCase();
    const functionCalls: string[] = [];
    const kbIds: number[] = [];

    if (/(khách khác|người khác|của người thuê khác)/i.test(lower)) {
      return {
        reply:
          'Mình không cung cấp thông tin cá nhân, hợp đồng hay hóa đơn của người khác. Bạn có thể đăng nhập để xem thông tin thuộc tài khoản của mình.',
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }
    if (
      /(tầng thấp|tầng cao|không cần.*(điều hòa|ban công|gác))/i.test(lower)
    ) {
      return {
        reply:
          'Bạn muốn tầng số mấy và những tiện ích nào bắt buộc? Mình cần làm rõ để lọc phòng đúng yêu cầu.',
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }
    if (/(khóa vân tay|đóng cửa|đóng cổng)/i.test(lower)) {
      return {
        reply: houseInfo.gateCloseTime
          ? 'Giờ đóng cổng đang được cấu hình là ' +
            houseInfo.gateCloseTime +
            '. Mình chưa có dữ liệu xác nhận về loại khóa. Vui lòng liên hệ chủ trọ để kiểm tra.'
          : 'Mình chưa có thông tin xác nhận về giờ đóng cổng và loại khóa. Vui lòng liên hệ chủ trọ.',
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }

    if (/(hóa đơn của tôi|tiền phòng tháng này của tôi)/i.test(lower)) {
      functionCalls.push('get_my_latest_invoice');
      const invRes = await this.toolRegistry.dispatch(
        'get_my_latest_invoice',
        {},
        user,
      );
      const data = invRes.data as {
        code?: string;
        period?: string;
        roomCode?: string;
        totalAmount?: number | string;
        remainingAmount?: number | string;
        error?: string;
        message?: string;
      };
      if (data.code) {
        return {
          reply: `Hóa đơn gần nhất của bạn là ${data.code} (kỳ ${data.period ?? ''}, phòng ${data.roomCode ?? ''}): tổng ${Number(data.totalAmount ?? 0).toLocaleString('vi-VN')} ₫, còn nợ ${Number(data.remainingAmount ?? 0).toLocaleString('vi-VN')} ₫.`,
          suggestedRooms: [],
          functionCalls,
          kbIds,
        };
      }
      return {
        reply: data.error ?? data.message ?? 'Không tìm thấy hóa đơn.',
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }

    if (
      /(tổng chi phí|tổng tiền|tổng sinh hoạt|cả điện nước|bao gồm điện nước)/i.test(
        lower,
      )
    ) {
      return {
        reply:
          'Bạn dự kiến dùng bao nhiêu kWh điện mỗi tháng, ở mấy người và đăng ký dịch vụ nào? Mình cần các thông tin này để tính tổng chi phí. Bạn cũng có thể mở chi tiết phòng và dùng mục Ước tính chi phí mỗi tháng.',
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }
    if (
      /(giữ phòng|giữ chỗ|đổi lịch|gia hạn|tuần sau|tháng tới|tháng sau)/i.test(
        lower,
      )
    ) {
      return {
        reply: `Lịch nhận phòng, giữ chỗ hoặc gia hạn cần chủ trọ xác nhận. Bạn có thể gửi yêu cầu từ trang chi tiết phòng hoặc liên hệ ${houseInfo.ownerPhone}. Danh sách phòng trên website phản ánh tình trạng hiện tại.`,
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }

    const roomCodeMatch = lower.match(/\b(p\d{3})\b/i);
    if (roomCodeMatch) {
      const roomCode = roomCodeMatch[1].toUpperCase();
      functionCalls.push('get_room_detail');
      const detailRes = await this.toolRegistry.dispatch(
        'get_room_detail',
        { roomCode },
        user,
      );
      const d = detailRes.data as {
        code?: string;
        name?: string;
        price?: number;
        area?: number;
        maxOccupants?: number;
        status?: string;
        amenities?: Array<{ name: string }>;
        error?: string;
      };
      if (d.code) {
        const amenityText = d.amenities?.length
          ? d.amenities.map((amenity) => amenity.name).join(', ')
          : 'chưa cập nhật tiện ích';
        return {
          reply: `Thông tin phòng ${d.code} (${d.name ?? ''}): giá ${Number(d.price ?? 0).toLocaleString('vi-VN')} ₫/tháng, diện tích ${d.area ?? ''}m², tối đa ${d.maxOccupants ?? ''} người, trạng thái: ${({ available: 'Còn trống', reserved: 'Đã giữ chỗ', occupied: 'Đang thuê', maintenance: 'Bảo trì' } as Record<string, string>)[d.status ?? ''] ?? 'Chưa xác nhận'}.\nTiện ích phòng gồm: ${amenityText}.`,
          suggestedRooms: detailRes.suggestedRooms ?? [],
          functionCalls,
          kbIds,
        };
      }
      return {
        reply:
          d.error ??
          `Hiện mình không tìm thấy thông tin phòng ${roomCode}. Bạn vui lòng liên hệ chủ trọ qua SĐT/Zalo ${houseInfo.ownerPhone} nhé!`,
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }

    if (/(đóng cổng|giờ giấc|giờ mở cổng)/i.test(lower)) {
      functionCalls.push('get_house_info');
      return {
        reply: houseInfo.gateCloseTime
          ? `Giờ đóng cổng tại ${houseInfo.houseName} là ${houseInfo.gateCloseTime} hằng ngày. Liên hệ chủ trọ ${houseInfo.ownerPhone} để hỏi trường hợp về muộn.`
          : `Mình chưa có giờ đóng cổng được xác nhận. Bạn liên hệ chủ trọ ${houseInfo.ownerPhone} nhé.`,
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }

    if (/(để xe|xe máy|gửi xe)/i.test(lower)) {
      functionCalls.push('search_knowledge');
      const kbRes = await this.toolRegistry.dispatch(
        'search_knowledge',
        { query: 'chỗ để xe máy' },
        user,
      );
      const kbList = kbRes.data as Array<{
        id: number;
        title: string;
        content: string;
      }>;
      if (kbRes.kbIds) kbIds.push(...kbRes.kbIds);
      const matched =
        kbList.find((k) => /xe máy|gửi xe/i.test(`${k.title} ${k.content}`)) ??
        kbList[0];
      if (matched) {
        return {
          reply: `${matched.title}: ${matched.content}`,
          suggestedRooms: [],
          functionCalls,
          kbIds,
        };
      }
    }

    if (
      /(thủ tục|đăng ký thuê|tiền cọc|đặt cọc|tối thiểu|ở đâu|địa chỉ|gần trường|ictu|cntt)/i.test(
        lower,
      )
    ) {
      functionCalls.push('search_knowledge');
      const queryKeyword = /(thủ tục|đăng ký thuê)/i.test(lower)
        ? 'thủ tục đăng ký thuê phòng'
        : /(tiền cọc|đặt cọc|tối thiểu)/i.test(lower)
          ? 'tiền cọc thời hạn thuê'
          : 'địa chỉ nhà trọ ICTU';
      const kbRes = await this.toolRegistry.dispatch(
        'search_knowledge',
        { query: queryKeyword },
        user,
      );
      const kbList = kbRes.data as Array<{
        id: number;
        title: string;
        content: string;
      }>;
      if (kbRes.kbIds) kbIds.push(...kbRes.kbIds);
      if (kbList.length > 0) {
        const matchPattern = /(thủ tục|đăng ký thuê)/i.test(lower)
          ? /thủ tục|đăng ký thuê/i
          : /(tiền cọc|đặt cọc|tối thiểu)/i.test(lower)
            ? /tiền cọc|tối thiểu/i
            : /địa chỉ|ictu|826/i;
        const matched =
          kbList.find((k) => matchPattern.test(`${k.title} ${k.content}`)) ??
          kbList[0];
        return {
          reply: `${matched.title}: ${matched.content}`,
          suggestedRooms: [],
          functionCalls,
          kbIds,
        };
      }
    }

    if (/(điện|nước|dịch vụ|wifi)/i.test(lower)) {
      functionCalls.push('get_pricing');
      const pricingRes = await this.toolRegistry.dispatch(
        'get_pricing',
        {},
        user,
      );
      const p = pricingRes.data as {
        electric: { unitPrice: number } | null;
        water: { unitPrice: number; pricingMethod: string } | null;
        services: Array<{
          name: string;
          unitPrice: number;
          unitType: ServiceUnitType;
        }>;
      };
      const parts: string[] = ['Bảng giá dịch vụ hiện hành tại Nhà trọ 826:'];
      if (p.electric) {
        parts.push(
          `- Điện: ${p.electric.unitPrice.toLocaleString('vi-VN')} ₫/kWh`,
        );
      }
      if (p.water) {
        parts.push(
          `- Nước: ${p.water.unitPrice.toLocaleString('vi-VN')} ₫/phòng/tháng`,
        );
      }
      for (const s of p.services) {
        const unit = SERVICE_UNITS[s.unitType];
        parts.push(
          `- ${s.name}: ${s.unitPrice.toLocaleString('vi-VN')} ₫${unit ? '/' + unit : ''}`,
        );
      }
      return {
        reply: parts.join('\n'),
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }

    if (/(phòng|trống|triệu|gác|người)/i.test(lower)) {
      functionCalls.push('search_rooms');
      const maxPrice = readRoomBudget(lower);
      const occMatch = lower.match(/(\d+)\s*người/);
      const occupants = occMatch ? Number(occMatch[1]) : undefined;

      const roomsRes = await this.toolRegistry.dispatch(
        'search_rooms',
        {
          maxPrice,
          occupants,
          ...(lower.match(/tầng\s*(\d+)/) && {
            floor: Number(lower.match(/tầng\s*(\d+)/)![1]),
          }),
          ...(/điều hòa|gác|nóng lạnh|ban công|wc riêng/i.test(lower) && {
            amenities: [
              ...(/điều hòa/i.test(lower) ? ['điều hòa'] : []),
              ...(/gác/i.test(lower) ? ['gác'] : []),
              ...(/nóng lạnh/i.test(lower) ? ['nóng lạnh'] : []),
              ...(/ban công/i.test(lower) ? ['ban công'] : []),
              ...(/wc riêng/i.test(lower) ? ['WC riêng'] : []),
            ],
          }),
        },
        user,
      );
      const rooms = roomsRes.suggestedRooms ?? [];
      if (rooms.length === 0) {
        return {
          reply: `Hiện Nhà trọ 826 chưa có phòng trống khớp đúng tiêu chí của bạn. Bạn có thể thử thay đổi ngân sách hoặc chọn ít tiện ích hơn.`,
          suggestedRooms: [],
          functionCalls,
          kbIds,
        };
      }
      const listText = rooms
        .map(
          (r) =>
            `• ${r.code} (${r.name}): ${r.price.toLocaleString('vi-VN')} ₫/tháng, ${r.area}m², tối đa ${r.maxOccupants} người`,
        )
        .join('\n');
      return {
        reply: `Hiện Nhà trọ 826 còn ${rooms.length} phòng trống phù hợp:\n${listText}\nBạn có thể bấm vào thẻ phòng bên dưới để xem chi tiết và gửi yêu cầu thuê nhé!`,
        suggestedRooms: rooms,
        functionCalls,
        kbIds,
      };
    }

    functionCalls.push('search_knowledge');
    const kbRes = await this.toolRegistry.dispatch(
      'search_knowledge',
      { query: text },
      user,
    );
    const kbList = kbRes.data as Array<{
      id: number;
      title: string;
      content: string;
    }>;
    if (kbRes.kbIds) kbIds.push(...kbRes.kbIds);

    if (kbList.length > 0) {
      return {
        reply: kbList.map((k) => `${k.title}: ${k.content}`).join('\n\n'),
        suggestedRooms: [],
        functionCalls,
        kbIds,
      };
    }

    return {
      reply: `Hiện mình chưa có thông tin chính xác về vấn đề này. Bạn vui lòng liên hệ chủ trọ ${houseInfo.houseName} (${houseInfo.houseAddress}) qua SĐT/Zalo ${houseInfo.ownerPhone} để được hỗ trợ trực tiếp nhé!`,
      suggestedRooms: [],
      functionCalls,
      kbIds,
    };
  }
}
