import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationEntity } from '../entities/notification.entity';

@Injectable()
export class NotificationRepository {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly repo: Repository<NotificationEntity>,
  ) {}

  create(data: Partial<NotificationEntity>): NotificationEntity {
    return this.repo.create(data);
  }

  saveMany(entities: NotificationEntity[]): Promise<NotificationEntity[]> {
    return this.repo.save(entities);
  }

  async findByUser(
    userId: number,
    isRead: boolean | undefined,
    page: number,
    limit: number,
  ): Promise<[NotificationEntity[], number]> {
    const qb = this.repo
      .createQueryBuilder('n')
      .where('n.userId = :userId', { userId })
      .orderBy('n.createdAt', 'DESC');

    if (isRead !== undefined) {
      qb.andWhere('n.isRead = :isRead', { isRead });
    }

    qb.skip((page - 1) * limit).take(limit);
    return qb.getManyAndCount();
  }

  countUnread(userId: number): Promise<number> {
    return this.repo.count({ where: { userId, isRead: false } });
  }

  async markAsRead(id: number, userId: number): Promise<boolean> {
    const res = await this.repo.update({ id, userId }, { isRead: true });
    return (res.affected ?? 0) > 0;
  }

  async markAllAsRead(userId: number): Promise<void> {
    await this.repo.update({ userId, isRead: false }, { isRead: true });
  }
}
