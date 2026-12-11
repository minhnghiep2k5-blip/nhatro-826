import { DataSource, EntityManager } from 'typeorm';
import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { RoomStatus } from '../../../shared/enums';
import { StorageService } from '../../../core/storage/storage.service';
import { RoomEntity } from '../entities/room.entity';
import { AmenityRepository } from '../repositories/amenity.repository';
import { RoomRepository } from '../repositories/room.repository';
import { RoomService } from '../services/room.service';

describe('RoomService', () => {
  let service: RoomService;
  let roomRepo: jest.Mocked<RoomRepository>;
  let amenityRepo: jest.Mocked<AmenityRepository>;
  let storageService: jest.Mocked<StorageService>;

  beforeEach(() => {
    roomRepo = {
      findById: jest.fn(),
      findByCode: jest.fn(),
      findBySlugPublic: jest.fn(),
      create: jest.fn((d: Partial<RoomEntity>) => d as RoomEntity),
      save: jest.fn((r: RoomEntity) =>
        Promise.resolve({ ...r, id: r.id ?? 1 } as RoomEntity),
      ),
      searchPublic: jest.fn(),
      searchAdmin: jest.fn(),
      hasContractsOrInvoices: jest.fn(),
      getCurrentPublicPricing: jest.fn(),
      createImage: jest.fn(),
      saveImages: jest.fn(),
      findImageById: jest.fn(),
      findImagesByRoom: jest.fn(),
      deleteImage: jest.fn(),
    } as unknown as jest.Mocked<RoomRepository>;

    amenityRepo = {
      findByIds: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<AmenityRepository>;

    storageService = {
      savePublicImage: jest.fn(),
    } as unknown as jest.Mocked<StorageService>;

    const manager = {
      findOne: (_entity: unknown, options: { where: { id: number } }) =>
        roomRepo.findById(options.where.id),
      save: (_entity: unknown, value: RoomEntity) => roomRepo.save(value),
    } as unknown as EntityManager;
    const ds = {
      transaction: (work: (manager: EntityManager) => unknown) => work(manager),
    } as unknown as DataSource;
    service = new RoomService(roomRepo, amenityRepo, storageService, ds);
  });

  describe('updateStatus', () => {
    it('should block direct transition to occupied (ROOM_004)', async () => {
      roomRepo.findById.mockResolvedValue({
        id: 1,
        status: RoomStatus.AVAILABLE,
      } as RoomEntity);

      await expect(
        service.updateStatus(1, RoomStatus.OCCUPIED),
      ).rejects.toMatchObject({
        code: ERROR_CODES.ROOM_004,
        status: HttpStatus.BAD_REQUEST,
      });
    });

    it('should allow transition from available to maintenance', async () => {
      roomRepo.findById.mockResolvedValue({
        id: 1,
        status: RoomStatus.AVAILABLE,
      } as RoomEntity);

      const res = await service.updateStatus(1, RoomStatus.MAINTENANCE);
      expect(res.status).toBe(RoomStatus.MAINTENANCE);
    });
  });

  describe('softDelete', () => {
    it('should throw ROOM_005 when room has contracts or invoices (BR-03)', async () => {
      roomRepo.findById.mockResolvedValue({
        id: 1,
        isActive: true,
      } as RoomEntity);
      roomRepo.hasContractsOrInvoices.mockResolvedValue(true);

      await expect(service.softDelete(1)).rejects.toMatchObject({
        code: ERROR_CODES.ROOM_005,
        status: HttpStatus.BAD_REQUEST,
      });
    });
  });
});
