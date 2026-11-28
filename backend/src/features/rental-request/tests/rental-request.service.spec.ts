import { HttpStatus } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { RentalRequestStatus, RoomStatus } from '../../../shared/enums';
import { UserService } from '../../auth/services/user.service';
import { RoomEntity } from '../../room/entities/room.entity';
import { RoomService } from '../../room/services/room.service';
import { RentalRequestEntity } from '../entities/rental-request.entity';
import { RentalRequestRepository } from '../repositories/rental-request.repository';
import { RentalRequestService } from '../services/rental-request.service';

describe('RentalRequestService', () => {
  let service: RentalRequestService;
  let requestRepo: jest.Mocked<RentalRequestRepository>;
  let roomService: jest.Mocked<RoomService>;
  let userService: jest.Mocked<UserService>;
  let emitMock: jest.Mock;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  const sampleRoom = {
    id: 3,
    code: 'P201',
    name: 'Phòng 201',
    slug: 'p201-phong-201',
    price: 2000000,
    deposit: 2000000,
    maxOccupants: 2,
    status: RoomStatus.AVAILABLE,
    isVisible: true,
    isActive: true,
  } as RoomEntity;

  beforeEach(() => {
    requestRepo = {
      create: jest.fn(
        (d: Partial<RentalRequestEntity>) => d as RentalRequestEntity,
      ),
      save: jest.fn((r: RentalRequestEntity) =>
        Promise.resolve({ ...r, id: r.id ?? 1 } as RentalRequestEntity),
      ),
      findById: jest.fn(),
      findOpenByUserAndRoom: jest.fn(),
      findByUser: jest.fn(),
      findAllAdmin: jest.fn(),
    } as unknown as jest.Mocked<RentalRequestRepository>;

    roomService = {
      findEntityById: jest.fn(),
      updateStatus: jest.fn(),
    } as unknown as jest.Mocked<RoomService>;

    userService = {
      findAdminUserIds: jest.fn().mockResolvedValue([1]),
    } as unknown as jest.Mocked<UserService>;

    emitMock = jest.fn();
    eventEmitter = {
      emit: emitMock,
    } as unknown as jest.Mocked<EventEmitter2>;

    service = new RentalRequestService(
      requestRepo,
      roomService,
      userService,
      eventEmitter,
    );
  });

  it('should throw REQ_002 when customer already has an open request for the same room (BR-04)', async () => {
    roomService.findEntityById.mockResolvedValue(sampleRoom);
    requestRepo.findOpenByUserAndRoom.mockResolvedValue({
      id: 10,
      status: RentalRequestStatus.PENDING,
    } as RentalRequestEntity);

    await expect(
      service.create(21, {
        roomId: 3,
        fullName: 'Nguyen Van A',
        phone: '0901234567',
        expectedMoveInDate: '2026-12-15',
        occupants: 2,
      }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.REQ_002,
      status: HttpStatus.CONFLICT,
    });
  });

  it('should throw REQ_004 when occupants exceed room capacity', async () => {
    roomService.findEntityById.mockResolvedValue(sampleRoom);

    await expect(
      service.create(21, {
        roomId: 3,
        fullName: 'Nguyen Van A',
        phone: '0901234567',
        expectedMoveInDate: '2026-12-15',
        occupants: 5,
      }),
    ).rejects.toMatchObject({
      code: ERROR_CODES.REQ_004,
      status: HttpStatus.BAD_REQUEST,
    });
  });

  it('should create rental request and notify admins', async () => {
    roomService.findEntityById.mockResolvedValue(sampleRoom);
    requestRepo.findOpenByUserAndRoom.mockResolvedValue(null);

    const res = await service.create(21, {
      roomId: 3,
      fullName: 'Nguyen Van A',
      phone: '0901234567',
      expectedMoveInDate: '2026-12-15',
      occupants: 2,
    });

    expect(res.status).toBe(RentalRequestStatus.PENDING);
    expect(emitMock).toHaveBeenCalledWith(
      'notification.create',
      expect.objectContaining({
        userIds: [1],
        type: 'rental_request_created',
      }),
    );
  });

  it('should return 404 REQ_001 when cancelling another user request', async () => {
    requestRepo.findById.mockResolvedValue({
      id: 99,
      userId: 50,
      status: RentalRequestStatus.PENDING,
    } as RentalRequestEntity);

    await expect(service.cancel(21, 99)).rejects.toMatchObject({
      code: ERROR_CODES.REQ_001,
      status: HttpStatus.NOT_FOUND,
    });
  });
});
