import { CorrectHandoverDto } from '../dto/billing.dto';
import { FinancialEventEntity } from '../entities/financial-event.entity';
import { ContractStatus } from '../../../shared/enums';
import { createHash } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, EntityManager, In } from 'typeorm';
import { RoomEntity } from '../../room/entities/room.entity';
import { ContractEntity } from '../../contract/entities/contract.entity';
import { MeterEventEntity } from '../../contract/entities/meter-event.entity';
import { AppException } from '../../../shared/exceptions/app.exception';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { RoomMonthRepository } from '../repositories/room-month.repository';
import {
  allocateRoomWater,
  nextDay,
  periodBounds,
} from './room-month-calculation';
export interface RoomMonthPreview {
  id: number | null;
  roomId: number;
  roomCode: string;
  period: string;
  version: string;
  totalAmount: number;
  status: string;
  ready: boolean;
  corrections?: Array<{
    id: number;
    note: string;
    createdAt: Date;
    boundaryDate: unknown;
    readingBefore: unknown;
    readingAfter: unknown;
  }>;
  issues: string[];
  allocations: Array<{
    contractId: number;
    occupiedDays: number;
    amount: number;
    segmentStart: string;
    segmentEnd: string;
    electricOld: number | null;
    electricNew: number | null;
  }>;
}
const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date(),
  );
const conflict = (message: string) =>
  new AppException(ERROR_CODES.INV_005, HttpStatus.CONFLICT, message);
