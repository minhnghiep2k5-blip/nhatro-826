import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { ERROR_CODES } from '../../../shared/constants/error-codes';
import { AppException } from '../../../shared/exceptions/app.exception';
import { buildPaginatedResult } from '../../../shared/utils/pagination.util';
import { NotificationRepository } from '../repositories/notification.repository';
import { QueryNotificationsDto } from '../dto/system.dto';

export interface CreateNotificationPayload {
  userIds: number[];
  type: string;
  title: string;
  content?: string | null;
  link?: string | null;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private readonly notificationRepo: NotificationRepository) {}

  async createForUsers(payload: CreateNotificationPayload): Promise<void> {
    if (!payload.userIds.length) return;
    const uniqueIds = Array.from(new Set(payload.userIds));
    const entities = uniqueIds.map((userId) =>
      this.notificationRepo.create({
        userId,
        type: payload.type,
        title: payload.title,
        content: payload.content ?? null,
        link: payload.link ?? null,
        isRead: false,
      }),
    );
    await this.notificationRepo.saveMany(entities);
  }

  @OnEvent('notification.create')
  async handleCreateEvent(payload: CreateNotificationPayload): Promise<void> {
    try {
      await this.createForUsers(payload);
    } catch (err) {
      this.logger.error('Failed to persist notification from event', err);
    }
  }

  async findMyNotifications(userId: number, query: QueryNotificationsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const [items, total] = await this.notificationRepo.findByUser(
      userId,
      query.is_read,
      page,
      limit,
    );
    return buildPaginatedResult(
      items.map((n) => ({
        id: Number(n.id),
        type: n.type,
        title: n.title,
        content: n.content,
        link: n.link,
        isRead: n.isRead,
        createdAt: n.createdAt,
      })),
      page,
      limit,
      total,
    );
  }

  async getUnreadCount(userId: number) {
    const count = await this.notificationRepo.countUnread(userId);
    return { unreadCount: count };
  }

  async markAsRead(userId: number, id: number) {
    const updated = await this.notificationRepo.markAsRead(id, userId);
    if (!updated) {
      throw new AppException(
        ERROR_CODES.SYS_003,
        HttpStatus.NOT_FOUND,
        'Không tìm thấy thông báo',
      );
    }
    return { id, isRead: true };
  }

  async markAllAsRead(userId: number) {
    await this.notificationRepo.markAllAsRead(userId);
    return { message: 'Đã đánh dấu tất cả thông báo là đã đọc' };
  }
}
