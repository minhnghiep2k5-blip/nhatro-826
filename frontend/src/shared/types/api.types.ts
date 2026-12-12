export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: true;
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorBody;
}

export type Role = 'admin' | 'customer';
export type RoomStatus = 'available' | 'reserved' | 'occupied' | 'maintenance';
export type RentalRequestStatus =
  | 'pending'
  | 'scheduled'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'converted';
export type ContractStatus = 'planned' | 'closing' | 'active' | 'ended' | 'terminated';
export type InvoiceStatus =
  | 'draft'
  | 'unpaid'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'cancelled';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'deposit';
