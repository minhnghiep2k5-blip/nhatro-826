import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, LessThan, Not, Repository } from 'typeorm';
import { RoomEntity } from '../../room/entities/room.entity';
import { InvoiceEntity } from '../entities/invoice.entity';
import { InvoiceStatus } from '../../../shared/enums';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { AppException } from '../../../shared/exceptions/app.exception';
import { ContractService } from '../../contract/services/contract.service';
import { BulkMeterReadingsDto } from '../dto/billing.dto';
import { MeterReadingEntity } from '../entities/meter-reading.entity';

@Injectable()
export class MeterReadingService {
  constructor(
    @InjectRepository(MeterReadingEntity)
    private readonly meterRepo: Repository<MeterReadingEntity>,
    private readonly contractService: ContractService,
    private readonly dataSource: DataSource,
  ) {}

  async getPeriodGrid(period: string) {
    const activeContracts =
      await this.contractService.findBillableContracts(period);
    const currentReadings = await this.meterRepo.find({ where: { period } });
    const currentByRoom = new Map(
      currentReadings.map((r) => [Number(r.roomId), r]),
    );

    const rows: Array<{
      id: number | null;
      roomId: number;
      roomCode: string;
      roomName: string;
      contractId: number;
      period: string;
      electricOld: number;
      electricNew: number;
      waterOld: number;
      waterNew: number;
      readingDate: string | null;
      recorded: boolean;
    }> = [];
    for (const c of activeContracts) {
      const roomId = Number(c.roomId);
      const existing = currentByRoom.get(roomId);
      if (c.electricStartReading === null) {
        throw new AppException(
          ERROR_CODES.MTR_003,
          HttpStatus.CONFLICT,
          'Hợp đồng chưa có chỉ số điện bàn giao',
        );
      }
      let electricOld = c.electricStartReading;
      let waterOld = c.waterStartReading;

      if (existing) {
        electricOld = existing.electricOld;
        waterOld = existing.waterOld;
      } else {
        const prev = await this.meterRepo
          .createQueryBuilder('m')
          .where('m.roomId = :roomId', { roomId })
          .andWhere('m.period < :period', { period })
          .orderBy('m.period', 'DESC')
          .getOne();
        if (prev) {
          electricOld = prev.electricNew;
          waterOld = prev.waterNew;
        }
      }

      rows.push({
        id: existing ? Number(existing.id) : null,
        roomId,
        roomCode: c.room?.code ?? '',
        roomName: c.room?.name ?? '',
        contractId: Number(c.id),
        period,
        electricOld,
        electricNew: existing ? existing.electricNew : electricOld,
        waterOld,
        waterNew: existing ? existing.waterNew : waterOld,
        readingDate: existing?.readingDate ?? null,
        recorded: Boolean(existing),
      });
    }

    return rows;
  }

