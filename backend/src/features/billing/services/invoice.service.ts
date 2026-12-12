import { RoomMonthRepository } from '../repositories/room-month.repository';
import { randomUUID } from 'node:crypto';
import { ContractEntity } from '../../contract/entities/contract.entity';
import { RoomEntity } from '../../room/entities/room.entity';
import { HttpStatus, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { PdfService } from '../../../core/pdf/pdf.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import {
  PaymentMethod,
  ContractStatus,
  InvoiceItemType,
  InvoiceStatus,
  InvoiceType,
  UtilityType,
} from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import { buildVietQrUrl } from '../../../shared/utils/vietqr.util';
import { ContractService } from '../../contract/services/contract.service';
import { SettingService } from '../../system/services/setting.service';
import {
  CancelInvoiceDto,
  GenerateInvoicesDto,
  QueryInvoicesDto,
  UpdateDraftInvoiceDto,
} from '../dto/billing.dto';
import { InvoiceItemEntity } from '../entities/invoice-item.entity';
import { InvoiceEntity } from '../entities/invoice.entity';
import { MeterReadingEntity } from '../entities/meter-reading.entity';
import { ServiceEntity } from '../entities/service.entity';
import { PricingService } from './pricing.service';

export function computeProratedRent(
  monthlyRent: number,
  period: string,
  contractStartDate: string,
  contractEndDate?: string,
  terminatedAt?: string | null,
): {
  quantity: number;
  amount: number;
  description: string;
  occupiedDays: number;
} {
  const [year, month] = period.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const periodStart = `${period}-01`;
  const periodEnd = `${period}-${String(daysInMonth).padStart(2, '0')}`;
  const start =
    contractStartDate > periodStart ? contractStartDate : periodStart;
  const end = [periodEnd, contractEndDate, terminatedAt]
    .filter((value): value is string => Boolean(value))
    .sort()[0];
  const occupiedDays =
    start > end
      ? 0
      : Math.round(
          (Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) /
            86400000,
        ) + 1;
  return {
    quantity: Number((occupiedDays / daysInMonth).toFixed(2)),
    amount: Math.round((monthlyRent * occupiedDays) / daysInMonth),
    description: `Tiền phòng kỳ ${period} (${occupiedDays}/${daysInMonth} ngày)`,
    occupiedDays,
  };
}

@Injectable()
export class InvoiceService {
  constructor(
    @InjectRepository(InvoiceEntity)
    private readonly invoiceRepo: Repository<InvoiceEntity>,
    @InjectRepository(InvoiceItemEntity)
    private readonly itemRepo: Repository<InvoiceItemEntity>,
    @InjectRepository(MeterReadingEntity)
    private readonly meterRepo: Repository<MeterReadingEntity>,
    @InjectRepository(ServiceEntity)
    private readonly serviceRepo: Repository<ServiceEntity>,
    private readonly pricingService: PricingService,
    private readonly contractService: ContractService,
    private readonly settingService: SettingService,
    private readonly pdfService: PdfService,
    private readonly dataSource: DataSource,
    private readonly eventEmitter: EventEmitter2,
    private readonly roomMonthRepo: RoomMonthRepository,
  ) {}

