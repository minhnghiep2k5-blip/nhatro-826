import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { RoomStatus } from '../../../shared/enums';
import type { JwtUser } from '../../../shared/types';
import { PricingService } from '../../billing/services/pricing.service';
import { AmenityService } from '../../room/services/amenity.service';
import { RoomService } from '../../room/services/room.service';
import { SettingService } from '../../system/services/setting.service';
import { LlmToolDeclaration } from '../providers/llm-provider.interface';
import { KnowledgeBaseService } from '../services/knowledge-base.service';

export interface SuggestedRoomCard {
  id: number;
  code: string;
  name: string;
  slug: string;
  price: number;
  area: number;
  floor: number;
  maxOccupants: number;
  status: RoomStatus;
  thumbnailUrl: string | null;
  amenities: Array<{ id: number; name: string; icon: string | null }>;
}

export interface ToolDispatchResult {
  data: unknown;
  suggestedRooms?: SuggestedRoomCard[];
  kbIds?: number[];
}

@Injectable()
export class ToolRegistryService {
  constructor(
    private readonly roomService: RoomService,
    private readonly pricingService: PricingService,
    private readonly settingService: SettingService,
    private readonly kbService: KnowledgeBaseService,
    private readonly dataSource: DataSource,
    private readonly amenityService: AmenityService,
  ) {}

  getDeclarations(isAuthenticated: boolean): LlmToolDeclaration[] {
    const publicTools: LlmToolDeclaration[] = [
      {
        name: 'search_rooms',
        description:
          'Tìm kiếm các phòng đang TRỐNG (available) tại Nhà trọ 826 theo giá, số người, tầng, diện tích.',
        parameters: {
          type: 'object',
          properties: {
            minPrice: { type: 'number' },
            maxPrice: { type: 'number' },
            occupants: { type: 'number' },
            floor: { type: 'number' },
            minArea: { type: 'number' },
            keyword: { type: 'string' },
            amenities: {
              type: 'array',
              items: { type: 'string' },
              description:
                'Tên tiện ích bắt buộc, ví dụ điều hòa, gác xép, WC riêng.',
            },
          },
        },
      },
      {
        name: 'get_room_detail',
        description: 'Xem chi tiết 1 phòng theo mã phòng (ví dụ P101, P201).',
        parameters: {
          type: 'object',
          properties: {
            roomCode: { type: 'string' },
          },
          required: ['roomCode'],
        },
      },
      {
        name: 'get_pricing',
        description: 'Lấy đơn giá điện, nước và các dịch vụ hiện hành.',
        parameters: { type: 'object', properties: {} },
      },
      {
        name: 'search_knowledge',
        description:
          'Tra cứu kho kiến thức FAQ, nội quy, vị trí, giờ đóng cổng, thủ tục thuê phòng.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string' },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_house_info',
        description:
          'Lấy địa chỉ, số điện thoại, Zalo và giờ đóng cổng Nhà trọ 826.',
        parameters: { type: 'object', properties: {} },
      },
    ];

    if (isAuthenticated) {
      publicTools.push(
        {
          name: 'get_my_latest_invoice',
          description:
            'Tra cứu hóa đơn gần nhất của chính khách thuê đang đăng nhập (tự xác thực từ JWT).',
          parameters: { type: 'object', properties: {} },
        },
        {
          name: 'get_my_contract',
          description:
            'Tra cứu hợp đồng thuê hiện tại của chính khách thuê đang đăng nhập (tự xác thực từ JWT).',
          parameters: { type: 'object', properties: {} },
        },
      );
    }

