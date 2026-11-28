import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { SettingEntity } from '../entities/setting.entity';

@Injectable()
export class SettingRepository {
  constructor(
    @InjectRepository(SettingEntity)
    private readonly repo: Repository<SettingEntity>,
  ) {}

  findAll(): Promise<SettingEntity[]> {
    return this.repo.find({ order: { key: 'ASC' } });
  }

  findByKeys(keys: string[]): Promise<SettingEntity[]> {
    return this.repo.find({ where: { key: In(keys) } });
  }

  async upsertMany(entries: Array<{ key: string; value: string | null }>) {
    for (const entry of entries) {
      const existing = await this.repo.findOne({ where: { key: entry.key } });
      if (existing) {
        existing.value = entry.value;
        await this.repo.save(existing);
      } else {
        const created = this.repo.create({
          key: entry.key,
          value: entry.value,
        });
        await this.repo.save(created);
      }
    }
  }
}