  async generateMonthly(adminId: number, dto: GenerateInvoicesDto) {
    const [year, month] = dto.period.split('-').map(Number);
    const periodEnd = `${dto.period}-${new Date(Date.UTC(year, month, 0)).getUTCDate()}`;
    const activeContracts = await this.contractService.findBillableContracts(
      dto.period,
    );
    const targetContracts = dto.contractIds?.length
      ? activeContracts.filter((c) => dto.contractIds!.includes(Number(c.id)))
      : activeContracts;

    const allServices = await this.serviceRepo.find();
    const serviceById = new Map(allServices.map((s) => [Number(s.id), s]));

    const generated: Array<{
      id: number;
      code: string;
      roomCode: string;
      totalAmount: number;
    }> = [];
    const skipped: Array<{
      contractId: number;
      roomCode: string;
      reason: string;
    }> = [];

    for (const contract of targetContracts) {
      const priceDate = [periodEnd, contract.endDate, contract.terminatedAt]
        .filter((v): v is string => Boolean(v))
        .sort()[0];
      const [electricPrice, waterPrice] = await Promise.all([
        this.pricingService.getEffectiveUtilityPrice(
          UtilityType.ELECTRIC,
          priceDate,
        ),
        this.pricingService.getEffectiveUtilityPrice(
          UtilityType.WATER,
          priceDate,
        ),
      ]);

      if (!electricPrice || !waterPrice) {
        throw new AppException(
          ERROR_CODES.INV_006,
          HttpStatus.BAD_REQUEST,
          'Chưa cấu hình đơn giá điện hoặc nước hiện hành',
        );
      }

      const sharedRoomMonth =
        activeContracts.filter(
          (c) => Number(c.roomId) === Number(contract.roomId),
        ).length > 1;
      const hasFinalizedPool = Boolean(
        await this.roomMonthRepo.charge(
          this.dataSource.manager,
          Number(contract.roomId),
          dto.period,
        ),
      );
      const useAllocation =
        sharedRoomMonth ||
        hasFinalizedPool ||
        contract.status === ContractStatus.CLOSING;
      const allocation = useAllocation
        ? await this.roomMonthRepo.allocation(
            this.dataSource.manager,
            Number(contract.roomId),
            dto.period,
            Number(contract.id),
          )
        : null;
      if (useAllocation && !allocation) {
        skipped.push({
          contractId: Number(contract.id),
          roomCode: contract.room?.code ?? '',
          reason:
            'Cần xem trước và chốt phân bổ nước/điện của phòng trong kỳ, hoặc khoản đã có hóa đơn',
        });
        continue;
      }
      const existing = await this.invoiceRepo
        .createQueryBuilder('inv')
        .where('inv.contractId = :cid', { cid: contract.id })
        .andWhere('inv.period = :period', { period: dto.period })
        .andWhere('inv.type = :type', { type: InvoiceType.MONTHLY })
        .andWhere('inv.status <> :cancelled', {
          cancelled: InvoiceStatus.CANCELLED,
        })
        .getOne();

      if (existing) {
        skipped.push({
          contractId: Number(contract.id),
          roomCode: contract.room?.code ?? '',
          reason: ERROR_CODES.INV_002,
        });
        continue;
      }

      let meter = await this.meterRepo.findOne({
        where: { roomId: contract.roomId, period: dto.period },
      });
      if (
        !allocation &&
        (!meter || Number(meter.contractId) !== Number(contract.id))
      ) {
        skipped.push({
          contractId: Number(contract.id),
          roomCode: contract.room?.code ?? '',
          reason: ERROR_CODES.INV_003,
        });
        continue;
      }

      const created = await this.dataSource.transaction(async (manager) => {
        await manager.findOne(RoomEntity, {
          where: { id: contract.roomId },
          lock: { mode: 'pessimistic_write' },
        });
        const currentContract = await manager.findOne(ContractEntity, {
          where: { id: contract.id },
          lock: { mode: 'pessimistic_write' },
        });
        if (
          !currentContract ||
          currentContract.status !== contract.status ||
          currentContract.startDate !== contract.startDate ||
          currentContract.endDate !== contract.endDate ||
          currentContract.terminatedAt !== contract.terminatedAt ||
          Number(currentContract.monthlyRent) !== Number(contract.monthlyRent)
        )
          throw new AppException(
            ERROR_CODES.INV_004,
            HttpStatus.CONFLICT,
            'Hợp đồng đã thay đổi trong lúc lập hóa đơn; tải lại và đối chiếu',
          );
        const concurrent = await manager.findOne(InvoiceEntity, {
          where: {
            contractId: contract.id,
            period: dto.period,
            type: InvoiceType.MONTHLY,
            status: Not(InvoiceStatus.CANCELLED),
          },
        });
        if (concurrent) return null;
        const legacySettlement = await manager.findOne(InvoiceEntity, {
          where: {
            contractId: contract.id,
            period: dto.period,
            type: InvoiceType.SETTLEMENT,
            status: Not(InvoiceStatus.CANCELLED),
          },
        });
        if (legacySettlement) return null;
        const predecessor = await manager.findOne(InvoiceEntity, {
          where: {
            contractId: contract.id,
            period: dto.period,
            type: InvoiceType.MONTHLY,
            status: InvoiceStatus.CANCELLED,
          },
          order: { id: 'DESC' },
          lock: { mode: 'pessimistic_write' },
        });
        const lockedUseAllocation =
          useAllocation ||
          Boolean(
            await this.roomMonthRepo.charge(
              manager,
              Number(contract.roomId),
              dto.period,
            ),
          );
        if (
          !lockedUseAllocation &&
          (await this.roomMonthRepo.isShared(
            manager,
            Number(contract.roomId),
            dto.period + '-01',
            periodEnd,
          ))
        )
          return null;
        const lockedAllocation = lockedUseAllocation
          ? await this.roomMonthRepo.allocation(
              manager,
              Number(contract.roomId),
              dto.period,
              Number(contract.id),
            )
          : null;
        if (lockedUseAllocation && !lockedAllocation) return null;
        meter = await manager.findOne(MeterReadingEntity, {
          where: { roomId: contract.roomId, period: dto.period },
        });
        if (
          !lockedAllocation &&
          (!meter || Number(meter.contractId) !== Number(contract.id))
        )
          throw new AppException(
            ERROR_CODES.INV_003,
            HttpStatus.CONFLICT,
            'Chỉ số điện đã thay đổi, vui lòng tải lại',
          );
        const electricOld = lockedAllocation
          ? Number(lockedAllocation.electricOld)
          : meter!.electricOld;
        const electricNew = lockedAllocation
          ? Number(lockedAllocation.electricNew)
          : meter!.electricNew;
        const items: Partial<InvoiceItemEntity>[] = [];
        let sortOrder = 0;

        // 1. Rent (BR-09 proration + snapshot)
        const rentCalc = computeProratedRent(
          Number(contract.monthlyRent),
          dto.period,
          contract.startDate,
          contract.endDate,
          contract.terminatedAt,
        );
        items.push({
          itemType: InvoiceItemType.RENT,
          description: rentCalc.description,
          quantity: rentCalc.quantity,
          unitPrice: Number(contract.monthlyRent),
          amount: rentCalc.amount,
          sortOrder: sortOrder++,
        });

        // 2. Electric (snapshot BR-10)
        const electricUsed = electricNew - electricOld;
        const electricUnit = Number(electricPrice.unitPrice);
        items.push({
          itemType: InvoiceItemType.ELECTRIC,
          description: `Tiền điện (${electricOld} → ${electricNew})`,
          oldReading: electricOld,
          newReading: electricNew,
          quantity: electricUsed,
          unitPrice: electricUnit,
          amount: Math.round(electricUsed * electricUnit),
          sortOrder: sortOrder++,
        });

        // One water charge per room and billing month (BR-10 snapshot).
        const waterUnit = lockedAllocation
          ? Number(lockedAllocation.amount)
          : Number(waterPrice.unitPrice);
        items.push({
          itemType: InvoiceItemType.WATER,
          description: lockedAllocation
            ? `Tiền nước phân bổ ${lockedAllocation.occupiedDays} ngày từ tổng 15.000 đồng/phòng/tháng`
            : 'Tiền nước (1 phòng/tháng)',
          quantity: 1,
          unitPrice: waterUnit,
          amount: waterUnit,
          sortOrder: sortOrder++,
        });

        // 4. Contract services (snapshot BR-10)
        for (const cs of contract.contractServices ?? []) {
          const srv = serviceById.get(Number(cs.serviceId));
          if (!srv) continue;
          const unitPrice =
            cs.unitPrice !== null
              ? Number(cs.unitPrice)
              : Number(srv.unitPrice);
          items.push({
            itemType: InvoiceItemType.SERVICE,
            serviceId: srv.id,
            description: srv.name,
            quantity: cs.quantity,
            unitPrice,
            amount: Math.round(cs.quantity * unitPrice),
            sortOrder: sortOrder++,
          });
        }

        const subtotal = items.reduce((acc, i) => acc + (i.amount ?? 0), 0);
        const code = `HDN-${dto.period}-${randomUUID().slice(0, 12)}`;

        const inv = manager.create(InvoiceEntity, {
          code,
          contractId: contract.id,
          roomId: contract.roomId,
          meterReadingId: lockedAllocation ? null : meter!.id,
          period: dto.period,
          type: InvoiceType.MONTHLY,
          subtotal,
          discountAmount: 0,
          totalAmount: subtotal,
          paidAmount: 0,
          status: InvoiceStatus.DRAFT,
          createdBy: adminId,
          replacesInvoiceId: predecessor?.id ?? null,
        });
        const savedInv = await manager.save(InvoiceEntity, inv);

        const itemEntities = items.map((i) =>
          manager.create(InvoiceItemEntity, {
            ...i,
            chargeKey:
              i.itemType === InvoiceItemType.WATER && lockedAllocation
                ? `water:${lockedAllocation.id}`
                : `${contract.id}:${dto.period}:${i.itemType}:${i.serviceId ?? ''}`,
            activeChargeKey:
              i.itemType === InvoiceItemType.WATER && lockedAllocation
                ? `water:${lockedAllocation.id}`
                : `${contract.id}:${dto.period}:${i.itemType}:${i.serviceId ?? ''}`,
            invoiceId: savedInv.id,
          }),
        );
        const savedItems = await manager.save(InvoiceItemEntity, itemEntities);
        if (lockedAllocation) {
          const water = savedItems.find(
            (i) => i.itemType === InvoiceItemType.WATER,
          )!;
          await this.roomMonthRepo.attach(
            manager,
            Number(lockedAllocation.id),
            Number(water.id),
          );
        }
        return savedInv;
      });

      if (!created) {
        skipped.push({
          contractId: Number(contract.id),
          roomCode: contract.room?.code ?? '',
          reason: ERROR_CODES.INV_002,
        });
        continue;
      }
      generated.push({
        id: Number(created.id),
        code: created.code,
        roomCode: contract.room?.code ?? '',
        totalAmount: Number(created.totalAmount),
      });
    }

    return { generated, skipped };
  }

