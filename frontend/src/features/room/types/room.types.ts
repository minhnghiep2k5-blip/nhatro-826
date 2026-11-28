import type { RoomStatus } from '@/shared/types/api.types';

export interface AmenityItem {
  id: number;
  name: string;
  icon: string | null;
  isActive?: boolean;
}

export interface RoomImageItem {
  id: number;
  imageUrl: string;
  sortOrder: number;
}

export interface RoomSummary {
  id: number;
  code: string;
  name: string;
  slug: string;
  floor: number;
  area: number;
  price: number;
  deposit: number;
  maxOccupants: number;
  status: RoomStatus;
  thumbnailUrl: string | null;
  amenities: AmenityItem[];
  isVisible?: boolean;
  createdAt?: string;
}

export interface RoomPricingInfo {
  electric: { pricingMethod: string; unitPrice: number } | null;
  water: { pricingMethod: string; unitPrice: number } | null;
  services: Array<{
    id: number;
    name: string;
    unitType: string;
    unitPrice: number;
  }>;
}

export interface RoomDetail extends RoomSummary {
  description: string | null;
  images: RoomImageItem[];
  pricing?: RoomPricingInfo;
  canRequest?: boolean;
}

export interface QueryRoomParams {
  keyword?: string;
  status?: RoomStatus | 'all';
  min_price?: number;
  max_price?: number;
  min_area?: number;
  max_area?: number;
  floor?: number;
  occupants?: number;
  amenity_ids?: string;
  sort?: 'price' | 'area' | 'created_at';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CreateRoomPayload {
  code: string;
  name: string;
  floor: number;
  area: number;
  price: number;
  deposit?: number;
  maxOccupants?: number;
  description?: string;
  isVisible?: boolean;
  amenityIds?: number[];
}
