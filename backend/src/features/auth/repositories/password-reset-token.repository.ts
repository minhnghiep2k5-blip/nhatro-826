import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PasswordResetTokenEntity } from '../entities/password-reset-token.entity';

@Injectable()
export class PasswordResetTokenRepository {
  constructor(
    @InjectRepository(PasswordResetTokenEntity)
    private readonly repo: Repository<PasswordResetTokenEntity>,
  ) {}

  create(data: Partial<PasswordResetTokenEntity>): PasswordResetTokenEntity {
    return this.repo.create(data);
  }

  save(entity: PasswordResetTokenEntity): Promise<PasswordResetTokenEntity> {
    return this.repo.save(entity);
  }

  findByTokenHash(tokenHash: string): Promise<PasswordResetTokenEntity | null> {
    return this.repo.findOne({ where: { tokenHash }, relations: ['user'] });
  }
}
