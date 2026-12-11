import { DataSource } from 'typeorm';
import { HttpStatus, Injectable } from '@nestjs/common';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { RoomStatus } from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import { toVietnameseSlug } from '../../../shared/utils/slug.util';
import { StorageService } from '../../../core/storage/storage.service';
import { CreateRoomDto, QueryRoomDto, UpdateRoomDto } from '../dto/room.dto';
import { RoomImageEntity } from '../entities/room-image.entity';
import { RoomEntity } from '../entities/room.entity';
import { AmenityRepository } from '../repositories/amenity.repository';
import { RoomRepository } from '../repositories/room.repository';

const ADMIN_ALLOWED_TRANSITIONS: Record<RoomStatus, RoomStatus[]> = {
  [RoomStatus.AVAILABLE]: [RoomStatus.RESERVED, RoomStatus.MAINTENANCE],
  [RoomStatus.RESERVED]: [RoomStatus.AVAILABLE],
  [RoomStatus.OCCUPIED]: [], // Chỉ đổi qua luồng thanh lý hợp đồng
  [RoomStatus.MAINTENANCE]: [RoomStatus.AVAILABLE],
};

@Injectable()
export class RoomService {
  constructor(
    private readonly roomRepo: RoomRepository,
    private readonly amenityRepo: AmenityRepository,
    private readonly storageService: StorageService,
    private readonly dataSource: DataSource,
  ) {}

  async findPublicList(query: QueryRoomDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const [rooms, total] = await this.roomRepo.searchPublic(query);
    return buildPaginatedResult(
      rooms.map((r) => this.toSummary(r)),
      page,
      limit,
      total,
    );
  }

