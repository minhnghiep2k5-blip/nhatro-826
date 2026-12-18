import { ContractTenantEntity } from '../../contract/entities/contract-tenant.entity';
import { createHash } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, EntityManager, Not } from 'typeorm';
import { ContractEntity } from '../../contract/entities/contract.entity';
import { RoomEntity } from '../../room/entities/room.entity';
import { MeterEventEntity } from '../../contract/entities/meter-event.entity';
import {
  ContractStatus,
  InvoiceStatus,
  InvoiceType,
  InvoiceItemType,
  RoomStatus,
  PaymentMethod,
} from '../../../shared/enums';
import { AppException } from '../../../shared/exceptions/app.exception';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { FinancialEventEntity } from '../entities/financial-event.entity';
import { InvoiceEntity } from '../entities/invoice.entity';
import { PaymentEntity } from '../entities/payment.entity';
import { RoomMonthRepository } from '../repositories/room-month.repository';
import { computeProratedRent, InvoiceService } from './invoice.service';
import { nextDay, periodBounds } from './room-month-calculation';
import {
  FinancialActionDto,
  CheckoutDto,
  ConfirmSettlementDto,
  DepositApplicationDto,
  DepositReceiptDto,
  DepositTransferDto,
} from '../dto/settlement.dto';
const conflict = (message: string) =>
  new AppException(ERROR_CODES.CON_008, HttpStatus.CONFLICT, message);
const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date(),
  );
