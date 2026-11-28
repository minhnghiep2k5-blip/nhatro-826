import { HttpStatus, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PdfService } from '../../../core/pdf/pdf.service';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import {
  InvoiceItemType,
  InvoiceStatus,
  InvoiceType,
  UtilityPricingMethod,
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
): { quantity: number; amount: number; description: string } {
  const [yearStr, monthStr] = period.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const daysInMonth = new Date(year, month, 0).getDate();
  const periodStart = `${period}-01`;
  const periodEnd = `${period}-${String(daysInMonth).padStart(2, '0')}`;

  if (contractStartDate > periodStart && contractStartDate <= periodEnd) {
    const startDay = Number(contractStartDate.split('-')[2]);
    const stayedDays = daysInMonth - startDay + 1;
    const ratio = Number((stayedDays / daysInMonth).toFixed(2));
    const amount = Math.round((monthlyRent / daysInMonth) * stayedDays);
    return {
      quantity: ratio,
      amount,
      description: `Tiền phòng kỳ ${period} (${stayedDays}/${daysInMonth} ngày)`,
    };
  }

  return {
    quantity: 1,
    amount: Math.round(monthlyRent),
    description: `Tiền phòng kỳ ${period}`,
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
  ) {}

  async generateMonthly(adminId: number, dto: GenerateInvoicesDto) {
    const today = new Date().toISOString().slice(0, 10);
    const [electricPrice, waterPrice] = await Promise.all([
      this.pricingService.getEffectiveUtilityPrice(UtilityType.ELECTRIC, today),
      this.pricingService.getEffectiveUtilityPrice(UtilityType.WATER, today),
    ]);

    if (!electricPrice || !waterPrice) {
      throw new AppException(
        ERROR_CODES.INV_006,
        HttpStatus.BAD_REQUEST,
        'Chưa cấu hình đơn giá điện hoặc nước hiện hành',
      );
    }

    const activeContracts = await this.contractService.findActiveContracts();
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

      const meter = await this.meterRepo.findOne({
        where: { roomId: contract.roomId, period: dto.period },
      });
      if (!meter) {
        skipped.push({
          contractId: Number(contract.id),
          roomCode: contract.room?.code ?? '',
          reason: ERROR_CODES.INV_003,
        });
        continue;
      }

      const created = await this.dataSource.transaction(async (manager) => {
        const items: Partial<InvoiceItemEntity>[] = [];
        let sortOrder = 0;

        // 1. Rent (BR-09 proration + snapshot)
        const rentCalc = computeProratedRent(
          Number(contract.monthlyRent),
          dto.period,
          contract.startDate,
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
        const electricUsed = meter.electricNew - meter.electricOld;
        const electricUnit = Number(electricPrice.unitPrice);
        items.push({
          itemType: InvoiceItemType.ELECTRIC,
          description: `Tiền điện (${meter.electricOld} → ${meter.electricNew})`,
          oldReading: meter.electricOld,
          newReading: meter.electricNew,
          quantity: electricUsed,
          unitPrice: electricUnit,
          amount: Math.round(electricUsed * electricUnit),
          sortOrder: sortOrder++,
        });

        // 3. Water (per_unit or per_person, snapshot BR-10)
        const waterUnit = Number(waterPrice.unitPrice);
        if (waterPrice.pricingMethod === UtilityPricingMethod.PER_PERSON) {
          items.push({
            itemType: InvoiceItemType.WATER,
            description: `Tiền nước (${contract.occupants} người)`,
            quantity: contract.occupants,
            unitPrice: waterUnit,
            amount: Math.round(contract.occupants * waterUnit),
            sortOrder: sortOrder++,
          });
        } else {
          const waterUsed = meter.waterNew - meter.waterOld;
          items.push({
            itemType: InvoiceItemType.WATER,
            description: `Tiền nước (${meter.waterOld} → ${meter.waterNew})`,
            oldReading: meter.waterOld,
            newReading: meter.waterNew,
            quantity: waterUsed,
            unitPrice: waterUnit,
            amount: Math.round(waterUsed * waterUnit),
            sortOrder: sortOrder++,
          });
        }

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
        const roomCode = contract.room?.code ?? `R${contract.roomId}`;
        const code = `HDN-${dto.period}-${roomCode}-${String(Date.now()).slice(-3)}`;

        const inv = manager.create(InvoiceEntity, {
          code,
          contractId: contract.id,
          roomId: contract.roomId,
          meterReadingId: meter.id,
          period: dto.period,
          type: InvoiceType.MONTHLY,
          subtotal,
          discountAmount: 0,
          totalAmount: subtotal,
          paidAmount: 0,
          status: InvoiceStatus.DRAFT,
          createdBy: adminId,
        });
        const savedInv = await manager.save(InvoiceEntity, inv);

        const itemEntities = items.map((i) =>
          manager.create(InvoiceItemEntity, {
            ...i,
            invoiceId: savedInv.id,
          }),
        );
        await manager.save(InvoiceItemEntity, itemEntities);
        return savedInv;
      });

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
      relations: ['room', 'contract', 'items', 'payments'],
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
    const inv = await this.invoiceRepo.findOne({
      where: { id },
      relations: ['items'],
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
      await this.itemRepo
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
        this.itemRepo.create({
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
        await this.itemRepo.save(added);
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

    await this.invoiceRepo.save(inv);
    return this.findOneAdmin(id);
  }

  async issue(id: number) {
    const inv = await this.invoiceRepo.findOne({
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
    await this.invoiceRepo.save(inv);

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
    const inv = await this.invoiceRepo.findOne({ where: { id } });
    if (!inv) {
      throw new AppException(
        ERROR_CODES.INV_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hóa đơn',
      );
    }
    if (
      inv.status !== InvoiceStatus.DRAFT &&
      inv.status !== InvoiceStatus.UNPAID
    ) {
      throw new AppException(
        ERROR_CODES.INV_005,
        HttpStatus.BAD_REQUEST,
        'Chỉ có thể hủy hóa đơn Nháp hoặc Chưa thanh toán',
      );
    }
    inv.status = InvoiceStatus.CANCELLED;
    inv.cancelReason = dto.cancelReason.trim();
    await this.invoiceRepo.save(inv);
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
      `Ma hoa don: ${inv.code} | Ky: ${inv.period}`,
      `Phong: ${inv.room?.code ?? ''} - ${inv.room?.name ?? ''}`,
      `Trang thai: ${inv.status} | Han thanh toan: ${inv.dueDate ?? '---'}`,
      '--------------------------------------------------------------------',
      ...inv.items.map(
        (item, idx) =>
          `${idx + 1}. ${item.description} | SL: ${item.quantity} x ${item.unitPrice.toLocaleString('en-US')} = ${item.amount.toLocaleString('en-US')} VND`,
      ),
      '--------------------------------------------------------------------',
      `Tam tinh: ${inv.subtotal.toLocaleString('en-US')} VND`,
      `Giam tru: ${inv.discountAmount.toLocaleString('en-US')} VND`,
      `TONG CONG: ${inv.totalAmount.toLocaleString('en-US')} VND`,
      `Da thanh toan: ${inv.paidAmount.toLocaleString('en-US')} VND | Con no: ${inv.remainingAmount.toLocaleString('en-US')} VND`,
    ];

    const buffer = this.pdfService.buildSimplePdf(
      `HOA DON TIEN PHONG - NHA TRO 826 (${inv.code})`,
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
      remainingAmount: Math.max(0, totalAmount - paidAmount),
      status: inv.status,
      issuedAt: inv.issuedAt,
      dueDate: inv.dueDate,
      note: inv.note,
      cancelReason: inv.cancelReason,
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
      payments: (inv.payments ?? []).map((p) => ({
        id: Number(p.id),
        amount: Number(p.amount),
        method: p.method,
        paidAt: p.paidAt,
        referenceCode: p.referenceCode,
        hasProof: Boolean(p.proofUrl),
        note: p.note,
      })),
    };
  }
}
