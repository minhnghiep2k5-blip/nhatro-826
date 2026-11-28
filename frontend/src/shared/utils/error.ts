import axios from 'axios';
import type { ApiErrorBody, ApiErrorResponse } from '@/shared/types/api.types';

export function extractApiError(error: unknown): ApiErrorBody {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const apiError = error.response?.data?.error;
    if (apiError) {
      return apiError;
    }
    if (!error.response) {
      return {
        code: 'NETWORK_ERROR',
        message: 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng.',
      };
    }
  }

  if (error instanceof Error) {
    return { code: 'UNKNOWN', message: error.message };
  }

  return {
    code: 'UNKNOWN',
    message: 'Có lỗi xảy ra, vui lòng thử lại sau.',
  };
}

export function getErrorMessage(error: unknown): string {
  return extractApiError(error).message;
}
