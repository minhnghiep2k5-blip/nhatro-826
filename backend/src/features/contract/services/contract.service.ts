import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DataSource } from 'typeorm';
import { PdfService } from '../../../core/pdf/pdf.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import {
  ContractStatus,
  RentalRequestStatus,
  RoomStatus,
} from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import { RentalRequestEntity } from '../../rental-request/entities/rental-request.entity';
import { RoomEntity } from '../../room/entities/room.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import {
  ActivateContractDto,
  CreateContractDto,
  QueryContractsDto,
  RenewContractDto,
  TerminateContractDto,
  UpdateContractDto,
} from '../dto/contract.dto';
import { ContractServiceEntity } from '../entities/contract-service.entity';
import { ContractTenantEntity } from '../entities/contract-tenant.entity';
import { ContractEntity } from '../entities/contract.entity';
import { ContractRepository } from '../repositories/contract.repository';

@Injectable()
export class ContractService {
  constructor(
    private readonly contractRepo: ContractRepository,
    private readonly dataSource: DataSource,
    private readonly pdfService: PdfService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  findActiveContracts(): Promise<ContractEntity[]> {
    return this.contractRepo.findActiveContracts();
  }

  findEntityById(id: number): Promise<ContractEntity | null> {
    return this.contractRepo.findById(id);
  }

  async findAllAdmin(query: QueryContractsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [items, total] = await this.contractRepo.findAllAdmin(query);
    return buildPaginatedResult(
      items.map((c) => this.toResponse(c)),
      page,
      limit,
      total,
    );
  }

  async findOneAdmin(id: number) {
    const contract = await this.contractRepo.findById(id);
    if (!contract) {
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    }
    return this.toResponse(contract);
  }

  findBillableContracts(period: string) {
    return this.contractRepo.findBillableContracts(period);
  }

  async findMyContracts(tenantId: number) {
    const list = await this.contractRepo.findForTenant(tenantId);
    return list.map((c) => this.toResponse(c));
  }

  async findMyContractDetail(tenantId: number, contractId: number) {
    const contract = await this.contractRepo.findById(contractId);
    const isMember = contract?.contractTenants?.some(
      (ct) => Number(ct.tenantId) === Number(tenantId),
    );
    if (!contract || !isMember) {
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    }
    return this.toResponse(contract);
  }

  async create(adminId: number, dto: CreateContractDto) {
    if (new Date(dto.endDate) <= new Date(dto.startDate)) {
      throw new AppException(
        ERROR_CODES.CON_003,
        HttpStatus.BAD_REQUEST,
        'Ngày kết thúc phải sau ngày bắt đầu',
      );
    }

    const repCount = dto.tenants.filter((t) => t.isRepresentative).length;
    if (repCount !== 1) {
      throw new AppException(
        ERROR_CODES.CON_004,
        HttpStatus.BAD_REQUEST,
        'Hợp đồng phải có đúng 1 người đại diện',
      );
    }

    const { savedContract, notifyUserIds, roomCode } =
      await this.dataSource.transaction(async (manager) => {
        const room = await manager.findOne(RoomEntity, {
          where: { id: dto.roomId, isActive: true },
          lock: { mode: 'pessimistic_write' },
        });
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
            ERROR_CODES.CON_002,
            HttpStatus.CONFLICT,
            'Phòng hiện không trống hoặc đã có hợp đồng hiệu lực',
          );
        }

        await this.contractRepo.assertOpenTimeline(
          manager,
          Number(room.id),
          dto.startDate,
        );
        const existingActive = await manager.findOne(ContractEntity, {
          where: { roomId: room.id, status: ContractStatus.ACTIVE },
        });
        if (existingActive) {
          throw new AppException(
            ERROR_CODES.CON_002,
            HttpStatus.CONFLICT,
            'Phòng hiện đã có hợp đồng hiệu lực (BR-02)',
          );
        }

        if (dto.occupants > room.maxOccupants) {
          throw new AppException(
            ERROR_CODES.CON_006,
            HttpStatus.BAD_REQUEST,
            `Số người ở vượt quá sức chứa tối đa của phòng (${room.maxOccupants} người)`,
          );
        }

        if (
          room.status === RoomStatus.RESERVED &&
          Number(room.reservedRequestId) !== Number(dto.rentalRequestId || -1)
        ) {
          throw new AppException(
            ERROR_CODES.CON_007,
            HttpStatus.CONFLICT,
            'Phòng đang giữ chỗ: chọn đúng yêu cầu hoặc giải phóng giữ chỗ thủ công trước',
          );
        }
        if (dto.rentalRequestId) {
          const req = await manager.findOne(RentalRequestEntity, {
            where: { id: dto.rentalRequestId },
            lock: { mode: 'pessimistic_write' },
          });
          if (
            !req ||
            req.status !== RentalRequestStatus.APPROVED ||
            Number(req.roomId) !== Number(room.id)
          ) {
            throw new AppException(
              ERROR_CODES.CON_007,
              HttpStatus.BAD_REQUEST,
              'Yêu cầu thuê phải ở trạng thái đã duyệt',
            );
          }
          const representative = dto.tenants.find((t) => t.isRepresentative);
          const profile = await manager.findOne(TenantEntity, {
            where: { id: representative!.tenantId, isActive: true },
          });
          if (!profile || Number(profile.userId) !== Number(req.userId))
            throw new AppException(
              ERROR_CODES.CON_007,
              HttpStatus.BAD_REQUEST,
              'Người đại diện phải liên kết với tài khoản đã gửi yêu cầu',
            );
          req.status = RentalRequestStatus.CONVERTED;
          await manager.save(RentalRequestEntity, req);

          // Auto-reject other open requests for the same room
          await manager
            .createQueryBuilder()
            .update(RentalRequestEntity)
            .set({
              status: RentalRequestStatus.REJECTED,
              rejectReason: 'Phòng đã có người thuê',
            })
            .where('room_id = :roomId', { roomId: room.id })
            .andWhere('id <> :reqId', { reqId: req.id })
            .andWhere('status IN (:...openStatuses)', {
              openStatuses: [
                RentalRequestStatus.PENDING,
                RentalRequestStatus.SCHEDULED,
                RentalRequestStatus.APPROVED,
              ],
            })
            .execute();
        }

        const code = `HD-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
        const contract = manager.create(ContractEntity, {
          code,
          roomId: room.id,
          rentalRequestId: dto.rentalRequestId ?? null,
          startDate: dto.startDate,
          endDate: dto.endDate,
          monthlyRent: dto.monthlyRent,
          deposit: dto.deposit ?? 0,
          billingDay: dto.billingDay ?? 5,
          paymentDueDays: dto.paymentDueDays ?? 5,
          electricStartReading: dto.electricStartReading ?? 0,
          waterStartReading: dto.waterStartReading ?? 0,
          occupants: dto.occupants,
          terms: dto.terms ?? null,
          status: ContractStatus.ACTIVE,
          createdBy: adminId,
        });
        const inserted = await manager.save(ContractEntity, contract);

        const tenantIds = dto.tenants.map((t) => t.tenantId);
        const tenantEntities = await manager
          .createQueryBuilder(TenantEntity, 't')
          .where('t.id IN (:...ids)', { ids: tenantIds })
          .andWhere('t.isActive = TRUE')
          .getMany();

        if (tenantEntities.length !== tenantIds.length) {
          throw new AppException(
            ERROR_CODES.TEN_001,
            HttpStatus.NOT_FOUND,
            'Một hoặc nhiều hồ sơ khách thuê không tồn tại',
          );
        }

        const ctRows = dto.tenants.map((t) =>
          manager.create(ContractTenantEntity, {
            contractId: inserted.id,
            tenantId: t.tenantId,
            isRepresentative: t.isRepresentative,
            joinedAt: dto.startDate,
          }),
        );
        await manager.save(ContractTenantEntity, ctRows);

        if (dto.services?.length) {
          const csRows = dto.services.map((s) =>
            manager.create(ContractServiceEntity, {
              contractId: inserted.id,
              serviceId: s.serviceId,
              quantity: s.quantity ?? 1,
              unitPrice: s.unitPrice ?? null,
            }),
          );
          await manager.save(ContractServiceEntity, csRows);
        }

        room.status = RoomStatus.OCCUPIED;
        room.reservedRequestId = null;
        room.reservationNote = null;
        await manager.save(RoomEntity, room);

        const userIds = tenantEntities
          .map((t) => (t.userId ? Number(t.userId) : null))
          .filter((u): u is number => u !== null);

        return {
          savedContract: inserted,
          notifyUserIds: userIds,
          roomCode: room.code,
        };
      });

    if (notifyUserIds.length > 0) {
      this.eventEmitter.emit('notification.create', {
        userIds: notifyUserIds,
        type: 'contract_created',
        title: `Hợp đồng thuê phòng ${roomCode} đã được lập`,
        content: `Mã hợp đồng ${savedContract.code} đã có hiệu lực.`,
        link: '/my/contracts',
      });
    }

    return this.findOneAdmin(Number(savedContract.id));
  }

  async update(id: number, dto: UpdateContractDto) {
    const original = await this.contractRepo.findById(id);
    if (!original)
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    await this.dataSource.transaction(async (manager) => {
      const room = await manager.findOne(RoomEntity, {
        where: { id: original.roomId },
        lock: { mode: 'pessimistic_write' },
      });
      const contract = await manager.findOne(ContractEntity, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!contract) {
        throw new AppException(
          ERROR_CODES.CON_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy hợp đồng',
        );
      }
      if (contract.status !== ContractStatus.ACTIVE) {
        throw new AppException(
          ERROR_CODES.CON_005,
          HttpStatus.BAD_REQUEST,
          'Chỉ có thể cập nhật hợp đồng đang hiệu lực',
        );
      }
      if (dto.billingDay !== undefined) contract.billingDay = dto.billingDay;
      if (dto.paymentDueDays !== undefined)
        contract.paymentDueDays = dto.paymentDueDays;
      if (dto.occupants !== undefined) {
        if (room && dto.occupants > room.maxOccupants) {
          throw new AppException(
            ERROR_CODES.CON_006,
            HttpStatus.BAD_REQUEST,
            'Số người ở vượt quá sức chứa phòng',
          );
        }
        contract.occupants = dto.occupants;
      }
      if (dto.terms !== undefined) contract.terms = dto.terms;

      await manager.save(ContractEntity, contract);
    });
    return this.findOneAdmin(id);
  }

  async renew(id: number, adminId: number, dto: RenewContractDto) {
    const original = await this.contractRepo.findById(id);
    if (!original)
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    const newId = await this.dataSource.transaction(async (manager) => {
      await manager.findOne(RoomEntity, {
        where: { id: original.roomId },
        lock: { mode: 'pessimistic_write' },
      });
      const old = await manager.findOne(ContractEntity, {
        where: { id },
        relations: ['contractTenants', 'contractServices'],
        lock: { mode: 'pessimistic_write' },
      });
      if (!old) {
        throw new AppException(
          ERROR_CODES.CON_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy hợp đồng',
        );
      }
      if (old.status !== ContractStatus.ACTIVE) {
        throw new AppException(
          ERROR_CODES.CON_005,
          HttpStatus.BAD_REQUEST,
          'Chỉ gia hạn được hợp đồng đang hiệu lực',
        );
      }
      if (new Date(dto.newEndDate) <= new Date(old.endDate)) {
        throw new AppException(
          ERROR_CODES.CON_003,
          HttpStatus.BAD_REQUEST,
          'Ngày kết thúc mới phải sau ngày kết thúc hiện tại',
        );
      }

      const successor = await manager.findOne(ContractEntity, {
        where: { parentContractId: old.id },
      });
      if (successor)
        throw new AppException(
          ERROR_CODES.CON_005,
          HttpStatus.CONFLICT,
          'Hợp đồng đã có bản gia hạn',
        );
      const nextStart = new Date(
        Date.parse(old.endDate + 'T00:00:00Z') + 86400000,
      )
        .toISOString()
        .slice(0, 10);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(dto.newEndDate) ||
        dto.newEndDate <= nextStart
      )
        throw new AppException(
          ERROR_CODES.CON_003,
          HttpStatus.BAD_REQUEST,
          'Ngày kết thúc phải sau ngày bắt đầu hợp đồng kế tiếp',
        );
      await this.contractRepo.assertOpenTimeline(
        manager,
        Number(old.roomId),
        nextStart,
      );
      const overlaps = await this.contractRepo.findRenewalOverlap(
        manager,
        old.roomId,
        id,
        nextStart,
        dto.newEndDate,
      );
      if (overlaps)
        throw new AppException(
          ERROR_CODES.CON_002,
          HttpStatus.CONFLICT,
          'Thời hạn gia hạn chồng hợp đồng đã có',
        );
      const renewed = manager.create(ContractEntity, {
        code: `HD-${randomUUID().slice(0, 20)}`,
        roomId: old.roomId,
        startDate: nextStart,
        endDate: dto.newEndDate,
        monthlyRent: dto.monthlyRent ?? Number(old.monthlyRent),
        deposit: Number(old.deposit),
        billingDay: old.billingDay,
        paymentDueDays: old.paymentDueDays,
        electricStartReading: null,
        waterStartReading: old.waterStartReading,
        occupants: old.occupants,
        terms: dto.terms ?? old.terms,
        status: ContractStatus.PLANNED,
        parentContractId: old.id,
        createdBy: adminId,
      });
      const saved = await manager.save(ContractEntity, renewed);

      const newTenants = (old.contractTenants ?? [])
        .filter((ct) => !ct.leftAt)
        .map((ct) =>
          manager.create(ContractTenantEntity, {
            contractId: saved.id,
            tenantId: ct.tenantId,
            isRepresentative: ct.isRepresentative,
            joinedAt: nextStart,
          }),
        );
      if (newTenants.length) {
        await manager.save(ContractTenantEntity, newTenants);
      }

      const newServices = (old.contractServices ?? []).map((cs) =>
        manager.create(ContractServiceEntity, {
          contractId: saved.id,
          serviceId: cs.serviceId,
          quantity: cs.quantity,
          unitPrice: cs.unitPrice,
        }),
      );
      if (newServices.length) {
        await manager.save(ContractServiceEntity, newServices);
      }

      return Number(saved.id);
    });

    return this.findOneAdmin(newId);
  }

  async activate(id: number, adminId: number, dto: ActivateContractDto) {
    const original = await this.contractRepo.findById(id);
    if (!original)
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    await this.dataSource.transaction(async (manager) => {
      const room = await manager.findOne(RoomEntity, {
        where: { id: original.roomId },
        lock: { mode: 'pessimistic_write' },
      });
      const contracts = await manager.find(ContractEntity, {
        where: { roomId: original.roomId },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const next = contracts.find((c) => Number(c.id) === id);
      const old = contracts.find(
        (c) => Number(c.id) === Number(next?.parentContractId),
      );
      const today = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Ho_Chi_Minh',
      }).format(new Date());
      if (
        !room ||
        room.status !== RoomStatus.OCCUPIED ||
        !next ||
        next.status !== ContractStatus.PLANNED ||
        !old ||
        old.status !== ContractStatus.ACTIVE
      )
        throw new AppException(
          ERROR_CODES.CON_005,
          HttpStatus.CONFLICT,
          'Không thể kích hoạt: kiểm tra phòng và hợp đồng trước đó',
        );
      if (next.startDate > today || next.endDate < today)
        throw new AppException(
          ERROR_CODES.CON_003,
          HttpStatus.CONFLICT,
          'Chưa đến ngày hiệu lực hoặc thời hạn gia hạn đã hết',
        );
      if (
        old.endDate >= next.startDate ||
        contracts.some(
          (c) =>
            c.id !== old.id &&
            c.id !== next.id &&
            c.status === ContractStatus.ACTIVE,
        )
      )
        throw new AppException(
          ERROR_CODES.CON_002,
          HttpStatus.CONFLICT,
          'Khoảng thời gian hợp đồng không hợp lệ',
        );
      await this.contractRepo.assertOpenTimeline(
        manager,
        Number(next.roomId),
        next.startDate,
      );
      await this.contractRepo.recordHandover(
        manager,
        old,
        next,
        dto.electricReading,
        adminId,
      );
      old.status = ContractStatus.ENDED;
      await manager.save(ContractEntity, old);
      next.status = ContractStatus.ACTIVE;
      next.electricStartReading = dto.electricReading;
      await manager.save(ContractEntity, next);
    });
    return this.findOneAdmin(id);
  }

  async terminate(id: number, dto: TerminateContractDto) {
    const original = await this.contractRepo.findById(id);
    if (!original)
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    await this.dataSource.transaction(async (manager) => {
      const room = await manager.findOne(RoomEntity, {
        where: { id: original.roomId },
        lock: { mode: 'pessimistic_write' },
      });
      const successor = await manager.findOne(ContractEntity, {
        where: { parentContractId: id, status: ContractStatus.PLANNED },
      });
      if (successor)
        throw new AppException(
          ERROR_CODES.CON_005,
          HttpStatus.CONFLICT,
          'Đang có hợp đồng gia hạn chờ hiệu lực; cần xử lý gia hạn trước khi thanh lý',
        );
      const contract = await manager.findOne(ContractEntity, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!contract) {
        throw new AppException(
          ERROR_CODES.CON_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy hợp đồng',
        );
      }
      if (contract.status !== ContractStatus.ACTIVE) {
        throw new AppException(
          ERROR_CODES.CON_005,
          HttpStatus.BAD_REQUEST,
          'Hợp đồng không ở trạng thái hiệu lực',
        );
      }

      await this.contractRepo.assertOpenTimeline(
        manager,
        Number(contract.roomId),
        dto.terminatedAt,
      );
      const unpaidRows: unknown = await manager.query(
        `SELECT COUNT(*) AS cnt FROM invoices WHERE contract_id = ? AND status IN ('unpaid', 'partially_paid', 'overdue')`,
        [contract.id],
      );
      const unpaidCount = Number(
        (unpaidRows as Array<{ cnt: number | string }>)[0]?.cnt ?? 0,
      );
      if (unpaidCount > 0) {
        throw new AppException(
          ERROR_CODES.CON_008,
          HttpStatus.BAD_REQUEST,
          'Vẫn còn hóa đơn chưa thanh toán đủ, không thể thanh lý hợp đồng',
        );
      }

      contract.status = ContractStatus.TERMINATED;
      contract.terminatedAt = dto.terminatedAt;
      contract.depositRefund = dto.depositRefund ?? 0;
      contract.terminationNote = dto.terminationNote ?? null;
      await manager.save(ContractEntity, contract);

      if (room) {
        room.status = RoomStatus.AVAILABLE;
        await manager.save(RoomEntity, room);
      }
    });

    return this.findOneAdmin(id);
  }

  async generatePdf(
    id: number,
    tenantId?: number,
  ): Promise<{
    buffer: Buffer;
    filename: string;
  }> {
    const contract = tenantId
      ? await this.findMyContractDetail(tenantId, id)
      : await this.findOneAdmin(id);

    const rep = contract.tenants.find((t) => t.isRepresentative);
    const lines = [
      'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc',
      '--------------------------------------------------------------------',
      `Mã hợp đồng: ${contract.code}`,
      `Nhà trọ 826 - Phường Phan Đình Phùng, TP. Thái Nguyên`,
      `Phòng thuê: ${contract.room?.code ?? ''} - ${contract.room?.name ?? ''}`,
      `Khách thuê đại diện: ${rep?.fullName ?? '---'} | Điện thoại ${rep?.phone ?? '---'} | CCCD: ${rep?.idCardNumber ?? '---'}`,
      `Số người ở: ${contract.occupants} người`,
      `Thời hạn từ ${contract.startDate} đến ${contract.endDate}`,
      `Giá thuê hàng tháng: ${contract.monthlyRent.toLocaleString('vi-VN')} đồng`,
      `Tiền đặt cọc: ${contract.deposit.toLocaleString('vi-VN')} đồng`,
      `Ngày chốt hóa đơn là ngày ${contract.billingDay} hàng tháng (hạn thanh toán ${contract.paymentDueDays} ngày)`,
      `Chỉ số điện ban đầu: ${contract.electricStartReading === null ? 'Chờ xác nhận bàn giao' : contract.electricStartReading + ' kWh'}`,
      `Trạng thái ${contract.status}`,
      '--------------------------------------------------------------------',
      `Điều khoản bổ sung: ${contract.terms || 'Theo nội quy chung Nhà trọ 826.'}`,
      '',
      'ĐẠI DIỆN BÊN CHO THUÊ                       ĐẠI DIỆN BÊN THUÊ',
    ];

    const buffer = await this.pdfService.buildSimplePdf(
      `HỢP ĐỒNG THUÊ PHÒNG TRỌ - ${contract.code}`,
      lines,
    );
    return { buffer, filename: `${contract.code}.pdf` };
  }

  private toResponse(c: ContractEntity) {
    return {
      id: Number(c.id),
      code: c.code,
      roomId: Number(c.roomId),
      room: c.room
        ? {
            id: Number(c.room.id),
            code: c.room.code,
            name: c.room.name,
            floor: c.room.floor,
          }
        : undefined,
      rentalRequestId: c.rentalRequestId ? Number(c.rentalRequestId) : null,
      startDate: c.startDate,
      endDate: c.endDate,
      monthlyRent: Number(c.monthlyRent),
      deposit: Number(c.deposit),
      billingDay: c.billingDay,
      paymentDueDays: c.paymentDueDays,
      electricStartReading: c.electricStartReading,
      waterStartReading: c.waterStartReading,
      occupants: c.occupants,
      terms: c.terms,
      status: c.status,
      terminatedAt: c.terminatedAt,
      depositRefund: c.depositRefund !== null ? Number(c.depositRefund) : null,
      terminationNote: c.terminationNote,
      parentContractId: c.parentContractId ? Number(c.parentContractId) : null,
      tenants: (c.contractTenants ?? []).map((ct) => ({
        tenantId: Number(ct.tenantId),
        isRepresentative: ct.isRepresentative,
        joinedAt: ct.joinedAt,
        leftAt: ct.leftAt,
        fullName: ct.tenant?.fullName ?? '',
        phone: ct.tenant?.phone ?? '',
        idCardNumber: ct.tenant?.idCardNumber ?? '',
      })),
      services: (c.contractServices ?? []).map((cs) => ({
        serviceId: Number(cs.serviceId),
        quantity: cs.quantity,
        unitPrice: cs.unitPrice !== null ? Number(cs.unitPrice) : null,
      })),
      createdAt: c.createdAt,
    };
  }
}
