import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { RoomStatus } from '@/shared/types/api.types';
import { getErrorMessage } from '@/shared/utils';
import { roomService } from '../services/room.service';
import type { CreateRoomPayload, QueryRoomParams } from '../types/room.types';

export const roomKeys = {
  all: ['rooms'] as const,
  publicList: (params: QueryRoomParams) =>
    [...roomKeys.all, 'public', params] as const,
  publicDetail: (slug: string) => [...roomKeys.all, 'detail', slug] as const,
  adminList: (params: QueryRoomParams) =>
    [...roomKeys.all, 'admin', params] as const,
  adminDetail: (id: number) => [...roomKeys.all, 'admin-detail', id] as const,
  amenities: ['amenities'] as const,
  adminAmenities: ['admin-amenities'] as const,
};

export function useRooms(params: QueryRoomParams) {
  return useQuery({
    queryKey: roomKeys.publicList(params),
    queryFn: async () => (await roomService.getPublicRooms(params)).data,
  });
}

export function useRoomDetail(slug: string) {
  return useQuery({
    queryKey: roomKeys.publicDetail(slug),
    queryFn: async () => (await roomService.getPublicRoomDetail(slug)).data.data,
    enabled: Boolean(slug),
  });
}

export function useAmenities() {
  return useQuery({
    queryKey: roomKeys.amenities,
    queryFn: async () => (await roomService.getPublicAmenities()).data.data,
    staleTime: 5 * 60_000,
  });
}

export function useAdminRooms(params: QueryRoomParams) {
  return useQuery({
    queryKey: roomKeys.adminList(params),
    queryFn: async () => (await roomService.getAdminRooms(params)).data,
  });
}

export function useAdminRoomDetail(id: number | null) {
  return useQuery({
    queryKey: roomKeys.adminDetail(id ?? 0),
    queryFn: async () => (await roomService.getAdminRoomDetail(id!)).data.data,
    enabled: Boolean(id),
  });
}

export function useAdminAmenities() {
  return useQuery({
    queryKey: roomKeys.adminAmenities,
    queryFn: async () => (await roomService.getAdminAmenities()).data.data,
  });
}

export function useRoomMutations() {
  const queryClient = useQueryClient();
  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: roomKeys.all });
  };

  const createRoom = useMutation({
    mutationFn: (payload: CreateRoomPayload) => roomService.createRoom(payload),
    onSuccess: () => {
      invalidateAll();
      toast.success('Thêm phòng mới thành công');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const updateRoom = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<CreateRoomPayload>;
    }) => roomService.updateRoom(id, payload),
    onSuccess: () => {
      invalidateAll();
      toast.success('Cập nhật thông tin phòng thành công');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteRoom = useMutation({
    mutationFn: (id: number) => roomService.deleteRoom(id),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã xóa phòng');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status, reason }: { id: number; status: RoomStatus; reason?: string }) =>
      roomService.updateRoomStatus(id, status, reason),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã cập nhật trạng thái phòng');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const updateVisibility = useMutation({
    mutationFn: ({ id, isVisible }: { id: number; isVisible: boolean }) =>
      roomService.updateRoomVisibility(id, isVisible),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã cập nhật hiển thị phòng');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const uploadImages = useMutation({
    mutationFn: ({ id, files }: { id: number; files: File[] }) =>
      roomService.uploadRoomImages(id, files),
    onSuccess: () => {
      invalidateAll();
      toast.success('Tải ảnh lên thành công');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const setThumbnail = useMutation({
    mutationFn: ({ roomId, imageId }: { roomId: number; imageId: number }) =>
      roomService.setRoomThumbnail(roomId, imageId),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã đặt ảnh đại diện');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteImage = useMutation({
    mutationFn: (imageId: number) => roomService.deleteRoomImage(imageId),
    onSuccess: () => {
      invalidateAll();
      toast.success('Đã xóa ảnh');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const createAmenity = useMutation({
    mutationFn: (payload: { name: string; icon?: string }) =>
      roomService.createAmenity(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.amenities });
      queryClient.invalidateQueries({ queryKey: roomKeys.adminAmenities });
      toast.success('Đã thêm tiện ích');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteAmenity = useMutation({
    mutationFn: (id: number) => roomService.deleteAmenity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.amenities });
      queryClient.invalidateQueries({ queryKey: roomKeys.adminAmenities });
      toast.success('Đã ẩn tiện ích');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return {
    createRoom,
    updateRoom,
    deleteRoom,
    updateStatus,
    updateVisibility,
    uploadImages,
    setThumbnail,
    deleteImage,
    createAmenity,
    deleteAmenity,
  };
}
