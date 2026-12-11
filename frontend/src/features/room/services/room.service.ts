import { axiosClient } from '@/shared/lib/axios';
import type {
  ApiResponse,
  PaginatedResponse,
  RoomStatus,
} from '@/shared/types/api.types';
import type {
  AmenityItem,
  CreateRoomPayload,
  QueryRoomParams,
  RoomDetail,
  RoomImageItem,
  RoomSummary,
} from '../types/room.types';

export const roomService = {
  getPublicRooms: (params: QueryRoomParams) =>
    axiosClient.get<PaginatedResponse<RoomSummary>>('/rooms', { params }),

  getPublicRoomDetail: (slug: string) =>
    axiosClient.get<ApiResponse<RoomDetail>>(`/rooms/${slug}`),

  getPublicAmenities: () =>
    axiosClient.get<ApiResponse<AmenityItem[]>>('/amenities'),

  getAdminRooms: (params: QueryRoomParams) =>
    axiosClient.get<PaginatedResponse<RoomSummary>>('/admin/rooms', { params }),

  getAdminRoomDetail: (id: number) =>
    axiosClient.get<ApiResponse<RoomDetail>>(`/admin/rooms/${id}`),

  createRoom: (payload: CreateRoomPayload) =>
    axiosClient.post<ApiResponse<RoomDetail>>('/admin/rooms', payload),

  updateRoom: (id: number, payload: Partial<CreateRoomPayload>) =>
    axiosClient.patch<ApiResponse<RoomDetail>>(`/admin/rooms/${id}`, payload),

  deleteRoom: (id: number) =>
    axiosClient.delete<ApiResponse<{ id: number }>>(`/admin/rooms/${id}`),

  updateRoomStatus: (id: number, status: RoomStatus, reason?: string) =>
    axiosClient.patch<ApiResponse<{ id: number; status: RoomStatus }>>(
      `/admin/rooms/${id}/status`,
      { status, reason },
    ),

  updateRoomVisibility: (id: number, isVisible: boolean) =>
    axiosClient.patch<ApiResponse<{ id: number; isVisible: boolean }>>(
      `/admin/rooms/${id}/visibility`,
      { isVisible },
    ),

  uploadRoomImages: (id: number, files: File[]) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    return axiosClient.post<ApiResponse<RoomImageItem[]>>(
      `/admin/rooms/${id}/images`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },

  setRoomThumbnail: (roomId: number, imageId: number) =>
    axiosClient.patch<ApiResponse<{ id: number; thumbnailUrl: string }>>(
      `/admin/rooms/${roomId}/thumbnail`,
      { imageId },
    ),

  deleteRoomImage: (imageId: number) =>
    axiosClient.delete<ApiResponse<{ deleted: boolean }>>(
      `/admin/room-images/${imageId}`,
    ),

  getAdminAmenities: () =>
    axiosClient.get<ApiResponse<AmenityItem[]>>('/admin/amenities'),

  createAmenity: (payload: { name: string; icon?: string }) =>
    axiosClient.post<ApiResponse<AmenityItem>>('/admin/amenities', payload),

  deleteAmenity: (id: number) =>
    axiosClient.delete<ApiResponse<{ id: number }>>(`/admin/amenities/${id}`),
};
