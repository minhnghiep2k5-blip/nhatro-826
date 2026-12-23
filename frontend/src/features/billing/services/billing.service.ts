import { axiosClient } from "@/shared/lib/axios";
import type {
  ApiResponse,
  InvoiceStatus,
  PaginatedResponse,
  PaymentMethod,
} from "@/shared/types/api.types";

export interface UtilityPriceItem {
  id: number;
  type: "electric" | "water";
  pricingMethod: "per_room" | "per_unit" | "per_person";
  unitPrice: number;
  effectiveFrom: string;
  note: string | null;
}

export interface ServiceItem {
  id: number;
  name: string;
  unitType: "per_room" | "per_person" | "per_vehicle" | "per_unit";
  unitPrice: number;
  description: string | null;
  isActive: boolean;
}

export interface MeterGridRow {
  id: number | null;
  roomId: number;
  roomCode: string;
  roomName: string;
  contractId: number;
  period: string;
  electricOld: number;
  electricNew: number;
  waterOld: number;
  waterNew: number;
  readingDate: string | null;
  recorded: boolean;
}

export interface InvoiceSummary {
  id: number;
  code: string;
  contractId: number;
  roomId: number;
  room?: { id: number; code: string; name: string };
  period: string;
  type: "monthly" | "settlement";
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: InvoiceStatus;
  dueDate: string | null;
  createdAt: string;
}

export interface InvoiceDetail extends InvoiceSummary {
  replacesInvoiceId: number | null;
  replacesInvoice: { id: number; code: string } | null;
  replacementInvoice: { id: number; code: string } | null;
  cancelReason: string | null;
  items: Array<{
    id: number;
    itemType: string;
    description: string;
    oldReading: number | null;
    newReading: number | null;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
  payments: Array<{
    id: number;
    amount: number;
    method: PaymentMethod;
    paidAt: string;
    referenceCode: string | null;
    hasProof: boolean;
    reversedAt: string | null;
    reversalReason: string | null;
    canReverse: boolean;
    note: string | null;
  }>;
  vietQr?: {
    bankBin: string;
    accountNo: string;
    accountName: string;
    amount: number;
    addInfo: string;
    qrUrl: string;
  } | null;
}

export interface TenantMeterReading {
  id: number;
  roomCode: string;
  period: string;
  electricOld: number;
  electricNew: number;
  electricUsed: number;
  waterOld: number;
  waterNew: number;
  waterUsed: number;
  readingDate: string;
}

export const billingService = {
  getUtilityPrices: () =>
    axiosClient.get<ApiResponse<UtilityPriceItem[]>>("/admin/utility-prices"),
  createUtilityPrice: (payload: {
    type: "electric" | "water";
    pricingMethod: "per_room" | "per_unit" | "per_person";
    unitPrice: number;
    effectiveFrom: string;
    note?: string;
  }) => axiosClient.post("/admin/utility-prices", payload),

  getAdminServices: () =>
    axiosClient.get<ApiResponse<ServiceItem[]>>("/admin/services"),
  createService: (payload: {
    name: string;
    unitType: ServiceItem["unitType"];
    unitPrice: number;
  }) => axiosClient.post("/admin/services", payload),

  getMeterGrid: (period: string) =>
    axiosClient.get<ApiResponse<MeterGridRow[]>>("/admin/meter-readings", {
      params: { period },
    }),
  bulkSaveMeters: (payload: {
    period: string;
    readingDate: string;
    readings: Array<{
      roomId: number;
      electricOld: number;
      electricNew: number;
      waterOld?: number;
      waterNew?: number;
    }>;
  }) => axiosClient.put("/admin/meter-readings/bulk", payload),

  generateInvoices: (period: string, contractIds?: number[]) =>
    axiosClient.post<
      ApiResponse<{
        generated: Array<{ id: number; code: string }>;
        skipped: Array<{
          contractId: number;
          roomCode: string;
          reason: string;
        }>;
      }>
    >("/admin/invoices/generate", { period, ...(contractIds ? { contractIds } : {}) }),

  getAdminInvoices: (params?: {
    period?: string;
    status?: string;
    keyword?: string;
    page?: number;
    limit?: number;
  }) =>
    axiosClient.get<PaginatedResponse<InvoiceSummary>>("/admin/invoices", {
      params,
    }),

  getAdminInvoiceDetail: (id: number) =>
    axiosClient.get<ApiResponse<InvoiceDetail>>(`/admin/invoices/${id}`),

  issueInvoice: (id: number) => axiosClient.post(`/admin/invoices/${id}/issue`),

  cancelInvoice: (id: number, cancelReason: string) =>
    axiosClient.post(`/admin/invoices/${id}/cancel`, { cancelReason }),

  recordPayment: (
    invoiceId: number,
    payload: {
      amount: number;
      idempotencyKey?: string;
      method: PaymentMethod;
      referenceCode?: string;
      note?: string;
    },
  ) => axiosClient.post(`/admin/invoices/${invoiceId}/payments`, payload),

  reversePayment: (
    id: number,
    payload: { idempotencyKey: string; note: string },
  ) => axiosClient.post(`/admin/payments/${id}/reverse`, payload),

  getMyInvoices: (params?: { page?: number; limit?: number }) =>
    axiosClient.get<PaginatedResponse<InvoiceSummary>>("/my/invoices", {
      params,
    }),

  getMyInvoiceDetail: (id: number) =>
    axiosClient.get<ApiResponse<InvoiceDetail>>(`/my/invoices/${id}`),

  getMyMeterReadings: () =>
    axiosClient.get<ApiResponse<TenantMeterReading[]>>("/my/meter-readings"),
};

export interface RoomMonthPreview {
  id: number | null;
  roomId: number;
  roomCode: string;
  period: string;
  version: string;
  totalAmount: number;
  status: string;
  ready: boolean;
  issues: string[];
  corrections?: Array<{
    id: number;
    note: string;
    createdAt: string;
    boundaryDate: string;
    readingBefore: number;
    readingAfter: number;
  }>;
  allocations: Array<{
    contractId: number;
    occupiedDays: number;
    amount: number;
    segmentStart: string;
    segmentEnd: string;
    electricOld: number | null;
    electricNew: number | null;
  }>;
}
export const roomMonthService = {
  correctHandover: (body: {
    roomId: number;
    period: string;
    expectedVersion: string;
    outgoingContractId: number;
    readingValue: number;
    note: string;
    idempotencyKey: string;
  }) => axiosClient.post("/admin/room-month-charges/correct-handover", body),
  preview: (roomId: number, period: string) =>
    axiosClient.post<ApiResponse<RoomMonthPreview>>(
      "/admin/room-month-charges/preview",
      { roomId, period },
    ),
  finalize: (roomId: number, period: string, expectedVersion: string) =>
    axiosClient.post<ApiResponse<RoomMonthPreview>>(
      "/admin/room-month-charges/finalize",
      { roomId, period, expectedVersion },
    ),
  recordBoundary: (
    contractId: number,
    boundaryDate: string,
    readingValue: number,
  ) =>
    axiosClient.post("/admin/meter-events", {
      contractId,
      boundaryDate,
      readingValue,
    }),
};