@Injectable()
export class RoomMonthService {
  constructor(
    private readonly db: DataSource,
    private readonly repo: RoomMonthRepository,
  ) {}
  async preview(
    roomId: number,
    period: string,
    m: EntityManager = this.db.manager,
  ): Promise<RoomMonthPreview> {
    const bounds = periodBounds(period);
    const room = await m.findOne(RoomEntity, { where: { id: roomId } });
    if (!room)
      throw new AppException(
        ERROR_CODES.ROOM_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy phòng',
      );
    const charge = await this.repo.charge(m, roomId, period);
    if (charge)
      return {
        ...charge,
        id: Number(charge.id),
        roomId: Number(charge.roomId),
        totalAmount: Number(charge.totalAmount),
        roomCode: room.code,
        ready: true,
        issues: [],
        corrections: (
          await m.find(FinancialEventEntity, {
            where: {
              eventKind: 'room_month_corrected',
              contractId: In(
                (await this.repo.allocations(m, charge.id)).map(
                  (a) => a.contractId,
                ),
              ),
            },
            order: { id: 'ASC' },
          })
        )
          .filter((e) => Number(e.responseJson.chargeId) === Number(charge.id))
          .map((e) => ({
            id: Number(e.id),
            note: e.note,
            createdAt: e.createdAt,
            boundaryDate: e.responseJson.boundaryDate,
            readingBefore: e.responseJson.readingBefore,
            readingAfter: e.responseJson.readingAfter,
          })),
        allocations: (await this.repo.allocations(m, charge.id)).map((a) => ({
          ...a,
          id: Number(a.id),
          contractId: Number(a.contractId),
          amount: Number(a.amount),
        })),
      };
    const contracts = await this.repo.contracts(
      m,
      roomId,
      bounds.start,
      bounds.end,
    );
    const spans = contracts
      .map((c) => ({
        contractId: Number(c.id),
        start: c.startDate,
        end: [c.endDate, c.terminatedAt]
          .filter((v): v is string => Boolean(v))
          .sort()[0],
      }))
      .filter((c) => c.end >= bounds.start);
    let water: ReturnType<typeof allocateRoomWater>;
    try {
      water = allocateRoomWater(period, spans);
    } catch (e) {
      throw conflict(e instanceof Error ? e.message : 'Ngày ở không hợp lệ');
    }
    const points = await this.repo.points(m, roomId);
    const issues: string[] = [];
    if (bounds.end >= today()) issues.push('Chỉ chốt sau khi tháng kết thúc');
    if (!water.length)
      issues.push('Phòng không có ngày ở trong kỳ; không thu tiền nước');
    if ((await this.repo.bills(m, roomId, period)).length)
      issues.push(
        'Đã có hóa đơn trong kỳ; cần đối chiếu các hóa đơn cũ trước khi chốt phân bổ',
      );
    const allocations = water.map((w) => {
      const c = contracts.find((c) => Number(c.id) === w.contractId)!;
      const span = spans.find((s) => s.contractId === w.contractId)!;
      const segmentStart =
          span.start > bounds.start ? span.start : bounds.start,
        segmentEnd = span.end < bounds.end ? span.end : bounds.end;
      const reading = (day: string): number | null => {
        const values = points
          .filter((p) => p.day === day)
          .map((p) => Number(p.value));
        if (day === c.startDate && c.electricStartReading !== null)
          values.push(Number(c.electricStartReading));
        const unique = [...new Set(values)];
        return unique.length === 1 ? unique[0] : null;
      };
      const electricOld = reading(segmentStart),
        electricNew = reading(nextDay(segmentEnd));
      if (
        electricOld === null ||
        electricNew === null ||
        electricNew < electricOld
      )
        issues.push(
          `Hợp đồng ${c.code}: thiếu hoặc mâu thuẫn chỉ số điện đầu/cuối đoạn`,
        );
      return { ...w, segmentStart, segmentEnd, electricOld, electricNew };
    });
    const version = createHash('sha256')
      .update(JSON.stringify({ roomId, period, allocations }))
      .digest('hex');
    return {
      id: null,
      roomId,
      roomCode: room.code,
      period,
      version,
      totalAmount: water.length ? 15000 : 0,
      status: 'draft',
      ready: issues.length === 0,
      issues,
      allocations,
    };
  }
  async finalize(
    actor: number,
    roomId: number,
    period: string,
    expectedVersion: string,
  ) {
    return this.db.transaction(async (m) => {
      await m.findOne(RoomEntity, {
        where: { id: roomId },
        lock: { mode: 'pessimistic_write' },
      });
      const preview = await this.preview(roomId, period, m);
      if (preview.version !== expectedVersion)
        throw conflict('Dữ liệu đã thay đổi; xem trước lại trước khi chốt');
      if (preview.id) return preview;
      if (!preview.ready) throw conflict(preview.issues.join('; '));
      await this.repo.save(
        m,
        roomId,
        period,
        expectedVersion,
        actor,
        preview.allocations.map((a) => ({
          ...a,
          electricOld: a.electricOld!,
          electricNew: a.electricNew!,
        })),
      );
      return this.preview(roomId, period, m);
    });
  }
  async correctHandover(actor: number, dto: CorrectHandoverDto) {
    return this.db.transaction('READ COMMITTED', async (m) => {
      const room = await m.findOne(RoomEntity, {
        where: { id: dto.roomId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!room) throw conflict('Không tìm thấy phòng');
      const requestHash = createHash('sha256')
        .update(
          JSON.stringify({
            roomId: dto.roomId,
            period: dto.period,
            expectedVersion: dto.expectedVersion,
            outgoingContractId: dto.outgoingContractId,
            readingValue: dto.readingValue,
            note: dto.note,
            idempotencyKey: dto.idempotencyKey,
          }),
        )
        .digest('hex');
      const previous = await m.findOne(FinancialEventEntity, {
        where: {
          contractId: dto.outgoingContractId,
          idempotencyKey: dto.idempotencyKey,
        },
      });
      if (previous) {
        if (
          previous.eventKind !== 'room_month_corrected' ||
          previous.requestHash !== requestHash
        )
          throw conflict('Mã thao tác đã được dùng cho nội dung khác');
        return { id: Number(previous.id), ...previous.responseJson };
      }
      const charge = await this.repo.charge(m, dto.roomId, dto.period);
      if (
        !charge ||
        charge.status !== 'finalized' ||
        charge.version !== dto.expectedVersion
      )
        throw conflict('Kỳ chưa chốt hoặc đã thay đổi; xem trước lại');
      const allocations = (await this.repo.allocations(m, charge.id)).sort(
        (a, b) => a.segmentStart.localeCompare(b.segmentStart),
      );
      const index = allocations.findIndex(
        (a) => Number(a.contractId) === dto.outgoingContractId,
      );
      const outgoing = allocations[index],
        incoming = allocations[index + 1];
      if (
        !outgoing ||
        !incoming ||
        nextDay(outgoing.segmentEnd) !== incoming.segmentStart ||
        Number(outgoing.electricNew) !== Number(incoming.electricOld)
      )
        throw conflict(
          'Chỉ điều chỉnh mốc bàn giao liên tục giữa hai hợp đồng trong cùng kỳ',
        );
      if (
        dto.readingValue < Number(outgoing.electricOld) ||
        dto.readingValue > Number(incoming.electricNew) ||
        dto.readingValue === Number(outgoing.electricNew)
      )
        throw conflict(
          'Chỉ số mới phải khác chỉ số cũ và nằm giữa hai mốc ngoài',
        );
      const contracts = await m.find(ContractEntity, {
        where: { id: In(allocations.map((a) => a.contractId)) },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      if (contracts.some((c) => c.status === ContractStatus.TERMINATED))
        throw conflict('Có hợp đồng đã quyết toán, cần đối soát riêng');
      if ((await this.repo.bills(m, dto.roomId, dto.period)).length)
        throw conflict(
          'Cần hủy các hóa đơn chưa thu của kỳ trước khi điều chỉnh; không sửa hóa đơn đã phát hành',
        );
      const after = allocations.map((a) => ({
        ...a,
        electricOld:
          a.id === incoming.id ? dto.readingValue : Number(a.electricOld),
        electricNew:
          a.id === outgoing.id ? dto.readingValue : Number(a.electricNew),
      }));
      const version = createHash('sha256')
        .update(
          JSON.stringify({ previous: charge.version, requestHash, after }),
        )
        .digest('hex');
      await this.repo.correctHandover(
        m,
        charge.id,
        outgoing.id,
        incoming.id,
        dto.readingValue,
        version,
      );
      const last = await m.findOne(FinancialEventEntity, {
        where: { contractId: dto.outgoingContractId },
        order: { id: 'DESC' },
      });
      const balance = Number(last?.balanceAfter ?? 0);
      const result = {
        chargeId: Number(charge.id),
        roomId: dto.roomId,
        period: dto.period,
        version,
        boundaryDate: incoming.segmentStart,
        readingBefore: Number(outgoing.electricNew),
        readingAfter: dto.readingValue,
        before: allocations,
        after,
      };
      const event = await m.save(
        FinancialEventEntity,
        m.create(FinancialEventEntity, {
          contractId: dto.outgoingContractId,
          eventKind: 'room_month_corrected',
          amount: 0,
          balanceBefore: balance,
          balanceAfter: balance,
          idempotencyKey: dto.idempotencyKey,
          requestHash,
          note: dto.note,
          actorId: actor,
          responseJson: result,
        }),
      );
      return { id: Number(event.id), ...result };
    });
  }
  async recordBoundary(
    actor: number,
    contractId: number,
    day: string,
    value: number,
  ) {
    const original = await this.db.manager.findOne(ContractEntity, {
      where: { id: contractId },
    });
    if (!original)
      throw new AppException(
        ERROR_CODES.CON_001,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy hợp đồng',
      );
    return this.db.transaction(async (m) => {
      await m.findOne(RoomEntity, {
        where: { id: original.roomId },
        lock: { mode: 'pessimistic_write' },
      });
      const c = (await m.findOne(ContractEntity, {
        where: { id: contractId },
      }))!;
      const end = [c.endDate, c.terminatedAt]
        .filter((v): v is string => Boolean(v))
        .sort()[0];
      if (
        c.status === ContractStatus.PLANNED ||
        day < c.startDate ||
        day > nextDay(end) ||
        day > today()
      )
        throw conflict('Mốc điện phải thuộc đoạn sử dụng và không ở tương lai');
      const points = await this.repo.points(m, c.roomId);
      if (
        c.electricStartReading === null ||
        value < Number(c.electricStartReading) ||
        (day === c.startDate && value !== Number(c.electricStartReading)) ||
        points.some((p) =>
          p.day < day
            ? value < Number(p.value)
            : p.day > day
              ? value > Number(p.value)
              : value !== Number(p.value),
        )
      )
        throw conflict('Chỉ số không khớp các mốc điện đã ghi');
      const existing = await m.findOne(MeterEventEntity, {
        where: {
          roomId: c.roomId,
          readingAt: new Date(day + 'T00:00:00+07:00'),
        },
      });
      if (existing) return existing;
      if (await this.repo.finalizedAt(m, c.roomId, day))
        throw conflict('Kỳ đã chốt; không thêm hoặc sửa mốc điện');
      return m.save(
        MeterEventEntity,
        m.create(MeterEventEntity, {
          roomId: c.roomId,
          contractId: c.id,
          readingAt: new Date(day + 'T00:00:00+07:00'),
          readingValue: value,
          eventType: 'monthly',
          recordedBy: actor,
        }),
      );
    });
  }
}
