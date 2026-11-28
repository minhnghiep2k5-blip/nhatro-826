import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from '@/shared/utils';
import { authService } from '../services/auth.service';
import { useAuthStore } from '../stores/auth.store';
import type {
  ChangePasswordPayload,
  LoginPayload,
  QueryUsersParams,
  RegisterPayload,
  UpdateProfilePayload,
} from '../types/auth.types';

export const authKeys = {
  all: ['auth'] as const,
  sessions: () => [...authKeys.all, 'sessions'] as const,
  adminUsers: (params: QueryUsersParams) =>
    ['admin-users', params] as const,
};

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (res) => {
      const { accessToken, user } = res.data.data;
      setAuth(accessToken, user);
      toast.success(`Chào mừng ${user.fullName}!`);
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: () => {
      toast.success('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });
}

export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      clearAuth();
      queryClient.clear();
      toast.success('Đã đăng xuất');
    },
  });
}

export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  const currentUser = useAuthStore((s) => s.user);

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) =>
      authService.updateProfile(payload),
    onSuccess: (res) => {
      if (currentUser) {
        setUser({ ...currentUser, ...res.data.data });
      }
      toast.success('Cập nhật hồ sơ thành công');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useChangePassword() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      authService.changePassword(payload),
    onSuccess: () => {
      clearAuth();
      toast.success('Đổi mật khẩu thành công, vui lòng đăng nhập lại');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}

export function useAdminUsers(params: QueryUsersParams) {
  return useQuery({
    queryKey: authKeys.adminUsers(params),
    queryFn: async () => {
      const res = await authService.getAdminUsers(params);
      return res.data;
    },
  });
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      authService.updateAdminUserStatus(id, isActive),
    onSuccess: (_, { isActive }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(isActive ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });
}
