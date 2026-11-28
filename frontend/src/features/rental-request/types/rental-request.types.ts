import type { RentalRequestStatus, RoomStatus } from '@/shared/types/api.types';

export interface RentalRequestRoomSummary {
  id: number;
  code: string;
  name: string;
  slug: string;
  price: number;
  status: RoomStatus;
}

export interface RentalRequestItem {
  id: number;
  userId: number;
  roomId: number;
  room?: RentalRequestRoomSummary;
  fullName: string;
  phone: string;
  expectedMoveInDate: string;
  occupants: number;
  leaseMonths: number | null;
  preferredViewingAt: string | null;
  scheduledViewingAt: string | null;
  note: string | null;
  status: RentalRequestStatus;
  rejectReason: string | null;
  adminNote?: string | null;
  handledAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRentalRequestPayload {
  roomId: number;
  fullName: string;
  phone: string;
  expectedMoveInDate: string;
  occupants: number;
  leaseMonths?: number;
  preferredViewingAt?: string;
  note?: string;
}

export interface QueryRentalRequestsParams {
  status?: RentalRequestStatus;
  room_id?: number;
  keyword?: string;
  page?: number;
  limit?: number;
}
