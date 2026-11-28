import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { RentalRequestStatus } from '../../../shared/enums';
import { QueryRentalRequestsDto } from '../dto/rental-request.dto';
import { RentalRequestEntity } from '../entities/rental-request.entity';

const OPEN_STATUSES = [
  RentalRequestStatus.PENDING,
  RentalRequestStatus.SCHEDULED,
  RentalRequestStatus.APPROVED,
];

@Injectable()
export class RentalRequestRepository {
  constructor(
    @InjectRepository(RentalRequestEntity)
    private readonly repo: Repository<RentalRequestEntity>,
  ) {}

  create(data: Partial<RentalRequestEntity>): RentalRequestEntity {
    return this.repo.create(data);
  }

  save(entity: RentalRequestEntity): Promise<RentalRequestEntity> {
    return this.repo.save(entity);
  }

  findById(id: number): Promise<RentalRequestEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['room', 'user'],
    });
  }

  findOpenByUserAndRoom(
    userId: number,
    roomId: number,
  ): Promise<RentalRequestEntity | null> {
    return this.repo.findOne({
      where: {
        userId,
        roomId,
        status: In(OPEN_STATUSES),
      },
    });
  }

  async findByUser(
    userId: number,
    query: QueryRentalRequestsDto,
  ): Promise<[RentalRequestEntity[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.repo
      .createQueryBuilder('req')
      .leftJoinAndSelect('req.room', 'room')
      .where('req.userId = :userId', { userId })
      .orderBy('req.createdAt', 'DESC');

    if (query.status) {
      qb.andWhere('req.status = :status', { status: query.status });
    }

    qb.skip((page - 1) * limit).take(limit);
    return qb.getManyAndCount();
  }

  async findAllAdmin(
    query: QueryRentalRequestsDto,
  ): Promise<[RentalRequestEntity[], number]> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.repo
      .createQueryBuilder('req')
      .leftJoinAndSelect('req.room', 'room')
      .leftJoinAndSelect('req.user', 'user')
      .orderBy('req.createdAt', 'DESC');

    if (query.status) {
      qb.andWhere('req.status = :status', { status: query.status });
    }
    if (query.room_id) {
      qb.andWhere('req.roomId = :roomId', { roomId: query.room_id });
    }
    if (query.from) {
      qb.andWhere('req.createdAt >= :from', { from: query.from });
    }
    if (query.to) {
      qb.andWhere('req.createdAt <= :to', { to: query.to });
    }
    if (query.keyword?.trim()) {
      const kw = `%${query.keyword.trim()}%`;
      qb.andWhere(
        '(req.fullName LIKE :kw OR req.phone LIKE :kw OR room.code LIKE :kw OR room.name LIKE :kw)',
        { kw },
      );
    }

    qb.skip((page - 1) * limit).take(limit);
    return qb.getManyAndCount();
  }
}
