import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { HttpStatus } from '@nestjs/common';
import { AppException } from '../../../shared/exceptions/app.exception';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { ContractStatus } from '../../../shared/enums';
import { QueryContractsDto } from '../dto/contract.dto';
import { ContractEntity } from '../entities/contract.entity';

@Injectable()
export class ContractRepository {
  constructor(
    @InjectRepository(ContractEntity)
    private readonly repo: Repository<ContractEntity>,
  ) {}

  async assertOpenTimeline(
    manager: EntityManager,
    roomId: number,
    fromDate: string,
  ) {
    const raw: unknown = await manager.query(
      "SELECT id FROM room_month_charges WHERE room_id=? AND period>=? AND status='finalized' LIMIT 1",
      [roomId, fromDate.slice(0, 7)],
    );
    if ((raw as unknown[]).length)
      throw new AppException(
        ERROR_CODES.CON_005,
        HttpStatus.CONFLICT,
        'Kỳ đã chốt phân bổ nước/điện; không thay đổi ngày ở đã chốt',
      );
  }

  findRenewalOverlap(
    manager: EntityManager,
    roomId: number,
    excludedId: number,
    start: string,
    end: string,
  ) {
    return manager
      .getRepository(ContractEntity)
      .createQueryBuilder('c')
      .where('c.room_id = :roomId AND c.id <> :excludedId', {
        roomId,
        excludedId,
      })
      .andWhere(
        "c.status IN ('active','planned','ended','terminated','closing')",
      )
      .andWhere(
        'c.start_date <= :end AND LEAST(c.end_date, COALESCE(c.terminated_at,c.end_date)) >= :start',
        { start, end },
      )
      .getOne();
  }

  async recordHandover(
    manager: EntityManager,
    old: ContractEntity,
    next: ContractEntity,
    value: number,
    actor: number,
  ) {
    const at = next.startDate + ' 00:00:00';
    const raw: unknown = await manager.query(
      `
      SELECT DATE_FORMAT(reading_at,'%Y-%m-%d %H:%i:%s') AS reading_at, reading_value
      FROM meter_events WHERE room_id=?
      UNION ALL
      SELECT CONCAT(reading_date,' 23:59:59') AS reading_at, electric_new AS reading_value
      FROM meter_readings WHERE room_id=?`,
      [old.roomId, old.roomId],
    );
    const rows = raw as Array<{ reading_at: string; reading_value: string }>;
    if (
      old.electricStartReading === null ||
      value < Number(old.electricStartReading) ||
      rows.some((r) =>
        r.reading_at < at
          ? value < Number(r.reading_value)
          : value > Number(r.reading_value),
      )
    )
      throw new AppException(
        ERROR_CODES.CON_003,
        HttpStatus.BAD_REQUEST,
        'Chỉ số bàn giao không khớp thứ tự chỉ số điện đã ghi',
      );
    if (rows.some((r) => r.reading_at === at))
      throw new AppException(
        ERROR_CODES.CON_005,
        HttpStatus.CONFLICT,
        'Mốc bàn giao đã tồn tại, cần đối chiếu trước khi kích hoạt',
      );
    await manager.query(
      "INSERT INTO meter_events(room_id,contract_id,reading_at,reading_value,event_type,recorded_by) VALUES (?,?,?,?,'handover',?)",
      [old.roomId, next.id, at, value, actor],
    );
  }

  findById(id: number): Promise<ContractEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: [
        'room',
        'contractTenants',
        'contractTenants.tenant',
        'contractServices',
      ],
    });
  }

  findActiveContracts(): Promise<ContractEntity[]> {
    return this.repo.find({
      where: { status: ContractStatus.ACTIVE },
      relations: [
        'room',
        'contractTenants',
        'contractTenants.tenant',
        'contractServices',
      ],
      order: { roomId: 'ASC' },
    });
  }

  findBillableContracts(period: string): Promise<ContractEntity[]> {
    const [year, month] = period.split('-').map(Number);
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.room', 'room')
      .leftJoinAndSelect('c.contractServices', 'services')
      .where('c.status IN (:...statuses)', {
        statuses: [
          ContractStatus.ACTIVE,
          ContractStatus.CLOSING,
          ContractStatus.ENDED,
          ContractStatus.TERMINATED,
        ],
      })
      .andWhere('c.startDate <= :last', { last: `${period}-${last}` })
      .andWhere('c.endDate >= :first', { first: `${period}-01` })
      .andWhere('(c.terminatedAt IS NULL OR c.terminatedAt >= :first)', {
        first: `${period}-01`,
      })
      .orderBy('c.roomId', 'ASC')
      .addOrderBy('c.id', 'ASC')
      .getMany();
  }

  async findForTenant(tenantId: number): Promise<ContractEntity[]> {
    return this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.room', 'room')
      .innerJoinAndSelect('c.contractTenants', 'ct')
      .leftJoinAndSelect('ct.tenant', 'tenant')
      .where('ct.tenantId = :tenantId', { tenantId })
      .orderBy('c.createdAt', 'DESC')
      .getMany();
  }

  async findAllAdmin(
    query: QueryContractsDto,
  ): Promise<[ContractEntity[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.room', 'room')
      .leftJoinAndSelect('c.contractTenants', 'ct')
      .leftJoinAndSelect('ct.tenant', 'tenant')
      .orderBy('c.createdAt', 'DESC');

    if (query.status) {
      qb.andWhere('c.status = :status', { status: query.status });
    }
    if (query.room_id) {
      qb.andWhere('c.roomId = :roomId', { roomId: query.room_id });
    }
    if (query.tenant_id) {
      qb.andWhere('ct.tenantId = :tenantId', { tenantId: query.tenant_id });
    }
    if (query.expiring) {
      qb.andWhere('c.status = :activeStatus', {
        activeStatus: ContractStatus.ACTIVE,
      }).andWhere('c.endDate <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)');
    }
    if (query.keyword?.trim()) {
      const kw = `%${query.keyword.trim()}%`;
      qb.andWhere(
        '(c.code LIKE :kw OR room.code LIKE :kw OR tenant.fullName LIKE :kw)',
        { kw },
      );
    }

    qb.skip((page - 1) * limit).take(limit);
    return qb.getManyAndCount();
  }

  save(entity: ContractEntity): Promise<ContractEntity> {
    return this.repo.save(entity);
  }
}