const hash = (value: unknown) =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');
export interface SettlementPreview {
  contractId: number;
  code: string;
  roomId: number;
  status: ContractStatus;
  checkoutDate: string | null;
  agreedDeposit: number;
  depositReceived: number;
  depositApplied: number;
  depositRefunded: number;
  depositTransferredIn: number;
  depositTransferredOut: number;
  renewalTarget: { id: number; code: string } | null;
  depositBalance: number;
  totalDebt: number;
  ready: boolean;
  issues: string[];
  missingPeriods: string[];
  version: string;
  invoices: Array<{
    id: number;
    code: string;
    period: string;
    status: InvoiceStatus;
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
  }>;
  events: Array<{
    id: number;
    kind: string;
    canReverse: boolean;
    reversesEventId: number | null;
    reversedByEventId: number | null;
    amount: number;
    reference: string | null;
    note: string;
    createdAt: Date;
  }>;
}
@Injectable()
export class SettlementService {
  constructor(
    private readonly db: DataSource,
    private readonly roomMonths: RoomMonthRepository,
    private readonly invoices: InvoiceService,
  ) {}
  private async locked(m: EntityManager, id: number) {
    const original = await this.db.manager.findOne(ContractEntity, {
      where: { id },
    });
    if (!original)
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    const room = await m.findOne(RoomEntity, {
      where: { id: original.roomId },
      lock: { mode: 'pessimistic_write' },
    });
    const contract = (await m.findOne(ContractEntity, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    }))!;
    return { contract, room };
  }
  private async events(m: EntityManager, id: number) {
    return m.find(FinancialEventEntity, {
      where: { contractId: id },
      order: { id: 'ASC' },
    });
  }
  private balance(events: FinancialEventEntity[]) {
    const sum = (kind: string) =>
      events
        .filter((e) => e.eventKind === kind)
        .reduce((n, e) => n + Number(e.amount), 0);
    const depositReceived =
        sum('deposit_received') +
        sum('deposit_transfer_in') -
        sum('deposit_transfer_in_reversed') -
        sum('deposit_receipt_reversed'),
      depositApplied =
        sum('deposit_applied') - sum('deposit_application_reversed'),
      depositRefunded = sum('settlement_confirmed');
    return {
      depositReceived,
      depositApplied,
      depositRefunded,
      depositTransferredIn:
        sum('deposit_transfer_in') - sum('deposit_transfer_in_reversed'),
      depositTransferredOut:
        sum('deposit_transfer_out') - sum('deposit_transfer_out_reversed'),
      depositBalance:
        depositReceived -
        depositApplied -
        depositRefunded -
        sum('deposit_transfer_out') +
        sum('deposit_transfer_out_reversed'),
    };
  }
  private async replay(
    m: EntityManager,
    id: number,
    key: string,
    kind: string,
    dto: object,
  ) {
    const requestHash = hash({
      kind,
      body: Object.fromEntries(
        Object.entries(dto).sort(([a], [b]) => a.localeCompare(b)),
      ),
    });
    const event = await m.findOne(FinancialEventEntity, {
      where: { contractId: id, idempotencyKey: key },
    });
    if (event && event.requestHash !== requestHash)
      throw conflict('Mã thao tác đã dùng với nội dung khác');
    return {
      requestHash,
      result: event ? { id: Number(event.id), ...event.responseJson } : null,
    };
  }
  private async record(
    m: EntityManager,
    id: number,
    actor: number,
    kind: string,
    dto: { idempotencyKey: string; note: string },
    requestHash: string,
    before: number,
    amount: number,
    result: Record<string, unknown>,
    reference: string | null = null,
    invoiceId: number | null = null,
    paymentId: number | null = null,
    reversesEventId: number | null = null,
  ) {
    const after =
      kind === 'deposit_received' ||
      kind === 'deposit_application_reversed' ||
      kind === 'deposit_transfer_in' ||
      kind === 'deposit_transfer_out_reversed'
        ? before + amount
        : kind === 'checkout'
          ? before
          : before - amount;
    const saved = await m.save(
      FinancialEventEntity,
      m.create(FinancialEventEntity, {
        contractId: id,
        actorId: actor,
        eventKind: kind,
        amount,
        balanceBefore: before,
        balanceAfter: after,
        idempotencyKey: dto.idempotencyKey,
        requestHash,
        note: dto.note,
        reference,
        invoiceId,
        paymentId,
        reversesEventId,
        responseJson: result,
      }),
    );
    return { id: Number(saved.id), ...result };
  }
  async receive(id: number, actor: number, dto: DepositReceiptDto) {
    return this.db.transaction('READ COMMITTED', async (m) => {
      const { contract: c } = await this.locked(m, id);
      const repeat = await this.replay(
        m,
        id,
        dto.idempotencyKey,
        'deposit_received',
        dto,
      );
      if (repeat.result) return repeat.result;
      if (
        ![
          ContractStatus.ACTIVE,
          ContractStatus.CLOSING,
          ContractStatus.ENDED,
        ].includes(c.status)
      )
        throw conflict('Không nhận thêm cọc trên hợp đồng này');
      const balances = this.balance(await this.events(m, id));
      if (balances.depositReceived + dto.amount > Number(c.deposit))
        throw conflict(
          'Tổng cọc thực nhận vượt cọc thỏa thuận; cần đối chiếu trước',
        );
      c.depositReceived = balances.depositReceived + dto.amount;
      await m.save(ContractEntity, c);
      return this.record(
        m,
        id,
        actor,
        'deposit_received',
        dto,
        repeat.requestHash,
        balances.depositBalance,
        dto.amount,
        {
          depositReceived: c.depositReceived,
          depositBalance: balances.depositBalance + dto.amount,
          method: dto.method,
        },
        dto.reference,
      );
    });
  }
  async transferDeposit(id: number, actor: number, dto: DepositTransferDto) {
    return this.db.transaction('READ COMMITTED', async (m) => {
      const { contract: source } = await this.locked(m, id);
      const repeat = await this.replay(
        m,
        id,
        dto.idempotencyKey,
        'deposit_transfer_out',
        dto,
      );
      if (repeat.result) return repeat.result;
      // Renewal IDs are created after their parent; room lock serializes both ledgers.
      if (dto.targetContractId <= id)
        throw conflict('Hợp đồng nhận phải là bản gia hạn kế tiếp');
      const target = await m.findOne(ContractEntity, {
        where: { id: dto.targetContractId },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !target ||
        Number(target.parentContractId) !== id ||
        Number(target.roomId) !== Number(source.roomId) ||
        target.status !== ContractStatus.ACTIVE ||
        source.status !== ContractStatus.ENDED ||
        nextDay(source.endDate) !== target.startDate
      )
        throw conflict(
          'Chỉ chuyển từ hợp đồng đã hết hạn sang bản gia hạn đang hiệu lực cùng phòng',
        );
      const representatives = await m.find(ContractTenantEntity, {
        where: [
          { contractId: id, isRepresentative: true },
          { contractId: target.id, isRepresentative: true },
        ],
      });
      const oldRep = representatives.find((x) => Number(x.contractId) === id);
      const newRep = representatives.find(
        (x) => Number(x.contractId) === Number(target.id),
      );
      if (
        !oldRep ||
        !newRep ||
        Number(oldRep.tenantId) !== Number(newRep.tenantId)
      )
        throw conflict('Người đại diện hai hợp đồng phải trùng nhau');
      await m.find(InvoiceEntity, {
        where: { contractId: id },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const preview = await this.preview(id, m);
      if (preview.version !== dto.expectedVersion)
        throw conflict('Số liệu đã thay đổi; xem trước quyết toán lại');
      if (!preview.ready) throw conflict(preview.issues.join('; '));
      const incoming = this.balance(await this.events(m, Number(target.id)));
      if (
        dto.amount > preview.depositBalance ||
        incoming.depositReceived + dto.amount > Number(target.deposit)
      )
        throw conflict('Vượt số cọc còn giữ hoặc cọc thỏa thuận hợp đồng nhận');
      const targetKey = 'renewal:' + dto.idempotencyKey;
      if (
        await m.findOne(FinancialEventEntity, {
          where: { contractId: target.id, idempotencyKey: targetKey },
        })
      )
        throw conflict('Mã chuyển cọc đã tồn tại ở hợp đồng nhận');
      target.depositReceived = incoming.depositReceived + dto.amount;
      await m.save(ContractEntity, target);
      const received = await this.record(
        m,
        Number(target.id),
        actor,
        'deposit_transfer_in',
        { ...dto, idempotencyKey: targetKey },
        repeat.requestHash,
        incoming.depositBalance,
        dto.amount,
        {
          sourceContractId: id,
          targetContractId: Number(target.id),
          depositBalance: incoming.depositBalance + dto.amount,
        },
        'RENEWAL:' + id,
      );
      return this.record(
        m,
        id,
        actor,
        'deposit_transfer_out',
        dto,
        repeat.requestHash,
        preview.depositBalance,
        dto.amount,
        {
          sourceContractId: id,
          targetContractId: Number(target.id),
          targetEventId: received.id,
          depositBalance: preview.depositBalance - dto.amount,
        },
        'RENEWAL:' + target.id,
      );
    });
  }
  async checkout(id: number, actor: number, dto: CheckoutDto) {
    return this.db.transaction('READ COMMITTED', async (m) => {
      const { contract: c, room } = await this.locked(m, id);
      const repeat = await this.replay(
        m,
        id,
        dto.idempotencyKey,
        'checkout',
        dto,
      );
      if (repeat.result) return repeat.result;
      if (
        c.status !== ContractStatus.ACTIVE ||
        !room ||
        room.status !== RoomStatus.OCCUPIED
      )
        throw conflict('Chỉ ghi trả phòng cho hợp đồng đang hiệu lực');
      if (
        dto.checkoutDate < c.startDate ||
        dto.checkoutDate > c.endDate ||
        dto.checkoutDate > today()
      )
        throw conflict(
          'Ngày trả phòng phải thuộc thời hạn và không ở tương lai',
        );
      if (
        await m.findOne(ContractEntity, {
          where: { parentContractId: id, status: ContractStatus.PLANNED },
        })
      )
        throw conflict('Cần xử lý gia hạn chờ hiệu lực trước khi trả phòng');
      const bills = await m.find(InvoiceEntity, {
        where: { contractId: id, status: Not(InvoiceStatus.CANCELLED) },
      });
      if (
        bills.some((i) => i.period >= dto.checkoutDate.slice(0, 7)) &&
        dto.checkoutDate !== c.endDate
      )
        throw conflict(
          'Kỳ trả phòng đã có hóa đơn; cần đối chiếu hoặc hủy hóa đơn chưa thu trước khi thay đổi ngày ở',
        );
      if (
        dto.checkoutDate < c.endDate &&
        (await this.roomMonths.finalizedAt(
          m,
          Number(c.roomId),
          dto.checkoutDate,
        ))
      )
        throw conflict('Kỳ đã chốt, không thay đổi ngày ở');
      const boundary = nextDay(dto.checkoutDate),
        points = await this.roomMonths.points(m, Number(c.roomId));
      if (
        c.electricStartReading === null ||
        dto.electricReading < Number(c.electricStartReading) ||
        points.some((p) =>
          p.day < boundary
            ? dto.electricReading < Number(p.value)
            : p.day > boundary
              ? dto.electricReading > Number(p.value)
              : dto.electricReading !== Number(p.value),
        )
      )
        throw conflict('Chỉ số trả phòng không khớp mốc điện đã ghi');
      const readingAt = new Date(boundary + 'T00:00:00+07:00');
      let event = await m.findOne(MeterEventEntity, {
        where: { roomId: c.roomId, readingAt },
      });
      if (!event)
        event = await m.save(
          MeterEventEntity,
          m.create(MeterEventEntity, {
            roomId: c.roomId,
            contractId: c.id,
            readingAt,
            readingValue: dto.electricReading,
            eventType: 'checkout',
            recordedBy: actor,
          }),
        );
      c.status = ContractStatus.CLOSING;
      c.terminatedAt = dto.checkoutDate;
      c.terminationNote = dto.note;
      await m.save(ContractEntity, c);
      room.status = RoomStatus.AVAILABLE;
      room.reservedRequestId = null;
      room.reservationNote = null;
      await m.save(RoomEntity, room);
      const balance = this.balance(await this.events(m, id)).depositBalance;
      return this.record(
        m,
        id,
        actor,
        'checkout',
        dto,
        repeat.requestHash,
        balance,
        0,
        {
          contractId: id,
          status: c.status,
          checkoutDate: dto.checkoutDate,
          readingEventId: Number(event.id),
        },
      );
    });
  }
  async preview(
    id: number,
    m: EntityManager = this.db.manager,
  ): Promise<SettlementPreview> {
    const c = await m.findOne(ContractEntity, { where: { id } });
    if (!c)
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    const events = await this.events(m, id),
      balances = this.balance(events);
    const bills = await m.find(InvoiceEntity, {
      where: { contractId: id, status: Not(InvoiceStatus.CANCELLED) },
      relations: ['items'],
      order: { id: 'ASC' },
    });
    const invoices = bills.map((i) => ({
      id: Number(i.id),
      code: i.code,
      period: i.period,
      status: i.status,
      totalAmount: Number(i.totalAmount),
      paidAmount: Number(i.paidAmount),
      remainingAmount: Math.max(
        0,
        Number(i.totalAmount) - Number(i.paidAmount),
      ),
    }));
    const issues: string[] = [],
      missingPeriods: string[] = [];
    const end =
      c.terminatedAt ?? (c.status === ContractStatus.ENDED ? c.endDate : null);
    if (![ContractStatus.CLOSING, ContractStatus.ENDED].includes(c.status))
      issues.push(
        'Hợp đồng chưa ở trạng thái chờ quyết toán hoặc đã quyết toán',
      );
    if (end) {
      let period = c.startDate.slice(0, 7);
      let count = 0;
      while (period <= end.slice(0, 7)) {
        if (++count > 240)
          throw conflict('Thời hạn quá dài, cần đối chiếu theo từng giai đoạn');
        const bounds = periodBounds(period);
        if (bounds.end >= today())
          issues.push(`Kỳ ${period}: chờ kết thúc tháng để chốt nước`);
        const monthly = bills.filter(
          (i) => i.period === period && i.type === InvoiceType.MONTHLY,
        );
        const legacyCharges = bills.some(
          (i) =>
            i.period === period &&
            i.type !== InvoiceType.MONTHLY &&
            (i.items ?? []).some((item) =>
              [
                InvoiceItemType.RENT,
                InvoiceItemType.WATER,
                InvoiceItemType.ELECTRIC,
              ].includes(item.itemType),
            ),
        );
        if (legacyCharges)
          issues.push(
            `Kỳ ${period}: hóa đơn ngoài kỳ tháng có khoản phòng/điện/nước; cần đối chiếu để tránh thu trùng`,
          );
        if (!monthly.length && !legacyCharges) {
          missingPeriods.push(period);
          issues.push(`Kỳ ${period}: chưa có hóa đơn`);
        }
        const pool = await this.roomMonths.charge(m, Number(c.roomId), period);
        if (!pool) {
          const single = !(await this.roomMonths.isShared(
            m,
            Number(c.roomId),
            bounds.start,
            bounds.end,
          ));
          const water = monthly
            .flatMap((i) => i.items ?? [])
            .filter((i) => i.itemType === InvoiceItemType.WATER);
          if (
            !single ||
            monthly.length !== 1 ||
            water.length !== 1 ||
            Number(water[0].amount) !== 15000
          )
            issues.push(`Kỳ ${period}: cần chốt hoặc đối chiếu phân bổ nước`);
        }
        for (const inv of monthly) {
          const rent = (inv.items ?? [])
            .filter((i) => i.itemType === InvoiceItemType.RENT)
            .reduce((n, i) => n + Number(i.amount), 0);
          if (
            rent !==
            computeProratedRent(
              Number(c.monthlyRent),
              period,
              c.startDate,
              c.endDate,
              end,
            ).amount
          )
            issues.push(
              `Hóa đơn ${inv.code}: tiền phòng chưa khớp ngày ở; cần đối chiếu`,
            );
        }
        period = nextDay(bounds.end).slice(0, 7);
      }
    }
    if (invoices.some((i) => i.status === InvoiceStatus.DRAFT))
      issues.push('Còn hóa đơn nháp cần kiểm tra và phát hành');
    const totalDebt = invoices.reduce((n, i) => n + i.remainingAmount, 0);
    if (totalDebt > 0) issues.push('Còn công nợ chưa thanh toán');
    if (balances.depositBalance < 0)
      issues.push('Số dư cọc không hợp lệ, cần đối soát');
    const version = hash({
      id,
      status: c.status,
      end,
      events: events.map((e) => Number(e.id)),
      invoices,
      issues,
      missingPeriods,
    });
    const successor = await m.findOne(ContractEntity, {
      where: { parentContractId: id, status: ContractStatus.ACTIVE },
    });
    return {
      renewalTarget: successor
        ? { id: Number(successor.id), code: successor.code }
        : null,
      contractId: id,
      code: c.code,
      roomId: Number(c.roomId),
      status: c.status,
      checkoutDate: end,
      agreedDeposit: Number(c.deposit),
      ...balances,
      totalDebt,
      ready: issues.length === 0,
      issues,
      missingPeriods,
      version,
      invoices,
      events: events.map((e) => ({
        id: Number(e.id),
        kind: e.eventKind,
        reversesEventId: e.reversesEventId ? Number(e.reversesEventId) : null,
        reversedByEventId:
          Number(
            events.find((r) => Number(r.reversesEventId) === Number(e.id))?.id,
          ) || null,
        canReverse:
          [
            ContractStatus.ACTIVE,
            ContractStatus.CLOSING,
            ContractStatus.ENDED,
          ].includes(c.status) &&
          [
            'deposit_received',
            'deposit_applied',
            'deposit_transfer_out',
          ].includes(e.eventKind) &&
          !events.some((r) => Number(r.reversesEventId) === Number(e.id)) &&
          (e.eventKind !== 'deposit_received' ||
            balances.depositBalance >= Number(e.amount)),
        amount: Number(e.amount),
        reference: e.reference,
        note: e.note,
        createdAt: e.createdAt,
      })),
    };
  }
  async prepareInvoices(id: number, actor: number) {
    const preview = await this.preview(id);
    if (
      ![ContractStatus.CLOSING, ContractStatus.ENDED].includes(preview.status)
    )
      throw conflict('Cần ghi trả phòng trước khi lập hóa đơn quyết toán');
    const results: Array<
      { period: string } & Awaited<
        ReturnType<InvoiceService['generateMonthly']>
      >
    > = [];
    for (const period of preview.missingPeriods)
      results.push({
        period,
        ...(await this.invoices.generateMonthly(actor, {
          period,
          contractIds: [id],
        })),
      });
    return { results, preview: await this.preview(id) };
  }
  async applyDeposit(id: number, actor: number, dto: DepositApplicationDto) {
    return this.db.transaction('READ COMMITTED', async (m) => {
      const { contract: c } = await this.locked(m, id);
      const repeat = await this.replay(
        m,
        id,
        dto.idempotencyKey,
        'deposit_applied',
        dto,
      );
      if (repeat.result) return repeat.result;
      if (
        ![
          ContractStatus.ACTIVE,
          ContractStatus.CLOSING,
          ContractStatus.ENDED,
        ].includes(c.status)
      )
        throw conflict('Hợp đồng không cho phép bù nợ bằng cọc');
      const balance = this.balance(await this.events(m, id)).depositBalance;
      const invoice = await m.findOne(InvoiceEntity, {
        where: { id: dto.invoiceId, contractId: id },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !invoice ||
        ![
          InvoiceStatus.UNPAID,
          InvoiceStatus.PARTIALLY_PAID,
          InvoiceStatus.OVERDUE,
        ].includes(invoice.status)
      )
        throw conflict('Hóa đơn không thuộc hợp đồng hoặc chưa thể thu tiền');
      if (
        dto.amount > balance ||
        dto.amount > Number(invoice.totalAmount) - Number(invoice.paidAmount)
      )
        throw conflict('Số bù nợ vượt cọc thực còn giữ hoặc công nợ hóa đơn');
      const payment = await m.save(
        PaymentEntity,
        m.create(PaymentEntity, {
          invoiceId: invoice.id,
          amount: dto.amount,
          method: PaymentMethod.DEPOSIT,
          paidAt: new Date(),
          referenceCode: dto.reference,
          note: dto.note,
          recordedBy: actor,
        }),
      );
      invoice.paidAmount = Number(invoice.paidAmount) + dto.amount;
      invoice.status =
        invoice.paidAmount >= Number(invoice.totalAmount)
          ? InvoiceStatus.PAID
          : InvoiceStatus.PARTIALLY_PAID;
      await m.save(InvoiceEntity, invoice);
      return this.record(
        m,
        id,
        actor,
        'deposit_applied',
        dto,
        repeat.requestHash,
        balance,
        dto.amount,
        {
          paymentId: Number(payment.id),
          invoiceId: Number(invoice.id),
          depositBalance: balance - dto.amount,
        },
        dto.reference,
        Number(invoice.id),
        Number(payment.id),
      );
    });
  }
  private async reverseTransfer(
    m: EntityManager,
    source: ContractEntity,
    original: FinancialEventEntity,
    actor: number,
    dto: FinancialActionDto,
  ) {
    const id = Number(source.id),
      eventId = Number(original.id);
    const repeat = await this.replay(
      m,
      id,
      dto.idempotencyKey,
      'deposit_transfer_out_reversed',
      { ...dto, eventId },
    );
    if (repeat.result) return repeat.result;
    const targetId = Number(original.responseJson.targetContractId),
      targetEventId = Number(original.responseJson.targetEventId);
    if (
      !Number.isSafeInteger(targetId) ||
      targetId <= id ||
      !Number.isSafeInteger(targetEventId)
    )
      throw conflict('Thiếu liên kết giao dịch chuyển cọc, cần đối soát');
    const target = await m.findOne(ContractEntity, {
      where: { id: targetId },
      lock: { mode: 'pessimistic_write' },
    });
    if (
      source.status !== ContractStatus.ENDED ||
      !target ||
      Number(target.parentContractId) !== id ||
      Number(target.roomId) !== Number(source.roomId) ||
      ![
        ContractStatus.ACTIVE,
        ContractStatus.CLOSING,
        ContractStatus.ENDED,
      ].includes(target.status)
    )
      throw conflict(
        'Không đảo chuyển khi một hợp đồng đã quyết toán hoặc liên kết không hợp lệ',
      );
    const received = await m.findOne(FinancialEventEntity, {
      where: { id: targetEventId, contractId: targetId },
    });
    if (
      !received ||
      received.eventKind !== 'deposit_transfer_in' ||
      Number(received.amount) !== Number(original.amount) ||
      Number(received.responseJson.sourceContractId) !== id
    )
      throw conflict('Hai bút toán chuyển cọc không khớp');
    if (
      await m.findOne(FinancialEventEntity, {
        where: [
          { reversesEventId: eventId },
          { reversesEventId: targetEventId },
        ],
      })
    )
      throw conflict('Giao dịch chuyển cọc đã được hoàn tác');
    const oldBalance = this.balance(await this.events(m, id)),
      newBalance = this.balance(await this.events(m, targetId));
    const amount = Number(original.amount);
    if (
      newBalance.depositBalance < amount ||
      newBalance.depositReceived < amount
    )
      throw conflict(
        'Cọc tại hợp đồng nhận đã được sử dụng; đối soát và hoàn tác khoản sử dụng trước',
      );
    const targetKey = 'undo-renewal:' + dto.idempotencyKey;
    if (
      await m.findOne(FinancialEventEntity, {
        where: { contractId: targetId, idempotencyKey: targetKey },
      })
    )
      throw conflict('Mã hoàn tác đã tồn tại tại hợp đồng nhận');
    target.depositReceived = newBalance.depositReceived - amount;
    await m.save(ContractEntity, target);
    const undone = await this.record(
      m,
      targetId,
      actor,
      'deposit_transfer_in_reversed',
      { ...dto, idempotencyKey: targetKey },
      repeat.requestHash,
      newBalance.depositBalance,
      amount,
      {
        sourceContractId: id,
        targetContractId: targetId,
        depositBalance: newBalance.depositBalance - amount,
      },
      'RENEWAL:' + id,
      null,
      null,
      targetEventId,
    );
    return this.record(
      m,
      id,
      actor,
      'deposit_transfer_out_reversed',
      dto,
      repeat.requestHash,
      oldBalance.depositBalance,
      amount,
      {
        sourceContractId: id,
        targetContractId: targetId,
        targetEventId: undone.id,
        depositBalance: oldBalance.depositBalance + amount,
      },
      'RENEWAL:' + targetId,
      null,
      null,
      eventId,
    );
  }
  async reverseDeposit(
    id: number,
    eventId: number,
    actor: number,
    dto: FinancialActionDto,
  ) {
    return this.db.transaction('READ COMMITTED', async (m) => {
      const { contract } = await this.locked(m, id);
      const original = await m.findOne(FinancialEventEntity, {
        where: { id: eventId, contractId: id },
      });
      if (!original)
        throw new AppException(
          ERROR_CODES.PAY_003,
          HttpStatus.NOT_FOUND,
          'Không tìm thấy giao dịch cọc của hợp đồng',
        );
      if (original.eventKind === 'deposit_transfer_out')
        return this.reverseTransfer(m, contract, original, actor, dto);
      const kind =
        original.eventKind === 'deposit_received'
          ? 'deposit_receipt_reversed'
          : 'deposit_application_reversed';
      const repeat = await this.replay(m, id, dto.idempotencyKey, kind, {
        ...dto,
        eventId,
      });
      if (repeat.result) return repeat.result;
      if (
        ![
          ContractStatus.ACTIVE,
          ContractStatus.CLOSING,
          ContractStatus.ENDED,
        ].includes(contract.status)
      )
        throw conflict(
          'Hợp đồng đã quyết toán hoặc không cho phép hoàn tác cọc',
        );
      if (!['deposit_received', 'deposit_applied'].includes(original.eventKind))
        throw conflict(
          'Chỉ hoàn tác nhận cọc hoặc bù nợ từ cọc; không đảo trả phòng/hoàn cọc',
        );
      if (
        await m.findOne(FinancialEventEntity, {
          where: { reversesEventId: eventId },
        })
      )
        throw conflict('Giao dịch cọc đã được hoàn tác');
      const balance = this.balance(await this.events(m, id));
      const amount = Number(original.amount);
      let invoiceId: number | null = null;
      if (original.eventKind === 'deposit_received') {
        if (balance.depositBalance < amount)
          throw conflict('Cọc đã dùng bù nợ; cần hoàn tác khoản bù nợ trước');
        contract.depositReceived = balance.depositReceived - amount;
        await m.save(ContractEntity, contract);
      } else {
        if (!original.invoiceId || !original.paymentId)
          throw conflict('Giao dịch bù cọc thiếu liên kết, cần đối chiếu');
        const invoice = await m.findOne(InvoiceEntity, {
          where: { id: original.invoiceId, contractId: id },
          lock: { mode: 'pessimistic_write' },
        });
        const payment = await m.findOne(PaymentEntity, {
          where: { id: original.paymentId },
          lock: { mode: 'pessimistic_write' },
        });
        if (
          !invoice ||
          !payment ||
          payment.method !== PaymentMethod.DEPOSIT ||
          payment.reversedAt ||
          Number(payment.invoiceId) !== Number(invoice.id) ||
          Number(payment.amount) !== amount ||
          Number(invoice.paidAmount) < amount ||
          [InvoiceStatus.CANCELLED, InvoiceStatus.DRAFT].includes(
            invoice.status,
          )
        )
          throw conflict('Hóa đơn hoặc phiếu bù cọc không khớp, cần đối chiếu');
        invoice.paidAmount = Number(invoice.paidAmount) - amount;
        invoice.status =
          invoice.paidAmount >= Number(invoice.totalAmount)
            ? InvoiceStatus.PAID
            : invoice.dueDate && invoice.dueDate < today()
              ? InvoiceStatus.OVERDUE
              : invoice.paidAmount > 0
                ? InvoiceStatus.PARTIALLY_PAID
                : InvoiceStatus.UNPAID;
        payment.reversedAt = new Date();
        payment.reversalReason = dto.note;
        await m.save(PaymentEntity, payment);
        await m.save(InvoiceEntity, invoice);
        invoiceId = Number(invoice.id);
      }
      return this.record(
        m,
        id,
        actor,
        kind,
        dto,
        repeat.requestHash,
        balance.depositBalance,
        amount,
        {
          contractId: id,
          reversesEventId: eventId,
          invoiceId,
          depositBalance:
            balance.depositBalance +
            (original.eventKind === 'deposit_received' ? -amount : amount),
        },
        original.reference,
        invoiceId,
        null,
        eventId,
      );
    });
  }
  async reversePayment(
    paymentId: number,
    actor: number,
    dto: FinancialActionDto,
  ) {
    const original = await this.db.manager.findOne(PaymentEntity, {
      where: { id: paymentId },
      relations: ['invoice'],
    });
    if (!original)
      throw new AppException(
        ERROR_CODES.PAY_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy khoản thu',
      );
    const id = Number(original.invoice.contractId);
    return this.db.transaction('READ COMMITTED', async (m) => {
      const { contract } = await this.locked(m, id);
      const replay = await this.replay(
        m,
        id,
        dto.idempotencyKey,
        'payment_reversed',
        { ...dto, paymentId },
      );
      if (replay.result) return replay.result;
      if (contract.status === ContractStatus.TERMINATED)
        throw conflict('Hợp đồng đã quyết toán; không hoàn tác khoản thu');
      const invoice = (await m.findOne(InvoiceEntity, {
        where: { id: original.invoiceId },
        lock: { mode: 'pessimistic_write' },
      }))!;
      const payment = (await m.findOne(PaymentEntity, {
        where: { id: paymentId },
        lock: { mode: 'pessimistic_write' },
      }))!;
      if (payment.method === PaymentMethod.DEPOSIT)
        throw conflict(
          'Khoản bù nợ từ cọc cần nghiệp vụ hoàn tác sổ cọc riêng',
        );
      if (payment.reversedAt) throw conflict('Khoản thu đã được hoàn tác');
      if (
        ![
          InvoiceStatus.PAID,
          InvoiceStatus.PARTIALLY_PAID,
          InvoiceStatus.UNPAID,
          InvoiceStatus.OVERDUE,
        ].includes(invoice.status) ||
        Number(invoice.paidAmount) < Number(payment.amount)
      )
        throw conflict('Số liệu hóa đơn không khớp khoản thu, cần đối chiếu');
      const before = Number(invoice.paidAmount);
      invoice.paidAmount = before - Number(payment.amount);
      invoice.status =
        invoice.paidAmount >= Number(invoice.totalAmount)
          ? InvoiceStatus.PAID
          : invoice.dueDate && invoice.dueDate < today()
            ? InvoiceStatus.OVERDUE
            : invoice.paidAmount > 0
              ? InvoiceStatus.PARTIALLY_PAID
              : InvoiceStatus.UNPAID;
      payment.reversedAt = new Date();
      payment.reversalReason = dto.note;
      await m.save(PaymentEntity, payment);
      await m.save(InvoiceEntity, invoice);
      return this.record(
        m,
        id,
        actor,
        'payment_reversed',
        dto,
        replay.requestHash,
        before,
        Number(payment.amount),
        {
          paymentId,
          invoiceId: Number(invoice.id),
          paidAmount: invoice.paidAmount,
          remainingAmount: Number(invoice.totalAmount) - invoice.paidAmount,
          status: invoice.status,
        },
        payment.referenceCode,
        Number(invoice.id),
        paymentId,
      );
    });
  }
  async confirm(id: number, actor: number, dto: ConfirmSettlementDto) {
    return this.db.transaction('READ COMMITTED', async (m) => {
      const { contract: c } = await this.locked(m, id);
      const repeat = await this.replay(
        m,
        id,
        dto.idempotencyKey,
        'settlement_confirmed',
        dto,
      );
      if (repeat.result) return repeat.result;
      await m.find(InvoiceEntity, {
        where: { contractId: id },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const preview = await this.preview(id, m);
      if (preview.version !== dto.expectedVersion)
        throw conflict('Số liệu đã thay đổi; xem trước quyết toán lại');
      if (!preview.ready) throw conflict(preview.issues.join('; '));
      const refund = preview.depositBalance;
      if (refund > 0 && !dto.refundReference?.trim())
        throw conflict('Cần mã chứng từ xác nhận đã hoàn số cọc còn giữ');
      c.status = ContractStatus.TERMINATED;
      c.depositRefund = preview.depositRefunded + refund;
      c.terminationNote = dto.note;
      await m.save(ContractEntity, c);
      return this.record(
        m,
        id,
        actor,
        'settlement_confirmed',
        dto,
        repeat.requestHash,
        refund,
        refund,
        {
          contractId: id,
          status: c.status,
          depositRefund: refund,
          depositBalance: 0,
        },
        dto.refundReference?.trim() ?? null,
      );
    });
  }
}
