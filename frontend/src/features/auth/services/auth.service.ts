import { axiosClient } from '@/shared/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/shared/types/api.types';
import type {
  AdminUserItem,
  AuthTokenResponse,
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  QueryUsersParams,
  RegisterPayload,
  UpdateProfilePayload,
  UserSession,
} from '../types/auth.types';

export const authService = {
  register: (payload: RegisterPayload) =>
    axiosClient.post<ApiResponse<Partial<AuthUser>>>('/auth/register', payload),

  login: (payload: LoginPayload) =>
    axiosClient.post<ApiResponse<AuthTokenResponse>>('/auth/login', payload, { timeout: 60000 }),

  refresh: () =>
    axiosClient.post<ApiResponse<AuthTokenResponse>>('/auth/refresh'),

  logout: () => axiosClient.post<ApiResponse<{ message: string }>>('/auth/logout'),

  logoutAll: () =>
    axiosClient.post<ApiResponse<{ message: string }>>('/auth/logout-all'),

  forgotPassword: (email: string) =>
    axiosClient.post<ApiResponse<{ message: string }>>('/auth/forgot-password', {
      email,
    }),

  resetPassword: (token: string, newPassword: string) =>
    axiosClient.post<ApiResponse<{ message: string }>>('/auth/reset-password', {
      token,
      newPassword,
    }),

  getMe: () => axiosClient.get<ApiResponse<AuthUser>>('/auth/me'),

  updateProfile: (payload: UpdateProfilePayload) =>
    axiosClient.patch<ApiResponse<AuthUser>>('/auth/me', payload),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosClient.post<ApiResponse<{ avatarUrl: string }>>(
      '/auth/me/avatar',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },

  changePassword: (payload: ChangePasswordPayload) =>
    axiosClient.patch<ApiResponse<{ message: string }>>(
      '/auth/change-password',
      payload,
    ),

  getSessions: () =>
    axiosClient.get<ApiResponse<UserSession[]>>('/auth/sessions'),

  revokeSession: (id: number) =>
    axiosClient.delete<ApiResponse<{ message: string }>>(
      `/auth/sessions/${id}`,
    ),

  getAdminUsers: (params: QueryUsersParams) =>
    axiosClient.get<PaginatedResponse<AdminUserItem>>('/admin/users', {
      params,
    }),

  updateAdminUserStatus: (id: number, isActive: boolean) =>
    axiosClient.patch<ApiResponse<{ id: number; isActive: boolean }>>(
      `/admin/users/${id}/status`,
      { isActive },
    ),
};
