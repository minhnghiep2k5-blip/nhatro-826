import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import { notificationService } from '../services/notification.service';

export const notificationKeys = {
  all: ['notifications'] as const,
  unread: () => [...notificationKeys.all, 'unread'] as const,
  list: (page = 1) => [...notificationKeys.all, 'list', page] as const,
};

export function useUnreadNotificationCount() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: notificationKeys.unread(),
    queryFn: async () => {
      const res = await notificationService.getUnreadCount();
      return res.data.data.unreadCount;
    },
    enabled: isAuthenticated,
    refetchInterval: 60_000,
  });
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: notificationKeys.list(1),
    queryFn: async () => {
      const res = await notificationService.getList({ page: 1, limit: 15 });
      return res.data;
    },
    enabled,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => notificationService.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
