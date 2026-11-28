import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { roomKeys } from '@/features/room';
import { getErrorMessage } from '@/shared/utils';
import { rentalRequestService } from '../services/rental-request.service';
import type {
  CreateRentalRequestPayload,
  QueryRentalRequestsParams,
} from '../types/rental-request.types';

export const rentalRequestKeys = {
  all: ['rental-requests'] as const,
  myList: (params: QueryRentalRequestsParams) =>
    [...rentalRequestKeys.all, 'my', params] as const,
  adminList: (params: QueryRentalRequestsParams) =>
    [...rentalRequestKeys.all, 'admin', params] as const,
};

export function useMyRentalRequests(params: QueryRentalRequestsParams) {
  return useQuery({
    queryKey: rentalRequestKeys.myList(params),
    queryFn: async () => (await rentalRequestService.getMyList(params)).data,
  });
}

export function useAdminRentalRequests(params: QueryRentalRequestsParams) {
  return useQuery({
    queryKey: rentalRequestKeys.adminList(params),
    queryFn: async () => (await rentalRequestService.getAdminList(params)).data,
  });
}

export function useRentalRequestMutations() {
  const queryClient = useQueryClient();
  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: rentalRequestKeys.all });
    queryClient.invalidateQueries({ queryKey: roomKeys.all });
  };

  const createRequest = useMutation({
    mutationFn: (payload: CreateRentalRequestPayload) =>
      rentalRequestService.create(payload),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã gửi yêu cầu thuê phòng! Chủ trọ sẽ liên hệ sớm.');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const cancelRequest = useMutation({
    mutationFn: (id: number) => rentalRequestService.cancel(id),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã hủy yêu cầu thuê phòng');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const scheduleRequest = useMutation({
    mutationFn: ({
      id,
      scheduledViewingAt,
      adminNote,
    }: {
      id: number;
      scheduledViewingAt: string;
      adminNote?: string;
    }) => rentalRequestService.schedule(id, { scheduledViewingAt, adminNote }),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã cập nhật lịch hẹn xem phòng');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const approveRequest = useMutation({
    mutationFn: ({
      id,
      markRoomReserved,
      adminNote,
    }: {
      id: number;
      markRoomReserved?: boolean;
      adminNote?: string;
    }) => rentalRequestService.approve(id, { markRoomReserved, adminNote }),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã duyệt yêu cầu thuê phòng');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const rejectRequest = useMutation({
    mutationFn: ({
      id,
      rejectReason,
      adminNote,
    }: {
      id: number;
      rejectReason: string;
      adminNote?: string;
    }) => rentalRequestService.reject(id, { rejectReason, adminNote }),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã từ chối yêu cầu thuê phòng');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return {
    createRequest,
    cancelRequest,
    scheduleRequest,
    approveRequest,
    rejectRequest,
  };
}
