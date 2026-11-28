export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';

export const PAGINATION_DEFAULT = {
  PAGE: 1,
  LIMIT: 10,
  ROOMS_LIMIT: 12,
} as const;

export const MAX_UPLOAD_MB = 5;
export const MAX_CHAT_MESSAGE_LENGTH = 1000;
