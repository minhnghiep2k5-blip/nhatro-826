import { axiosClient } from "@/shared/lib/axios";
import type { ApiResponse } from "@/shared/types/api.types";

export interface DashboardSummary {
  rooms: {
    total: number;
    available: number;
    reserved: number;
    occupied: number;
    maintenance: number;
    occupancyRate: number;
  };
  currentMonth: {
    period: string;
    revenue: number;
    invoicedAmount: number;
  };
  debts: {
    count: number;
    totalRemaining: number;
    overdueCount: number;
    readyCount?: number;
    readyAmount?: number;
    reviewCount?: number;
    reviewAmount?: number;
  };
  contractsExpiringSoon: number;
  pendingRentalRequests: number;
  flaggedChatMessages: number;
}

export interface RevenueMonthPoint {
  month: number;
  period: string;
  revenue: number;
}

export interface DebtItem {
  id: number;
  code: string;
  period: string;
  status: string;
  dueDate: string | null;
  roomCode: string;
  roomName: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  needsReview?: boolean;
  reviewReasons?: string[];
}

export const dashboardService = {
  getSummary: () =>
    axiosClient.get<ApiResponse<DashboardSummary>>("/admin/dashboard/summary"),
  getRevenue: (year: number) =>
    axiosClient.get<ApiResponse<RevenueMonthPoint[]>>(
      "/admin/reports/revenue",
      { params: { year } },
    ),
  getDebts: () =>
    axiosClient.get<ApiResponse<DebtItem[]>>("/admin/reports/debts"),
};
