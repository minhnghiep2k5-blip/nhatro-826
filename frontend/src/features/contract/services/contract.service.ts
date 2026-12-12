import { axiosClient } from '@/shared/lib/axios';
import type {
  ApiResponse,
  ContractStatus,
  PaginatedResponse,
} from '@/shared/types/api.types';

export interface ContractItem {
  id: number;
  code: string;
  roomId: number;
  room?: { id: number; code: string; name: string; floor: number };
  rentalRequestId: number | null;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  deposit: number;
  billingDay: number;
  paymentDueDays: number;
  electricStartReading: number | null;
  waterStartReading: number;
  occupants: number;
  terms: string | null;
  status: ContractStatus;
  terminatedAt: string | null;
  depositRefund: number | null;
  tenants: Array<{
    tenantId: number;
    isRepresentative: boolean;
    fullName: string;
    phone: string;
    idCardNumber: string;
  }>;
  createdAt: string;
}

export interface CreateContractPayload {
  roomId: number;
  rentalRequestId?: number;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  deposit: number;
  billingDay?: number;
  paymentDueDays?: number;
  electricStartReading?: number;
  waterStartReading?: number;
  occupants: number;
  terms?: string;
  tenants: Array<{ tenantId: number; isRepresentative: boolean }>;
}

export const contractService = {
  getMyContracts: () =>
    axiosClient.get<ApiResponse<ContractItem[]>>('/my/contracts'),

  getAdminList: (params?: {
    room_id?: number;
    status?: ContractStatus;
    expiring?: boolean;
    keyword?: string;
    page?: number;
    limit?: number;
  }) =>
    axiosClient.get<PaginatedResponse<ContractItem>>('/admin/contracts', {
      params,
    }),

  create: (payload: CreateContractPayload) =>
    axiosClient.post<ApiResponse<ContractItem>>('/admin/contracts', payload),

  renew: (
    id: number,
    payload: { newEndDate: string; monthlyRent?: number; terms?: string },
  ) =>
    axiosClient.post<ApiResponse<ContractItem>>(
      `/admin/contracts/${id}/renew`,
      payload,
    ),

  activate: (id: number, electricReading: number) =>
    axiosClient.post<ApiResponse<ContractItem>>(`/admin/contracts/${id}/activate`, { electricReading }),

  terminate: (
    id: number,
    payload: {
      terminatedAt: string;
      depositRefund?: number;
      terminationNote?: string;
    },
  ) =>
    axiosClient.post<ApiResponse<ContractItem>>(
      `/admin/contracts/${id}/terminate`,
      payload,
    ),
};
