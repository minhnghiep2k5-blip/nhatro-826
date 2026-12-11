import { axiosClient } from '@/shared/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/shared/types/api.types';

export interface TenantItem {
  id: number;
  userId: number | null;
  fullName: string;
  dateOfBirth: string | null;
  gender: string | null;
  phone: string;
  email: string | null;
  idCardNumber: string;
  hasIdCardFront: boolean;
  hasIdCardBack: boolean;
  permanentAddress: string | null;
  occupation: string | null;
  vehiclePlate: string | null;
  note: string | null;
  createdAt: string;
}

export interface CreateTenantPayload {
  fullName: string;
  phone: string;
  idCardNumber: string;
  email?: string;
  permanentAddress?: string;
  occupation?: string;
  vehiclePlate?: string;
}

export const tenantService = {
  getAdminList: (params?: { keyword?: string; page?: number; limit?: number }) =>
    axiosClient.get<PaginatedResponse<TenantItem>>('/admin/tenants', { params }),

  create: (payload: CreateTenantPayload) =>
    axiosClient.post<ApiResponse<TenantItem>>('/admin/tenants', payload),

  update: (id: number, payload: Partial<Omit<CreateTenantPayload, 'email'>> & { email?: string | null }) =>
    axiosClient.patch<ApiResponse<TenantItem>>(`/admin/tenants/${id}`, payload),

  delete: (id: number) =>
    axiosClient.delete<ApiResponse<{ id: number }>>(`/admin/tenants/${id}`),

  uploadIdCards: (id: number, front?: File, back?: File) => {
    const fd = new FormData();
    if (front) fd.append('front', front);
    if (back) fd.append('back', back);
    return axiosClient.post<ApiResponse<TenantItem>>(
      `/admin/tenants/${id}/id-card`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },

  linkUser: (id: number, email: string) =>
    axiosClient.patch<ApiResponse<TenantItem>>(
      `/admin/tenants/${id}/link-user`,
      { email },
    ),
};