  async bulkUpsert(adminId: number, dto: BulkMeterReadingsDto) {
    const activeContracts = await this.contractService.findBillableContracts(
      dto.period,
    );
    const contractByRoom = new Map(
      activeContracts.map((c) => [Number(c.roomId), c]),
    );

    const saved = await this.dataSource.transaction(async (manager) => {
      const saved: MeterReadingEntity[] = [];
      for (const row of [...dto.readings].sort((a, b) => a.roomId - b.roomId)) {
        await manager.findOne(RoomEntity, {
          where: { id: row.roomId },
          lock: { mode: 'pessimistic_write' },
        });
        const closed: unknown = await manager.query(
          "SELECT id FROM room_month_charges WHERE room_id=? AND period=? AND status='finalized' LIMIT 1",
          [row.roomId, dto.period],
        );
        if ((closed as unknown[]).length)
          throw new AppException(
            ERROR_CODES.MTR_002,
            HttpStatus.CONFLICT,
            'Kỳ đã chốt phân bổ; không sửa chỉ số',
          );
        if (
          activeContracts.filter((c) => Number(c.roomId) === row.roomId)
            .length > 1
        )
          throw new AppException(
            ERROR_CODES.MTR_003,
            HttpStatus.CONFLICT,
            'Kỳ có nhiều hợp đồng, cần chỉ số bàn giao riêng',
          );
        const contract = contractByRoom.get(row.roomId);
        if (!contract) {
          throw new AppException(
            ERROR_CODES.MTR_003,
            HttpStatus.BAD_REQUEST,
            `Phòng #${row.roomId} không có hợp đồng hiệu lực trong kỳ ${dto.period}`,
          );
        }

        const lockedInvoice = await manager.findOne(InvoiceEntity, {
          where: {
            roomId: row.roomId,
            period: dto.period,
            status: Not(InvoiceStatus.CANCELLED),
          },
        });
        if (lockedInvoice)
          throw new AppException(
            ERROR_CODES.MTR_002,
            HttpStatus.CONFLICT,
            'Chỉ số đã dùng lập hóa đơn; hủy hóa đơn chưa thu trước khi sửa',
          );
        const existing = await manager.findOne(MeterReadingEntity, {
          where: { roomId: row.roomId, period: dto.period },
        });

        const previous =
          !existing && row.waterOld === undefined
            ? await manager.findOne(MeterReadingEntity, {
                where: { roomId: row.roomId, period: LessThan(dto.period) },
                order: { period: 'DESC' },
              })
            : null;
        const waterOld =
          row.waterOld ??
          existing?.waterOld ??
          previous?.waterNew ??
          contract.waterStartReading;
        const waterNew = row.waterNew ?? existing?.waterNew ?? waterOld;
        if (row.electricNew < row.electricOld || waterNew < waterOld) {
          throw new AppException(
            ERROR_CODES.MTR_001,
            HttpStatus.BAD_REQUEST,
            `Chỉ số mới không được nhỏ hơn chỉ số cũ (Phòng #${row.roomId})`,
          );
        }

        if (existing) {
          existing.electricOld = row.electricOld;
          existing.electricNew = row.electricNew;
          existing.waterOld = waterOld;
          existing.waterNew = waterNew;
          existing.readingDate = dto.readingDate;
          existing.recordedBy = adminId;
          saved.push(await manager.save(MeterReadingEntity, existing));
        } else {
          const created = manager.create(MeterReadingEntity, {
            roomId: row.roomId,
            contractId: contract.id,
            period: dto.period,
            electricOld: row.electricOld,
            electricNew: row.electricNew,
            waterOld,
            waterNew,
            readingDate: dto.readingDate,
            recordedBy: adminId,
          });
          saved.push(await manager.save(MeterReadingEntity, created));
        }
      }

      return saved;
    });
    return saved.map((m) => ({
      id: Number(m.id),
      roomId: Number(m.roomId),
      period: m.period,
      electricOld: m.electricOld,
      electricNew: m.electricNew,
      waterOld: m.waterOld,
      waterNew: m.waterNew,
      readingDate: m.readingDate,
    }));
  }

  async findForTenant(tenantId: number) {
    const contracts = await this.contractService.findMyContracts(tenantId);
    const contractIds = contracts.map((c) => c.id);
    if (!contractIds.length) return [];

    const rows = await this.meterRepo
      .createQueryBuilder('m')
      .leftJoinAndSelect('m.room', 'room')
      .where('m.contractId IN (:...ids)', { ids: contractIds })
      .orderBy('m.period', 'DESC')
      .getMany();

    return rows.map((m) => ({
      id: Number(m.id),
      roomCode: m.room?.code ?? '',
      period: m.period,
      electricOld: m.electricOld,
      electricNew: m.electricNew,
      electricUsed: m.electricNew - m.electricOld,
      waterOld: m.waterOld,
      waterNew: m.waterNew,
      waterUsed: m.waterNew - m.waterOld,
      readingDate: m.readingDate,
    }));
  }
}
