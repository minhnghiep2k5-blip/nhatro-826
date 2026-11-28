import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AmenityEntity } from '../entities/amenity.entity';

@Injectable()
export class AmenityRepository {
  constructor(
    @InjectRepository(AmenityEntity)
    private readonly repo: Repository<AmenityEntity>,
  ) {}

  findAllActive(): Promise<AmenityEntity[]> {
    return this.repo.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  findAllAdmin(): Promise<AmenityEntity[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  findById(id: number): Promise<AmenityEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByIds(ids: number[]): Promise<AmenityEntity[]> {
    if (!ids.length) return Promise.resolve([]);
    return this.repo.find({ where: { id: In(ids), isActive: true } });
  }

  findByName(name: string): Promise<AmenityEntity | null> {
    return this.repo.findOne({ where: { name } });
  }

  create(data: Partial<AmenityEntity>): AmenityEntity {
    return this.repo.create(data);
  }

  save(entity: AmenityEntity): Promise<AmenityEntity> {
    return this.repo.save(entity);
  }
}
