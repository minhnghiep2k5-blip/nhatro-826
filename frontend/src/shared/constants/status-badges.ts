import type {
  ContractStatus,
  InvoiceStatus,
  RentalRequestStatus,
  RoomStatus,
} from '@/shared/types/api.types';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

export interface StatusBadgeConfig {
  label: string;
  variant: BadgeVariant;
}

export const ROOM_STATUS_BADGES: Record<RoomStatus, StatusBadgeConfig> = {
  available: { label: 'Còn trống', variant: 'success' },
  reserved: { label: 'Đã giữ chỗ', variant: 'warning' },
  occupied: { label: 'Đang thuê', variant: 'info' },
  maintenance: { label: 'Bảo trì', variant: 'neutral' },
};

export const RENTAL_REQUEST_STATUS_BADGES: Record<
  RentalRequestStatus,
  StatusBadgeConfig
> = {
  pending: { label: 'Chờ xử lý', variant: 'warning' },
  scheduled: { label: 'Đã hẹn xem', variant: 'info' },
  approved: { label: 'Đã duyệt', variant: 'success' },
  rejected: { label: 'Từ chối', variant: 'danger' },
  cancelled: { label: 'Đã hủy', variant: 'neutral' },
  converted: { label: 'Đã lập HĐ', variant: 'default' },
};

export const CONTRACT_STATUS_BADGES: Record<ContractStatus, StatusBadgeConfig> =
  {
    closing: { label: 'Chờ quyết toán', variant: 'warning' },
    planned: { label: 'Chờ hiệu lực', variant: 'warning' },
    active: { label: 'Hiệu lực', variant: 'success' },
    ended: { label: 'Đã kết thúc', variant: 'neutral' },
    terminated: { label: 'Đã quyết toán', variant: 'danger' },
  };

export const INVOICE_STATUS_BADGES: Record<InvoiceStatus, StatusBadgeConfig> = {
  draft: { label: 'Nháp', variant: 'neutral' },
  unpaid: { label: 'Chưa thanh toán', variant: 'warning' },
  partially_paid: { label: 'Thanh toán một phần', variant: 'info' },
  paid: { label: 'Đã thanh toán', variant: 'success' },
  overdue: { label: 'Quá hạn', variant: 'danger' },
  cancelled: { label: 'Đã hủy', variant: 'neutral' },
};
