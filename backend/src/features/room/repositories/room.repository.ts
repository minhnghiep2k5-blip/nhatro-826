import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoomStatus } from '../../../shared/enums';
import { QueryRoomDto } from '../dto/room.dto';
import { RoomImageEntity } from '../entities/room-image.entity';
import { RoomEntity } from '../entities/room.entity';

export interface PublicPricingSnapshot {
  electric: { pricingMethod: string; unitPrice: number } | null;
  water: { pricingMethod: string; unitPrice: number } | null;
  services: Array<{
    id: number;
    name: string;
    unitType: string;
    unitPrice: number;
  }>;
}

@Injectable()
export class RoomRepository {
  constructor(
    @InjectRepository(RoomEntity)
    private readonly roomRepo: Repository<RoomEntity>,
    @InjectRepository(RoomImageEntity)
    private readonly imageRepo: Repository<RoomImageEntity>,
  ) {}

  findById(id: number): Promise<RoomEntity | null> {
    return this.roomRepo.findOne({
      where: { id, isActive: true },
      relations: ['images', 'amenities'],
    });
  }

  findByCode(code: string): Promise<RoomEntity | null> {
    return this.roomRepo.findOne({ where: { code } });
  }

  findBySlugPublic(slug: string): Promise<RoomEntity | null> {
    return this.roomRepo.findOne({
      where: { slug, isActive: true, isVisible: true },
      relations: ['images', 'amenities'],
    });
  }

  create(data: Partial<RoomEntity>): RoomEntity {
    return this.roomRepo.create(data);
  }

  async save(room: RoomEntity): Promise<RoomEntity> {
    if (!room.id) return this.roomRepo.save(room);
    // General edits must not write a stale lifecycle/reservation snapshot.
    await this.roomRepo.save({
      ...room,
      status: undefined,
      reservedRequestId: undefined,
      reservationNote: undefined,
      isActive: undefined,
    });
    return this.roomRepo.findOneOrFail({
      where: { id: room.id },
      relations: ['images', 'amenities'],
    });
  }

  async searchPublic(query: QueryRoomDto): Promise<[RoomEntity[], number]> {
    return this.buildSearchQuery(query, true);
  }

  async searchAdmin(query: QueryRoomDto): Promise<[RoomEntity[], number]> {
    return this.buildSearchQuery(query, false);
  }