  async findAllAdmin(query: QueryInvoicesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.invoiceRepo
      .createQueryBuilder('inv')
      .leftJoinAndSelect('inv.room', 'room')
      .leftJoinAndSelect('inv.contract', 'contract')
      .orderBy('inv.createdAt', 'DESC');

    if (query.period)
      qb.andWhere('inv.period = :period', { period: query.period });
    if (query.room_id)
      qb.andWhere('inv.roomId = :roomId', { roomId: query.room_id });
    if (query.contract_id) {
      qb.andWhere('inv.contractId = :contractId', {
        contractId: query.contract_id,
      });
    }
    if (query.status) {
      const statuses = query.status.split(',').map((s) => s.trim());
      qb.andWhere('inv.status IN (:...statuses)', { statuses });
    }
    if (query.keyword?.trim()) {
      const kw = `%${query.keyword.trim()}%`;
      qb.andWhere('(inv.code LIKE :kw OR room.code LIKE :kw)', { kw });
    }

    qb.skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return buildPaginatedResult(
      items.map((i) => this.toSummary(i)),
      page,
      limit,
      total,
    );
  }

  async findOneAdmin(id: number) {
    const inv = await this.invoiceRepo.findOne({
      where: { id },
      relations: [
        'room',
        'contract',
        'items',
        'payments',
        'replacesInvoice',
        'replacementInvoices',
      ],
    });
    if (!inv) {
      throw new AppException(
        ERROR_CODES.INV_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hóa đơn',
      );
    }
    return this.toDetail(inv);
  }

