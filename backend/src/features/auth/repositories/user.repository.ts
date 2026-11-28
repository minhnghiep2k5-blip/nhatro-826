import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { QueryUsersDto } from '../dto/update-profile.dto';

export interface UserTenantSummary {
  isTenant: boolean;
  tenantId: number | null;
}

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  findById(id: number): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { id }, relations: ['role'] });
  }

  findByEmail(email: string): Promise<UserEntity | null> {
    return this.repo.findOne({
      where: { email: email.toLowerCase() },
      relations: ['role'],
    });
  }

  findByPhone(phone: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { phone } });
  }

  create(data: Partial<UserEntity>): UserEntity {
    return this.repo.create(data);
  }

  save(user: UserEntity): Promise<UserEntity> {
    return this.repo.save(user);
  }

  async findAllAdmin(query: QueryUsersDto): Promise<[UserEntity[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.repo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .orderBy('user.createdAt', 'DESC');

    if (query.keyword) {
      const kw = `%${query.keyword.trim()}%`;
      qb.andWhere(
        '(user.fullName LIKE :kw OR user.email LIKE :kw OR user.phone LIKE :kw)',
        { kw },
      );
    }

    if (query.role) {
      qb.andWhere('role.name = :role', { role: query.role });
    }

    if (query.is_active !== undefined) {
      qb.andWhere('user.isActive = :isActive', { isActive: query.is_active });
    }

    qb.skip((page - 1) * limit).take(limit);
    return qb.getManyAndCount();
  }

  async getTenantStatusForUser(userId: number): Promise<UserTenantSummary> {
    const rows: unknown = await this.repo.manager.query(
      `
      SELECT t.id AS tenantId,
             EXISTS (
               SELECT 1
               FROM contract_tenants ct
               INNER JOIN contracts c ON c.id = ct.contract_id
               WHERE ct.tenant_id = t.id
                 AND ct.left_at IS NULL
                 AND c.status = 'active'
             ) AS hasActiveContract
      FROM tenants t
      WHERE t.user_id = ? AND t.is_active = TRUE
      LIMIT 1
      `,
      [userId],
    );

    const match = (
      rows as Array<{ tenantId: number | string; hasActiveContract: number }>
    )[0];
    if (!match) {
      return { isTenant: false, tenantId: null };
    }
    return {
      isTenant: Boolean(Number(match.hasActiveContract)),
      tenantId: Number(match.tenantId),
    };
  }

  async findAdminUserIds(): Promise<number[]> {
    const users = await this.repo
      .createQueryBuilder('user')
      .innerJoin('user.role', 'role')
      .select('user.id', 'id')
      .where('role.name = :role', { role: 'admin' })
      .andWhere('user.isActive = :active', { active: true })
      .getRawMany<{ id: string | number }>();
    return users.map((u) => Number(u.id));
  }
}
