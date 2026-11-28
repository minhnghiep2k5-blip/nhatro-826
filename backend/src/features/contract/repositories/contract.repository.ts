import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContractStatus } from '../../../shared/enums';
import { QueryContractsDto } from '../dto/contract.dto';
import { ContractEntity } from '../entities/contract.entity';

@Injectable()
export class ContractRepository {
  constructor(
    @InjectRepository(ContractEntity)
    private readonly repo: Repository<ContractEntity>,
  ) {}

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