  async updateDraft(id: number, dto: UpdateDraftInvoiceDto) {
    await this.dataSource.transaction(async (manager) => {
      const inv = await manager.findOne(InvoiceEntity, {
        where: { id },
        relations: ['items'],
        lock: { mode: 'pessimistic_write' },
      });
      if (!inv) {
        throw new AppException(
          ERROR_CODES.INV_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy hóa đơn',
        );
      }
      if (inv.status !== InvoiceStatus.DRAFT) {
        throw new AppException(
          ERROR_CODES.INV_004,
          HttpStatus.BAD_REQUEST,
          'Chỉ được sửa hóa đơn ở trạng thái Nháp',
        );
      }

      if (dto.dueDate !== undefined) inv.dueDate = dto.dueDate;
      if (dto.note !== undefined) inv.note = dto.note;

      if (dto.extraItems) {
        await manager
          .getRepository(InvoiceItemEntity)
          .createQueryBuilder()
          .delete()
          .where('invoice_id = :id', { id: inv.id })
          .andWhere('item_type IN (:...types)', {
            types: [InvoiceItemType.EXTRA, InvoiceItemType.DISCOUNT],
          })
          .execute();

        const kept = (inv.items ?? []).filter(
          (i) =>
            i.itemType !== InvoiceItemType.EXTRA &&
            i.itemType !== InvoiceItemType.DISCOUNT,
        );

        let sortOrder = kept.length;
        const added = dto.extraItems.map((e) =>
          manager.create(InvoiceItemEntity, {
            invoiceId: inv.id,
            itemType:
              e.itemType === InvoiceItemType.DISCOUNT
                ? InvoiceItemType.DISCOUNT
                : InvoiceItemType.EXTRA,
            description: e.description,
            quantity: e.quantity,
            unitPrice: e.unitPrice,
            amount: Math.round(e.quantity * e.unitPrice),
            sortOrder: sortOrder++,
          }),
        );
        if (added.length) {
          await manager.save(InvoiceItemEntity, added);
        }

        const allItems = [...kept, ...added];
        const subtotal = allItems
          .filter((i) => i.itemType !== InvoiceItemType.DISCOUNT)
          .reduce((sum, i) => sum + Number(i.amount), 0);
        const discountAmount = allItems
          .filter((i) => i.itemType === InvoiceItemType.DISCOUNT)
          .reduce((sum, i) => sum + Number(i.amount), 0);

        inv.subtotal = subtotal;
        inv.discountAmount = discountAmount;
        inv.totalAmount = Math.max(0, subtotal - discountAmount);
      }

      await manager.save(InvoiceEntity, inv);
    });
    return this.findOneAdmin(id);
  }