    return publicTools;
  }

  async dispatch(
    toolName: string,
    args: Record<string, unknown>,
    currentUser: JwtUser | null,
  ): Promise<ToolDispatchResult> {
    switch (toolName) {
      case 'search_rooms': {
        const requestedAmenities = Array.isArray(args.amenities)
          ? args.amenities.filter(
              (value): value is string => typeof value === 'string',
            )
          : [];
        const allAmenities = requestedAmenities.length
          ? await this.amenityService.findAllPublic()
          : [];
        const normalize = (value: string) =>
          value
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/gi, 'd')
            .toLowerCase()
            .trim();
        const matches = requestedAmenities.map((name) =>
          allAmenities.find((amenity) =>
            normalize(amenity.name).includes(normalize(name)),
          ),
        );
        if (matches.some((amenity) => !amenity)) {
          return {
            data: { message: 'Chưa có dữ liệu tiện ích đáp ứng đủ yêu cầu.' },
            suggestedRooms: [],
          };
        }
        const amenityIds = matches.map((amenity) => amenity!.id);
        const res = await this.roomService.findPublicList({
          status: RoomStatus.AVAILABLE,
          amenity_ids: amenityIds.length ? amenityIds : undefined,
          min_price:
            typeof args.minPrice === 'number' ? args.minPrice : undefined,
          max_price:
            typeof args.maxPrice === 'number' ? args.maxPrice : undefined,
          occupants:
            typeof args.occupants === 'number' ? args.occupants : undefined,
          floor: typeof args.floor === 'number' ? args.floor : undefined,
          min_area: typeof args.minArea === 'number' ? args.minArea : undefined,
          keyword: typeof args.keyword === 'string' ? args.keyword : undefined,
          page: 1,
          limit: 5,
        });
        return {
          data: res.items,
          suggestedRooms: res.items as SuggestedRoomCard[],
        };
      }

      case 'get_room_detail': {
        const code =
          typeof args.roomCode === 'string'
            ? args.roomCode.trim().toUpperCase()
            : '';
        const res = await this.roomService.findPublicList({
          status: 'all',
          keyword: code,
          page: 1,
          limit: 1,
        });
        const match = res.items.find((r) => r.code.toUpperCase() === code);
        return {
          data: match ?? { found: false, roomCode: code },
          suggestedRooms:
            match && match.status === RoomStatus.AVAILABLE
              ? [match as SuggestedRoomCard]
              : [],
        };
      }

      case 'get_pricing': {
        const pricing = await this.pricingService.getPublicPricing();
        return { data: pricing };
      }

      case 'search_knowledge': {
        const query = typeof args.query === 'string' ? args.query : '';
        const rows = await this.kbService.searchTop(query, 3);
        return {
          data: rows.map((k) => ({
            id: Number(k.id),
            category: k.category,
            title: k.title,
            content: k.content,
          })),
          kbIds: rows.map((k) => Number(k.id)),
        };
      }

      case 'get_house_info': {
        const info = await this.settingService.getPublicHouseInfo();
        return { data: info };
      }

      case 'get_my_latest_invoice': {
        // Guardrail BR-13: ONLY use userId from verified JWT, NEVER from LLM args
        if (!currentUser) {
          return {
            data: { error: 'Vui lòng đăng nhập để xem hóa đơn của bạn.' },
          };
        }
        const raw: unknown = await this.dataSource.query(
          `
          SELECT i.code, i.period, i.total_amount AS totalAmount, i.paid_amount AS paidAmount,
                 (i.total_amount - i.paid_amount) AS remainingAmount, i.status, i.due_date AS dueDate,
                 r.code AS roomCode
          FROM invoices i
          INNER JOIN rooms r ON r.id = i.room_id
          INNER JOIN contract_tenants ct ON ct.contract_id = i.contract_id
          INNER JOIN tenants t ON t.id = ct.tenant_id
          WHERE t.user_id = ? AND i.status NOT IN ('draft', 'cancelled')
          ORDER BY i.period DESC, i.id DESC
          LIMIT 1
          `,
          [currentUser.id],
        );
        const row = (raw as Array<Record<string, unknown>>)[0];
        return { data: row ?? { message: 'Bạn chưa có hóa đơn nào.' } };
      }

      case 'get_my_contract': {
        if (!currentUser) {
          return {
            data: { error: 'Vui lòng đăng nhập để xem hợp đồng của bạn.' },
          };
        }
        const raw: unknown = await this.dataSource.query(
          `
          SELECT c.code, c.start_date AS startDate, c.end_date AS endDate,
                 c.monthly_rent AS monthlyRent, c.deposit, c.status, r.code AS roomCode
          FROM contracts c
          INNER JOIN rooms r ON r.id = c.room_id
          INNER JOIN contract_tenants ct ON ct.contract_id = c.id
          INNER JOIN tenants t ON t.id = ct.tenant_id
          WHERE t.user_id = ?
          ORDER BY c.id DESC
          LIMIT 1
          `,
          [currentUser.id],
        );
        const row = (raw as Array<Record<string, unknown>>)[0];
        return { data: row ?? { message: 'Bạn chưa có hợp đồng thuê nào.' } };
      }

      default:
        return { data: { error: `Unknown tool: ${toolName}` } };
    }
  }
}
