import { axiosClient } from "@/shared/lib/axios";
import type {
  ApiResponse,
  ContractStatus,
  InvoiceStatus,
} from "@/shared/types/api.types";
export interface SettlementPreview {
  contractId: number;
  code: string;
  roomId: number;
  status: ContractStatus;
  checkoutDate: string | null;
  agreedDeposit: number;
  depositReceived: number;
  depositApplied: number;
  depositRefunded: number;
  depositTransferredIn: number;
  depositTransferredOut: number;
  renewalTarget: {id:number;code:string} | null;
  depositBalance: number;
  totalDebt: number;
  ready: boolean;
  issues: string[];
  missingPeriods: string[];
  version: string;
  invoices: Array<{
    id: number;
    code: string;
    period: string;
    status: InvoiceStatus;
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
  }>;
  events: Array<{
    id: number;
    kind: string;
    canReverse: boolean;
    reversesEventId: number | null;
    reversedByEventId: number | null;
    amount: number;
    reference: string | null;
    note: string;
    createdAt: string;
  }>;
}
export const settlementService = {
  preview: (id: number) =>
    axiosClient.post<ApiResponse<SettlementPreview>>(
      `/admin/contracts/${id}/settlement-preview`,
      {},
    ),
  receipt: (
    id: number,
    payload: {
      amount: number;
      method: "cash" | "bank_transfer";
      reference: string;
      note: string;
      idempotencyKey: string;
    },
  ) => axiosClient.post(`/admin/contracts/${id}/deposits`, payload),
  checkout: (
    id: number,
    payload: {
      checkoutDate: string;
      electricReading: number;
      note: string;
      idempotencyKey: string;
    },
  ) => axiosClient.post(`/admin/contracts/${id}/checkout`, payload),
  prepare: (id: number) =>
    axiosClient.post(`/admin/contracts/${id}/settlement-invoices`, {}),
  apply: (
    id: number,
    payload: {
      invoiceId: number;
      amount: number;
      reference: string;
      note: string;
      idempotencyKey: string;
    },
  ) => axiosClient.post(`/admin/contracts/${id}/deposit-applications`, payload),
  reverseDeposit: (
    id: number,
    eventId: number,
    payload: { note: string; idempotencyKey: string },
  ) =>
    axiosClient.post(
      `/admin/contracts/${id}/deposit-events/${eventId}/reverse`,
      payload,
    ),
  transfer: (id: number, payload: {targetContractId:number;amount:number;expectedVersion:string;note:string;idempotencyKey:string}) => axiosClient.post(`/admin/contracts/${id}/deposit-transfers`,payload),
  confirm: (
    id: number,
    payload: {
      expectedVersion: string;
      refundReference?: string;
      note: string;
      idempotencyKey: string;
    },
  ) => axiosClient.post(`/admin/contracts/${id}/settlements`, payload),
};