  async findPublicDetail(slug: string) {
    const room = await this.roomRepo.findBySlugPublic(slug);
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }
    const pricing = await this.roomRepo.getCurrentPublicPricing();
    return {
      ...this.toDetail(room),
      pricing,
      canRequest: room.status === RoomStatus.AVAILABLE,
    };
  }

  async findAdminList(query: QueryRoomDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const [rooms, total] = await this.roomRepo.searchAdmin(query);
    return buildPaginatedResult(
      rooms.map((r) => ({
        ...this.toSummary(r),
        isVisible: r.isVisible,
        createdAt: r.createdAt,
      })),
      page,
      limit,
      total,
    );
  }

  findEntityById(id: number): Promise<RoomEntity | null> {
    return this.roomRepo.findById(id);
  }

  async findAdminDetail(id: number) {
    const room = await this.roomRepo.findById(id);
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }
    return {
      ...this.toDetail(room),
      isVisible: room.isVisible,
    };
  }

  async create(dto: CreateRoomDto) {
    const normalizedCode = dto.code.trim().toUpperCase();
    const existing = await this.roomRepo.findByCode(normalizedCode);
    if (existing) {
      throw new AppException(
        ERROR_CODES.ROOM_002,
        HttpStatus.CONFLICT,
        'Mã phòng đã tồn tại',
      );
    }

    const amenities = dto.amenityIds?.length
      ? await this.amenityRepo.findByIds(dto.amenityIds)
      : [];

    const slug =
      `${toVietnameseSlug(normalizedCode)}-${toVietnameseSlug(dto.name)}`.slice(
        0,
        120,
      );

    const room = this.roomRepo.create({
      code: normalizedCode,
      name: dto.name.trim(),
      slug,
      floor: dto.floor,
      area: dto.area,
      price: dto.price,
      deposit: dto.deposit ?? 0,
      maxOccupants: dto.maxOccupants ?? 2,
      description: dto.description ?? null,
      status: RoomStatus.AVAILABLE,
      isVisible: dto.isVisible ?? true,
      isActive: true,
      amenities,
    });

    const saved = await this.roomRepo.save(room);
    return this.toDetail(saved);
  }

  async update(id: number, dto: UpdateRoomDto) {
    const room = await this.roomRepo.findById(id);
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }

    if (dto.code && dto.code.trim().toUpperCase() !== room.code) {
      const normalizedCode = dto.code.trim().toUpperCase();
      const existing = await this.roomRepo.findByCode(normalizedCode);
      if (existing && Number(existing.id) !== Number(id)) {
        throw new AppException(
          ERROR_CODES.ROOM_002,
          HttpStatus.CONFLICT,
          'Mã phòng đã tồn tại',
        );
      }
      room.code = normalizedCode;
    }

    if (dto.name !== undefined) room.name = dto.name.trim();
    if (dto.code !== undefined || dto.name !== undefined) {
      room.slug =
        `${toVietnameseSlug(room.code)}-${toVietnameseSlug(room.name)}`.slice(
          0,
          120,
        );
    }
    if (dto.floor !== undefined) room.floor = dto.floor;
    if (dto.area !== undefined) room.area = dto.area;
    if (dto.price !== undefined) room.price = dto.price;
    if (dto.deposit !== undefined) room.deposit = dto.deposit;
    if (dto.maxOccupants !== undefined) room.maxOccupants = dto.maxOccupants;
    if (dto.description !== undefined) room.description = dto.description;
    if (dto.amenityIds !== undefined) {
      room.amenities = await this.amenityRepo.findByIds(dto.amenityIds);
    }

    const saved = await this.roomRepo.save(room);
    return this.toDetail(saved);
  }

  async updateStatus(id: number, nextStatus: RoomStatus, reason?: string) {
    return this.dataSource.transaction(async (manager) => {
      const room = await manager.findOne(RoomEntity, {
        where: { id, isActive: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!room) {
        throw new AppException(
          ERROR_CODES.ROOM_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy phòng',
        );
      }

      if (nextStatus === room.status) {
        return { id: Number(room.id), status: room.status };
      }

      const allowed = ADMIN_ALLOWED_TRANSITIONS[room.status] ?? [];
      if (!allowed.includes(nextStatus)) {
        throw new AppException(
          ERROR_CODES.ROOM_004,
          HttpStatus.BAD_REQUEST,
          `Không thể chuyển trạng thái phòng từ "${room.status}" sang "${nextStatus}"`,
        );
      }

      if (room.reservedRequestId)
        throw new AppException(
          ERROR_CODES.ROOM_004,
          HttpStatus.CONFLICT,
          'Hãy xử lý yêu cầu đang giữ chỗ trước khi đổi trạng thái',
        );
      if (nextStatus === RoomStatus.RESERVED && !reason?.trim())
        throw new AppException(
          ERROR_CODES.SYS_002,
          HttpStatus.BAD_REQUEST,
          'Cần ghi lý do giữ chỗ thủ công',
        );
      room.reservationNote =
        nextStatus === RoomStatus.RESERVED ? reason!.trim() : null;
      room.status = nextStatus;
      await manager.save(RoomEntity, room);
      return { id: Number(room.id), status: room.status };
    });
  }

  async updateVisibility(id: number, isVisible: boolean) {
    const room = await this.roomRepo.findById(id);
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }
    room.isVisible = isVisible;
    await this.roomRepo.save(room);
    return { id: Number(room.id), isVisible: room.isVisible };
  }

  async softDelete(id: number) {
    return this.dataSource.transaction(async (manager) => {
      const room = await manager.findOne(RoomEntity, {
        where: { id, isActive: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!room) {
        throw new AppException(
          ERROR_CODES.ROOM_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy phòng',
        );
      }

      if (room.reservedRequestId)
        throw new AppException(
          ERROR_CODES.ROOM_005,
          HttpStatus.CONFLICT,
          'Phòng đang được giữ chỗ theo yêu cầu; xử lý yêu cầu trước',
        );
      const hasLinks = await this.roomRepo.hasContractsOrInvoices(id);
      if (hasLinks) {
        throw new AppException(
          ERROR_CODES.ROOM_005,
          HttpStatus.BAD_REQUEST,
          'Không thể xóa phòng đã phát sinh hợp đồng hoặc hóa đơn (chỉ có thể ẩn phòng)',
        );
      }

      room.isActive = false;
      room.isVisible = false;
      await manager.save(RoomEntity, room);
      return { id: Number(room.id), isActive: false };
    });
  }

  async replaceAmenities(id: number, amenityIds: number[]) {
    const room = await this.roomRepo.findById(id);
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }
    room.amenities = await this.amenityRepo.findByIds(amenityIds);
    const saved = await this.roomRepo.save(room);
    return this.toDetail(saved);
  }

  async uploadImages(id: number, files: Express.Multer.File[]) {
    const room = await this.roomRepo.findById(id);
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }

    const existing = await this.roomRepo.findImagesByRoom(id);
    let nextOrder = existing.length;
    const newImages: RoomImageEntity[] = [];

    for (const file of files) {
      const imageUrl = await this.storageService.savePublicImage(
        file,
        `rooms/${room.code.toLowerCase()}`,
        1600,
      );
      newImages.push(
        this.roomRepo.createImage({
          roomId: room.id,
          imageUrl,
          sortOrder: nextOrder++,
        }),
      );
    }

    const savedImages = await this.roomRepo.saveImages(newImages);
    if (!room.thumbnailUrl && savedImages.length > 0) {
      room.thumbnailUrl = savedImages[0].imageUrl;
      await this.roomRepo.save(room);
    }

    return savedImages.map((img) => ({
      id: Number(img.id),
      imageUrl: img.imageUrl,
      sortOrder: img.sortOrder,
    }));
  }

  async reorderImages(roomId: number, imageIds: number[]) {
    const images = await this.roomRepo.findImagesByRoom(roomId);
    const byId = new Map(images.map((img) => [Number(img.id), img]));

    const updated: RoomImageEntity[] = [];
    imageIds.forEach((imgId, idx) => {
      const found = byId.get(imgId);
      if (found) {
        found.sortOrder = idx;
        updated.push(found);
      }
    });

    await this.roomRepo.saveImages(updated);
    return { message: 'Đã cập nhật thứ tự ảnh' };
  }

  async setThumbnail(roomId: number, imageId: number) {
    const room = await this.roomRepo.findById(roomId);
    if (!room) {
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    }

    const image = await this.roomRepo.findImageById(imageId);
    if (!image || Number(image.roomId) !== Number(roomId)) {
      throw new AppException(
        ERROR_CODES.ROOM_006,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy ảnh phòng',
      );
    }

    room.thumbnailUrl = image.imageUrl;
    await this.roomRepo.save(room);
    return { id: Number(room.id), thumbnailUrl: room.thumbnailUrl };
  }

  async deleteImage(imageId: number) {
    const image = await this.roomRepo.findImageById(imageId);
    if (!image) {
      throw new AppException(
        ERROR_CODES.ROOM_006,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy ảnh phòng',
      );
    }

    const roomId = Number(image.roomId);
    await this.roomRepo.deleteImage(imageId);

    const room = await this.roomRepo.findById(roomId);
    if (room && room.thumbnailUrl === image.imageUrl) {
      const remaining = await this.roomRepo.findImagesByRoom(roomId);
      room.thumbnailUrl = remaining[0]?.imageUrl ?? null;
      await this.roomRepo.save(room);
    }

    return { deleted: true };
  }

  private toSummary(room: RoomEntity) {
    return {
      id: Number(room.id),
      code: room.code,
      name: room.name,
      slug: room.slug,
      floor: room.floor,
      area: Number(room.area),
      price: Number(room.price),
      deposit: Number(room.deposit),
      maxOccupants: room.maxOccupants,
      status: room.status,
      thumbnailUrl: room.thumbnailUrl,
      amenities: (room.amenities ?? []).map((a) => ({
        id: Number(a.id),
        name: a.name,
        icon: a.icon,
      })),
    };
  }

  private toDetail(room: RoomEntity) {
    const sortedImages = [...(room.images ?? [])].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
    return {
      ...this.toSummary(room),
      description: room.description,
      images: sortedImages.map((img) => ({
        id: Number(img.id),
        imageUrl: img.imageUrl,
        sortOrder: img.sortOrder,
      })),
    };
  }
}
