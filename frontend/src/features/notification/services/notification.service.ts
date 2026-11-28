import { axiosClient } from '@/shared/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/shared/types/api.types';

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  content: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  getList: (params?: { is_read?: boolean; page?: number; limit?: number }) =>
    axiosClient.get<PaginatedResponse<NotificationItem>>('/notifications', {
      params,
    }),

  getUnreadCount: () =>
    axiosClient.get<ApiResponse<{ unreadCount: number }>>(
      '/notifications/unread-count',
    ),

  markRead: (id: number) =>
    axiosClient.patch<ApiResponse<{ id: number; isRead: boolean }>>(
      `/notifications/${id}/read`,
    ),

  markAllRead: () =>
    axiosClient.patch<ApiResponse<{ message: string }>>(
      '/notifications/read-all',
    ),
};