  private async buildSearchQuery(
    query: QueryRoomDto,
    publicOnly: boolean,
  ): Promise<[RoomEntity[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const qb = this.roomRepo
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.amenities', 'amenity')
      .where('room.isActive = :active', { active: true });

    if (publicOnly) {
      qb.andWhere('room.isVisible = :visible', { visible: true });
      const statusFilter = query.status ?? RoomStatus.AVAILABLE;
      if (statusFilter !== 'all') {
        qb.andWhere('room.status = :status', { status: statusFilter });
      }
    } else if (query.status && query.status !== 'all') {
      qb.andWhere('room.status = :status', { status: query.status });
    }

    if (query.keyword?.trim()) {
      const kw = `%${query.keyword.trim()}%`;
      qb.andWhere(
        '(room.code LIKE :kw OR room.name LIKE :kw OR room.description LIKE :kw)',
        { kw },
      );
    }

    if (query.min_price !== undefined) {
      qb.andWhere('room.price >= :minPrice', { minPrice: query.min_price });
    }
    if (query.max_price !== undefined) {
      qb.andWhere('room.price <= :maxPrice', { maxPrice: query.max_price });
    }
    if (query.min_area !== undefined) {
      qb.andWhere('room.area >= :minArea', { minArea: query.min_area });
    }
    if (query.max_area !== undefined) {
      qb.andWhere('room.area <= :maxArea', { maxArea: query.max_area });
    }
    if (query.floor !== undefined) {
      qb.andWhere('room.floor = :floor', { floor: query.floor });
    }
    if (query.occupants !== undefined) {
      qb.andWhere('room.maxOccupants >= :occupants', {
        occupants: query.occupants,
      });
    }

    if (query.amenity_ids && query.amenity_ids.length > 0) {
      qb.andWhere(
        `room.id IN (
          SELECT ra.room_id FROM room_amenities ra
          WHERE ra.amenity_id IN (:...amenityIds)
          GROUP BY ra.room_id
          HAVING COUNT(DISTINCT ra.amenity_id) = :amenityCount
        )`,
        {
          amenityIds: query.amenity_ids,
          amenityCount: query.amenity_ids.length,
        },
      );
    }

    const sortColumnMap: Record<string, string> = {
      price: 'room.price',
      area: 'room.area',
      created_at: 'room.createdAt',
    };
    const sortCol =
      sortColumnMap[query.sort ?? 'created_at'] ?? 'room.createdAt';
    const order = (query.order ?? 'desc').toUpperCase() as 'ASC' | 'DESC';

    qb.orderBy(sortCol, order)
      .skip((page - 1) * limit)
      .take(limit);
    return qb.getManyAndCount();
  }

  async hasContractsOrInvoices(roomId: number): Promise<boolean> {
    const rows: unknown = await this.roomRepo.manager.query(
      `
      SELECT (
        EXISTS(SELECT 1 FROM contracts WHERE room_id = ?) OR
        EXISTS(SELECT 1 FROM invoices WHERE room_id = ?)
      ) AS hasLinks
      `,
      [roomId, roomId],
    );
    const first = (rows as Array<{ hasLinks: number }>)[0];
    return Boolean(Number(first?.hasLinks ?? 0));
  }

  async getCurrentPublicPricing(): Promise<PublicPricingSnapshot> {
    const utilityRows: unknown = await this.roomRepo.manager.query(`
      SELECT up.type, up.pricing_method AS pricingMethod, up.unit_price AS unitPrice
      FROM utility_prices up
      INNER JOIN (
        SELECT type, MAX(effective_from) AS max_eff
        FROM utility_prices
        WHERE effective_from <= CURDATE()
          AND (type <> 'water' OR pricing_method = 'per_room')
        GROUP BY type
      ) latest ON latest.type = up.type AND latest.max_eff = up.effective_from
    `);

    const serviceRows: unknown = await this.roomRepo.manager.query(`
      SELECT id, name, unit_type AS unitType, unit_price AS unitPrice
      FROM services
      WHERE is_active = TRUE
      ORDER BY id ASC
    `);

    const utilities = utilityRows as Array<{
      type: string;
      pricingMethod: string;
      unitPrice: string | number;
    }>;
    const electricRow = utilities.find((u) => u.type === 'electric');
    const waterRow = utilities.find((u) => u.type === 'water');

    return {
      electric: electricRow
        ? {
            pricingMethod: electricRow.pricingMethod,
            unitPrice: Number(electricRow.unitPrice),
          }
        : null,
      water: waterRow
        ? {
            pricingMethod: waterRow.pricingMethod,
            unitPrice: Number(waterRow.unitPrice),
          }
        : null,
      services: (
        serviceRows as Array<{
          id: string | number;
          name: string;
          unitType: string;
          unitPrice: string | number;
        }>
      ).map((s) => ({
        id: Number(s.id),
        name: s.name,
        unitType: s.unitType,
        unitPrice: Number(s.unitPrice),
      })),
    };
  }

  // Room images
  createImage(data: Partial<RoomImageEntity>): RoomImageEntity {
    return this.imageRepo.create(data);
  }

  saveImages(images: RoomImageEntity[]): Promise<RoomImageEntity[]> {
    return this.imageRepo.save(images);
  }

  findImageById(id: number): Promise<RoomImageEntity | null> {
    return this.imageRepo.findOne({ where: { id } });
  }

  findImagesByRoom(roomId: number): Promise<RoomImageEntity[]> {
    return this.imageRepo.find({
      where: { roomId },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
  }

  async deleteImage(id: number): Promise<void> {
    await this.imageRepo.delete({ id });
  }
}
