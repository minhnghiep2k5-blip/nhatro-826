import { axiosClient } from '@/shared/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/shared/types/api.types';
import type {
  CreateRentalRequestPayload,
  QueryRentalRequestsParams,
  RentalRequestItem,
} from '../types/rental-request.types';

export const rentalRequestService = {
  create: (payload: CreateRentalRequestPayload) =>
    axiosClient.post<ApiResponse<RentalRequestItem>>(
      '/rental-requests',
      payload,
    ),

  getMyList: (params: QueryRentalRequestsParams) =>
    axiosClient.get<PaginatedResponse<RentalRequestItem>>('/rental-requests', {
      params,
    }),

  cancel: (id: number) =>
    axiosClient.patch<ApiResponse<RentalRequestItem>>(
      `/rental-requests/${id}/cancel`,
    ),

  getAdminList: (params: QueryRentalRequestsParams) =>
    axiosClient.get<PaginatedResponse<RentalRequestItem>>(
      '/admin/rental-requests',
      { params },
    ),

  schedule: (
    id: number,
    payload: { scheduledViewingAt: string; adminNote?: string },
  ) =>
    axiosClient.patch<ApiResponse<RentalRequestItem>>(
      `/admin/rental-requests/${id}/schedule`,
      payload,
    ),

  approve: (
    id: number,
    payload: { markRoomReserved?: boolean; adminNote?: string },
  ) =>
    axiosClient.patch<ApiResponse<RentalRequestItem>>(
      `/admin/rental-requests/${id}/approve`,
      payload,
    ),

  reject: (
    id: number,
    payload: { rejectReason: string; adminNote?: string },
  ) =>
    axiosClient.patch<ApiResponse<RentalRequestItem>>(
      `/admin/rental-requests/${id}/reject`,
      payload,
    ),
};
