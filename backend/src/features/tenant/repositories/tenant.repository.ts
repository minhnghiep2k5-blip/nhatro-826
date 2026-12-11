import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { QueryTenantsDto } from '../dto/tenant.dto';
import { TenantEntity } from '../entities/tenant.entity';

@Injectable()
export class TenantRepository {
  constructor(
    @InjectRepository(TenantEntity)
    private readonly repo: Repository<TenantEntity>,
  ) {}

  findById(id: number): Promise<TenantEntity | null> {
    return this.repo.findOne({ where: { id, isActive: true } });
  }

  findByIds(ids: number[]): Promise<TenantEntity[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.repo.find({ where: { id: In(ids), isActive: true } });
  }

  findByIdCardNumber(idCardNumber: string): Promise<TenantEntity | null> {
    return this.repo.findOne({ where: { idCardNumber } });
  }

  findByUserId(userId: number): Promise<TenantEntity | null> {
    return this.repo.findOne({ where: { userId, isActive: true } });
  }

  create(data: Partial<TenantEntity>): TenantEntity {
    return this.repo.create(data);
  }

  save(entity: TenantEntity): Promise<TenantEntity> {
    return this.repo.save(entity);
  }

  async findAllAdmin(
    query: QueryTenantsDto,
  ): Promise<[TenantEntity[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.repo
      .createQueryBuilder('t')
      .where('t.isActive = :active', { active: true })
      .orderBy('t.createdAt', 'DESC');

    if (query.keyword?.trim()) {
      const kw = `%${query.keyword.trim()}%`;
      qb.andWhere(
        '(t.fullName LIKE :kw OR t.phone LIKE :kw OR t.idCardNumber LIKE :kw)',
        { kw },
      );
    }

    qb.skip((page - 1) * limit).take(limit);
    return qb.getManyAndCount();
  }

  async hasContracts(tenantId: number): Promise<boolean> {
    const rows: unknown = await this.repo.manager.query(
      `SELECT EXISTS(SELECT 1 FROM contract_tenants WHERE tenant_id = ?) AS hasContracts`,
      [tenantId],
    );
    return Boolean(
      Number((rows as Array<{ hasContracts: number }>)[0]?.hasContracts ?? 0),
    );
  }

  async findAccountForLink(id: number) {
    const rows: unknown = await this.repo.manager.query(
      `SELECT u.id, u.is_active AS isActive, r.name AS role
       FROM users u INNER JOIN roles r ON r.id = u.role_id WHERE u.id = ? LIMIT 1`,
      [id],
    );
    return (
      (rows as Array<{ id: number; isActive: number; role: string }>)[0] ?? null
    );
  }

  async findUserIdByEmail(email: string): Promise<number | null> {
    const rows: unknown = await this.repo.manager.query(
      `SELECT id FROM users WHERE email = ? LIMIT 1`,
      [email.trim().toLowerCase()],
    );
    const match = (rows as Array<{ id: number | string }>)[0];
    return match ? Number(match.id) : null;
  }
}
