import { HttpStatus, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { RentalRequestStatus, RoomStatus } from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import { UserService } from '../../auth/services/user.service';
import { RoomService } from '../../room/services/room.service';
import {
  ApproveRentalRequestDto,
  CreateRentalRequestDto,
  QueryRentalRequestsDto,
  RejectRentalRequestDto,
  ScheduleRentalRequestDto,
} from '../dto/rental-request.dto';
import { RentalRequestEntity } from '../entities/rental-request.entity';
import { RentalRequestRepository } from '../repositories/rental-request.repository';

@Injectable()
export class RentalRequestService {
  constructor(
    private readonly requestRepo: RentalRequestRepository,
    private readonly roomService: RoomService,
    private readonly userService: UserService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(userId: number, dto: CreateRentalRequestDto) {
    const room = await this.roomService.findEntityById(dto.roomId);
    if (!room || !room.isVisible) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }

    if (room.status !== RoomStatus.AVAILABLE) {
      throw new AppException(
        ERROR_CODES.ROOM_003,
        HttpStatus.BAD_REQUEST,
        'Phòng hiện không ở trạng thái trống',
      );
    }

    if (dto.occupants > room.maxOccupants) {
      throw new AppException(
        ERROR_CODES.REQ_004,
        HttpStatus.BAD_REQUEST,
        `Số người ở vượt quá sức chứa tối đa của phòng (${room.maxOccupants} người)`,
      );
    }

    const existingOpen = await this.requestRepo.findOpenByUserAndRoom(
      userId,
      dto.roomId,
    );
    if (existingOpen) {
      throw new AppException(
        ERROR_CODES.REQ_002,
        HttpStatus.CONFLICT,
        'Bạn đã có yêu cầu thuê đang mở cho phòng này',
      );
    }

    const entity = this.requestRepo.create({
      userId,
      roomId: room.id,
      fullName: dto.fullName.trim(),
      phone: dto.phone.trim(),
      expectedMoveInDate: dto.expectedMoveInDate,
      occupants: dto.occupants,
      leaseMonths: dto.leaseMonths ?? null,
      preferredViewingAt: dto.preferredViewingAt
        ? new Date(dto.preferredViewingAt)
        : null,
      note: dto.note?.trim() ?? null,
      status: RentalRequestStatus.PENDING,
    });

    const saved = await this.requestRepo.save(entity);
    saved.room = room;

    const adminIds = await this.userService.findAdminUserIds();
    this.eventEmitter.emit('notification.create', {
      userIds: adminIds,
      type: 'rental_request_created',
      title: `Yêu cầu thuê phòng ${room.code} mới`,
      content: `${saved.fullName} (${saved.phone}) vừa gửi yêu cầu thuê phòng ${room.code}.`,
      link: '/admin/requests',
    });

    return this.toResponse(saved);
  }

  async findMyList(userId: number, query: QueryRentalRequestsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [items, total] = await this.requestRepo.findByUser(userId, query);
    return buildPaginatedResult(
      items.map((r) => this.toResponse(r)),
      page,
      limit,
      total,
    );
  }

  async findMyDetail(userId: number, id: number) {
    const req = await this.requestRepo.findById(id);
    if (!req || Number(req.userId) !== Number(userId)) {
      throw new AppException(
        ERROR_CODES.REQ_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy yêu cầu thuê phòng',
      );
    }
    return this.toResponse(req);
  }

  async cancel(userId: number, id: number) {
    const req = await this.requestRepo.findById(id);
    if (!req || Number(req.userId) !== Number(userId)) {
      throw new AppException(
        ERROR_CODES.REQ_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy yêu cầu thuê phòng',
      );
    }

    if (
      req.status !== RentalRequestStatus.PENDING &&
      req.status !== RentalRequestStatus.SCHEDULED
    ) {
      throw new AppException(
        ERROR_CODES.REQ_003,
        HttpStatus.BAD_REQUEST,
        'Chỉ có thể hủy yêu cầu khi chưa được duyệt',
      );
    }

    req.status = RentalRequestStatus.CANCELLED;
    await this.requestRepo.save(req);
    return this.toResponse(req);
  }

  async findAdminList(query: QueryRentalRequestsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [items, total] = await this.requestRepo.findAllAdmin(query);
    return buildPaginatedResult(
      items.map((r) => this.toResponse(r, true)),
      page,
      limit,
      total,
    );
  }

  async findAdminDetail(id: number) {
    const req = await this.requestRepo.findById(id);
    if (!req) {
      throw new AppException(
        ERROR_CODES.REQ_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy yêu cầu thuê phòng',
      );
    }
    return this.toResponse(req, true);
  }

  async schedule(id: number, adminId: number, dto: ScheduleRentalRequestDto) {
    const req = await this.requestRepo.findById(id);
    if (!req) {
      throw new AppException(
        ERROR_CODES.REQ_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy yêu cầu thuê phòng',
      );
    }

    if (
      req.status !== RentalRequestStatus.PENDING &&
      req.status !== RentalRequestStatus.SCHEDULED
    ) {
      throw new AppException(
        ERROR_CODES.REQ_003,
        HttpStatus.BAD_REQUEST,
        'Không thể hẹn xem cho yêu cầu ở trạng thái hiện tại',
      );
    }

    req.status = RentalRequestStatus.SCHEDULED;
    req.scheduledViewingAt = new Date(dto.scheduledViewingAt);
    if (dto.adminNote !== undefined) req.adminNote = dto.adminNote;
    req.handledBy = adminId;
    req.handledAt = new Date();

    const saved = await this.requestRepo.save(req);
    this.eventEmitter.emit('notification.create', {
      userIds: [Number(req.userId)],
      type: 'rental_request_updated',
      title: `Chủ trọ đã hẹn lịch xem phòng ${req.room?.code ?? ''}`,
      content: `Lịch xem phòng dự kiến: ${dto.scheduledViewingAt}.`,
      link: '/my/requests',
    });

    return this.toResponse(saved, true);
  }

  async approve(id: number, adminId: number, dto: ApproveRentalRequestDto) {
    const req = await this.requestRepo.findById(id);
    if (!req) {
      throw new AppException(
        ERROR_CODES.REQ_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy yêu cầu thuê phòng',
      );
    }

    if (
      req.status !== RentalRequestStatus.PENDING &&
      req.status !== RentalRequestStatus.SCHEDULED
    ) {
      throw new AppException(
        ERROR_CODES.REQ_003,
        HttpStatus.BAD_REQUEST,
        'Chỉ có thể duyệt yêu cầu đang chờ xử lý hoặc đã hẹn xem',
      );
    }

    // Re-read the active room: its availability may have changed since submission.
    const room = await this.roomService.findEntityById(Number(req.roomId));
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }
    if (
      room.status !== RoomStatus.AVAILABLE &&
      room.status !== RoomStatus.RESERVED
    ) {
      throw new AppException(
        ERROR_CODES.ROOM_003,
        HttpStatus.BAD_REQUEST,
        'Phòng đã có người thuê hoặc đang bảo trì, không thể duyệt yêu cầu',
      );
    }
    req.room = room;

    req.status = RentalRequestStatus.APPROVED;
    if (dto.adminNote !== undefined) req.adminNote = dto.adminNote;
    req.handledBy = adminId;
    req.handledAt = new Date();
    const saved = await this.requestRepo.save(req);

    if (dto.markRoomReserved && req.room?.status === RoomStatus.AVAILABLE) {
      await this.roomService.updateStatus(
        Number(req.roomId),
        RoomStatus.RESERVED,
      );
    }

    this.eventEmitter.emit('notification.create', {
      userIds: [Number(req.userId)],
      type: 'rental_request_updated',
      title: `Yêu cầu thuê phòng ${req.room?.code ?? ''} đã được duyệt`,
      content: 'Vui lòng liên hệ chủ trọ để hoàn tất đặt cọc và lập hợp đồng.',
      link: '/my/requests',
    });

    return this.toResponse(saved, true);
  }

  async reject(id: number, adminId: number, dto: RejectRentalRequestDto) {
    const req = await this.requestRepo.findById(id);
    if (!req) {
      throw new AppException(
        ERROR_CODES.REQ_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy yêu cầu thuê phòng',
      );
    }

    if (
      req.status !== RentalRequestStatus.PENDING &&
      req.status !== RentalRequestStatus.SCHEDULED &&
      req.status !== RentalRequestStatus.APPROVED
    ) {
      throw new AppException(
        ERROR_CODES.REQ_003,
        HttpStatus.BAD_REQUEST,
        'Không thể từ chối yêu cầu ở trạng thái hiện tại',
      );
    }

    if (!dto.rejectReason?.trim()) {
      throw new AppException(
        ERROR_CODES.REQ_005,
        HttpStatus.BAD_REQUEST,
        'Vui lòng nhập lý do từ chối',
      );
    }

    req.status = RentalRequestStatus.REJECTED;
    req.rejectReason = dto.rejectReason.trim();
    if (dto.adminNote !== undefined) req.adminNote = dto.adminNote;
    req.handledBy = adminId;
    req.handledAt = new Date();
    const saved = await this.requestRepo.save(req);

    this.eventEmitter.emit('notification.create', {
      userIds: [Number(req.userId)],
      type: 'rental_request_updated',
      title: `Yêu cầu thuê phòng ${req.room?.code ?? ''} đã bị từ chối`,
      content: `Lý do: ${saved.rejectReason}`,
      link: '/my/requests',
    });

    return this.toResponse(saved, true);
  }

  async getContractDraft(id: number) {
    const req = await this.requestRepo.findById(id);
    if (!req) {
      throw new AppException(
        ERROR_CODES.REQ_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy yêu cầu thuê phòng',
      );
    }
    if (req.status !== RentalRequestStatus.APPROVED) {
      throw new AppException(
        ERROR_CODES.CON_007,
        HttpStatus.BAD_REQUEST,
        'Yêu cầu thuê phải ở trạng thái đã duyệt mới có thể lập hợp đồng',
      );
    }

    return {
      rentalRequestId: Number(req.id),
      roomId: Number(req.roomId),
      roomCode: req.room?.code,
      roomName: req.room?.name,
      monthlyRent: Number(req.room?.price ?? 0),
      deposit: Number(req.room?.deposit ?? 0),
      startDate: req.expectedMoveInDate,
      leaseMonths: req.leaseMonths ?? 6,
      occupants: req.occupants,
      customer: {
        userId: Number(req.userId),
        fullName: req.fullName,
        phone: req.phone,
        email: req.user?.email ?? null,
      },
    };
  }

  private toResponse(req: RentalRequestEntity, includeAdminFields = false) {
    return {
      id: Number(req.id),
      userId: Number(req.userId),
      roomId: Number(req.roomId),
      room: req.room
        ? {
            id: Number(req.room.id),
            code: req.room.code,
            name: req.room.name,
            slug: req.room.slug,
            price: Number(req.room.price),
            status: req.room.status,
          }
        : undefined,
      fullName: req.fullName,
      phone: req.phone,
      expectedMoveInDate: req.expectedMoveInDate,
      occupants: req.occupants,
      leaseMonths: req.leaseMonths,
      preferredViewingAt: req.preferredViewingAt,
      scheduledViewingAt: req.scheduledViewingAt,
      note: req.note,
      status: req.status,
      rejectReason: req.rejectReason,
      ...(includeAdminFields
        ? {
            adminNote: req.adminNote,
            handledBy: req.handledBy ? Number(req.handledBy) : null,
            handledAt: req.handledAt,
          }
        : {}),
      createdAt: req.createdAt,
      updatedAt: req.updatedAt,
    };
  }
}