  async issue(id: number) {
    const inv = await this.dataSource.transaction(async (manager) => {
      const inv = await manager.findOne(InvoiceEntity, {
        lock: { mode: 'pessimistic_write' },
        where: { id },
        relations: [
          'room',
          'contract',
          'contract.contractTenants',
          'contract.contractTenants.tenant',
        ],
      });
      if (!inv) {
        throw new AppException(
          ERROR_CODES.INV_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy hóa đơn',
        );
      }
      if (inv.status !== InvoiceStatus.DRAFT) {
        throw new AppException(
          ERROR_CODES.INV_005,
          HttpStatus.BAD_REQUEST,
          'Chỉ có thể phát hành hóa đơn đang ở trạng thái Nháp',
        );
      }

      const now = new Date();
      const dueDays = inv.contract?.paymentDueDays ?? 5;
      const dueDate = new Date(now.getTime() + dueDays * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      inv.status = InvoiceStatus.UNPAID;
      inv.issuedAt = now;
      inv.dueDate = inv.dueDate ?? dueDate;
      await manager.save(InvoiceEntity, inv);
      return inv;
    });

    const tenantUserIds = (inv.contract?.contractTenants ?? [])
      .map((ct) => (ct.tenant?.userId ? Number(ct.tenant.userId) : null))
      .filter((u): u is number => u !== null);

    if (tenantUserIds.length) {
      this.eventEmitter.emit('notification.create', {
        userIds: tenantUserIds,
        type: 'invoice_issued',
        title: `Hóa đơn kỳ ${inv.period} phòng ${inv.room?.code ?? ''}`,
        content: `Tổng tiền: ${Number(inv.totalAmount).toLocaleString('vi-VN')} ₫. Hạn thanh toán: ${inv.dueDate}.`,
        link: `/my/invoices/${inv.id}`,
      });
    }

    return this.findOneAdmin(id);
  }

  async issueBulk(invoiceIds: number[]) {
    let count = 0;
    for (const id of invoiceIds) {
      await this.issue(id);
      count++;
    }
    return { count };
  }

  async cancel(id: number, dto: CancelInvoiceDto) {
    const reason = dto.cancelReason.trim();
    if (!reason) {
      throw new AppException(
        ERROR_CODES.SYS_002,
        HttpStatus.BAD_REQUEST,
        'Vui lòng nhập lý do hủy hóa đơn',
      );
    }
    await this.dataSource.transaction(async (manager) => {
      // Use the same row lock as payment recording so the two decisions serialize.
      const inv = await manager.findOne(InvoiceEntity, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!inv) {
        throw new AppException(
          ERROR_CODES.INV_001,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy hóa đơn',
        );
      }
      if (
        (inv.status !== InvoiceStatus.DRAFT &&
          inv.status !== InvoiceStatus.UNPAID) ||
        Number(inv.paidAmount) !== 0
      ) {
        throw new AppException(
          ERROR_CODES.INV_005,
          HttpStatus.BAD_REQUEST,
          'Chỉ có thể hủy hóa đơn Nháp hoặc Chưa thanh toán và chưa nhận tiền',
        );
      }
      inv.status = InvoiceStatus.CANCELLED;
      inv.cancelReason = reason;
      await manager.save(InvoiceEntity, inv);
      await this.roomMonthRepo.releaseInvoice(manager, Number(inv.id));
    });
    return this.findOneAdmin(id);
  }

  async findMyInvoices(tenantId: number, query: QueryInvoicesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const contracts = await this.contractService.findMyContracts(tenantId);
    const contractIds = contracts.map((c) => c.id);
    if (!contractIds.length) {
      return buildPaginatedResult([], page, limit, 0);
    }

    const qb = this.invoiceRepo
      .createQueryBuilder('inv')
      .leftJoinAndSelect('inv.room', 'room')
      .where('inv.contractId IN (:...ids)', { ids: contractIds })
      .andWhere('inv.status NOT IN (:...hidden)', {
        hidden: [InvoiceStatus.DRAFT, InvoiceStatus.CANCELLED],
      })
      .orderBy('inv.period', 'DESC');

    if (query.period)
      qb.andWhere('inv.period = :period', { period: query.period });
    if (query.status)
      qb.andWhere('inv.status = :status', { status: query.status });

    qb.skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return buildPaginatedResult(
      items.map((i) => this.toSummary(i)),
      page,
      limit,
      total,
    );
  }

  async findMyInvoiceDetail(tenantId: number, invoiceId: number) {
    const inv = await this.invoiceRepo.findOne({
      where: { id: invoiceId },
      relations: [
        'room',
        'contract',
        'contract.contractTenants',
        'items',
        'payments',
      ],
    });
    const isMember = inv?.contract?.contractTenants?.some(
      (ct) => Number(ct.tenantId) === Number(tenantId),
    );
    if (
      !inv ||
      !isMember ||
      inv.status === InvoiceStatus.DRAFT ||
      inv.status === InvoiceStatus.CANCELLED
    ) {
      throw new AppException(
        ERROR_CODES.INV_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hóa đơn',
      );
    }

    const detail = this.toDetail(inv);
    const settings = await this.settingService.getAllMap();
    const remaining = detail.remainingAmount;
    const vietQr =
      remaining > 0 && settings.bank_bin && settings.bank_account_no
        ? {
            bankBin: settings.bank_bin,
            accountNo: settings.bank_account_no,
            accountName: settings.bank_account_name ?? 'NHA TRO 826',
            amount: remaining,
            addInfo: `TT ${inv.code}`,
            qrUrl: buildVietQrUrl({
              bankBin: settings.bank_bin,
              accountNo: settings.bank_account_no,
              accountName: settings.bank_account_name ?? 'NHA TRO 826',
              amount: remaining,
              addInfo: `TT ${inv.code}`,
            }),
          }
        : null;

    return { ...detail, vietQr };
  }

  async generatePdf(id: number, tenantId?: number) {
    const inv = tenantId
      ? await this.findMyInvoiceDetail(tenantId, id)
      : await this.findOneAdmin(id);

    const lines = [
      `Mã hóa đơn: ${inv.code} | Kỳ ${inv.period}`,
      `Phòng ${inv.room?.code ?? ''} - ${inv.room?.name ?? ''}`,
      `Trạng thái ${inv.status} | Hạn thanh toán: ${inv.dueDate ?? '---'}`,
      '--------------------------------------------------------------------',
      ...inv.items.map(
        (item, idx) =>
          `${idx + 1}. ${item.description} | SL: ${item.quantity} x ${item.unitPrice.toLocaleString('vi-VN')} = ${item.amount.toLocaleString('vi-VN')} đồng`,
      ),
      '--------------------------------------------------------------------',
      `Tạm tính: ${inv.subtotal.toLocaleString('vi-VN')} đồng`,
      `Giảm trừ: ${inv.discountAmount.toLocaleString('vi-VN')} đồng`,
      `TỔNG CỘNG: ${inv.totalAmount.toLocaleString('vi-VN')} đồng`,
      `Đã thanh toán: ${inv.paidAmount.toLocaleString('vi-VN')} đồng | Còn phải thu: ${inv.remainingAmount.toLocaleString('vi-VN')} đồng`,
    ];

    const buffer = await this.pdfService.buildSimplePdf(
      `HÓA ĐƠN TIỀN PHÒNG - NHÀ TRỌ 826 (${inv.code})`,
      lines,
    );
    return { buffer, filename: `${inv.code}.pdf` };
  }

  private toSummary(inv: InvoiceEntity) {
    const totalAmount = Number(inv.totalAmount);
    const paidAmount = Number(inv.paidAmount);
    return {
      id: Number(inv.id),
      code: inv.code,
      contractId: Number(inv.contractId),
      roomId: Number(inv.roomId),
      room: inv.room
        ? { id: Number(inv.room.id), code: inv.room.code, name: inv.room.name }
        : undefined,
      period: inv.period,
      type: inv.type,
      subtotal: Number(inv.subtotal),
      discountAmount: Number(inv.discountAmount),
      totalAmount,
      paidAmount,
      remainingAmount:
        inv.status === InvoiceStatus.CANCELLED
          ? 0
          : Math.max(0, totalAmount - paidAmount),
      status: inv.status,
      issuedAt: inv.issuedAt,
      dueDate: inv.dueDate,
      note: inv.note,
      cancelReason: inv.cancelReason,
      replacesInvoiceId: inv.replacesInvoiceId
        ? Number(inv.replacesInvoiceId)
        : null,
      createdAt: inv.createdAt,
    };
  }

  private toDetail(inv: InvoiceEntity) {
    const sortedItems = [...(inv.items ?? [])].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
    return {
      ...this.toSummary(inv),
      items: sortedItems.map((i) => ({
        id: Number(i.id),
        itemType: i.itemType,
        description: i.description,
        oldReading: i.oldReading,
        newReading: i.newReading,
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPrice),
        amount: Number(i.amount),
      })),
      replacesInvoice: inv.replacesInvoice
        ? { id: Number(inv.replacesInvoice.id), code: inv.replacesInvoice.code }
        : null,
      replacementInvoice: inv.replacementInvoices?.[0]
        ? {
            id: Number(inv.replacementInvoices[0].id),
            code: inv.replacementInvoices[0].code,
          }
        : null,
      payments: (inv.payments ?? []).map((p) => ({
        id: Number(p.id),
        amount: Number(p.amount),
        method: p.method,
        paidAt: p.paidAt,
        referenceCode: p.referenceCode,
        hasProof: Boolean(p.proofUrl),
        note: p.note,
        reversedAt: p.reversedAt,
        canReverse:
          !p.reversedAt &&
          p.method !== PaymentMethod.DEPOSIT &&
          inv.contract?.status !== ContractStatus.TERMINATED &&
          inv.status !== InvoiceStatus.CANCELLED,
        reversalReason: p.reversalReason,
      })),
    };
  }
}
