import { axiosClient } from '@/shared/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/shared/types/api.types';
import type { RoomSummary } from '@/features/room';

export interface ChatMessageResponse {
  sessionKey: string;
  messageId: number;
  reply: string;
  suggestedRooms: RoomSummary[];
  quickReplies: string[];
  createdAt: string;
}

export interface ChatHistoryMessage {
  id: number;
  role: 'user' | 'assistant' | 'tool';
  content: string;
  metadata?: { suggestedRoomIds?: number[] } | null;
  isFlagged?: boolean;
  latencyMs?: number | null;
  createdAt: string;
}

export interface KnowledgeBaseItem {
  id: number;
  category:
    | 'faq'
    | 'house_rule'
    | 'pricing'
    | 'location'
    | 'procedure'
    | 'general';
  title: string;
  content: string;
  keywords: string | null;
  isActive: boolean;
  updatedAt: string;
}

export interface AdminChatSessionItem {
  id: number;
  sessionKey: string;
  userId: number | null;
  ipAddress: string | null;
  startedAt: string;
  lastMessageAt: string | null;
  messageCount: number;
  flaggedCount: number;
}

export const chatbotService = {
  getSuggestions: () =>
    axiosClient.get<ApiResponse<string[]>>('/chat/suggestions'),

  getHistory: (sessionKey: string) =>
    axiosClient.get<ApiResponse<ChatHistoryMessage[]>>(
      `/chat/sessions/${sessionKey}/messages`,
    ),

  sendMessage: (payload: { sessionKey?: string; message: string }) =>
    axiosClient.post<ApiResponse<ChatMessageResponse>>(
      '/chat/messages',
      payload,
    ),

  getKnowledgeBase: (params?: { category?: string; keyword?: string; page?: number }) =>
    axiosClient.get<PaginatedResponse<KnowledgeBaseItem>>(
      '/admin/knowledge-base',
      { params },
    ),

  createKnowledgeBase: (payload: {
    category: KnowledgeBaseItem['category'];
    title: string;
    content: string;
    keywords?: string;
  }) => axiosClient.post('/admin/knowledge-base', payload),

  deleteKnowledgeBase: (id: number) =>
    axiosClient.delete(`/admin/knowledge-base/${id}`),

  getAdminSessions: (params?: { has_flagged?: boolean; page?: number }) =>
    axiosClient.get<PaginatedResponse<AdminChatSessionItem>>(
      '/admin/chat/sessions',
      { params },
    ),

  getAdminSessionDetail: (id: number) =>
    axiosClient.get<
      ApiResponse<{ id: number; sessionKey: string; messages: ChatHistoryMessage[] }>
    >(`/admin/chat/sessions/${id}`),

  flagMessage: (id: number, isFlagged: boolean) =>
    axiosClient.patch(`/admin/chat/messages/${id}/flag`, { isFlagged }),

  getAdminStats: () =>
    axiosClient.get<
      ApiResponse<{
        totalSessions: number;
        totalUserQuestions: number;
        flaggedMessages: number;
      }>
    >('/admin/chat/stats'),
};
