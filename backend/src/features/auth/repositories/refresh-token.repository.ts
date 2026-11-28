import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { RefreshTokenEntity } from '../entities/refresh-token.entity';

@Injectable()
export class RefreshTokenRepository {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private readonly repo: Repository<RefreshTokenEntity>,
  ) {}

  create(data: Partial<RefreshTokenEntity>): RefreshTokenEntity {
    return this.repo.create(data);
  }

  save(entity: RefreshTokenEntity): Promise<RefreshTokenEntity> {
    return this.repo.save(entity);
  }

  findByTokenHash(tokenHash: string): Promise<RefreshTokenEntity | null> {
    return this.repo.findOne({
      where: { tokenHash },
      relations: ['user', 'user.role'],
    });
  }

  findActiveByUser(userId: number): Promise<RefreshTokenEntity[]> {
    return this.repo.find({
      where: {
        userId,
        isRevoked: false,
        expiresAt: MoreThan(new Date()),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async revokeById(id: number, userId: number): Promise<boolean> {
    const result = await this.repo.update(
      { id, userId, isRevoked: false },
      { isRevoked: true },
    );
    return (result.affected ?? 0) > 0;
  }

  async revokeByTokenHash(tokenHash: string): Promise<void> {
    await this.repo.update({ tokenHash }, { isRevoked: true });
  }

  async revokeAllForUser(userId: number): Promise<void> {
    await this.repo.update({ userId, isRevoked: false }, { isRevoked: true });
  }
}
