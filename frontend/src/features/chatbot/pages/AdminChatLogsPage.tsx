import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Flag } from 'lucide-react';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  EmptyState,
  Modal,
  Spinner,
} from '@/shared/components/ui';
import { formatDate, getErrorMessage } from '@/shared/utils';
import { chatbotService } from '../services/chatbot.service';

export const AdminChatLogsPage = () => {
  const queryClient = useQueryClient();
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(
    null,
  );

  const { data: stats } = useQuery({
    queryKey: ['admin-chat-stats'],
    queryFn: async () => (await chatbotService.getAdminStats()).data.data,
  });

  const { data: sessionsData, isLoading } = useQuery({
    queryKey: ['admin-chat-sessions'],
    queryFn: async () => (await chatbotService.getAdminSessions()).data,
  });

  const { data: detail, isLoading: loadingDetail } = useQuery({
    queryKey: ['admin-chat-session', selectedSessionId],
    queryFn: async () =>
      (await chatbotService.getAdminSessionDetail(selectedSessionId!)).data
        .data,
    enabled: Boolean(selectedSessionId),
  });

  const flagMutation = useMutation({
    mutationFn: ({ id, isFlagged }: { id: number; isFlagged: boolean }) =>
      chatbotService.flagMessage(id, isFlagged),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['admin-chat-session', selectedSessionId],
      });
      queryClient.invalidateQueries({ queryKey: ['admin-chat-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['admin-chat-stats'] });
      toast.success('Đã cập nhật trạng thái gắn cờ');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Nhật ký hội thoại AI Chatbot
        </h1>
        <p className="text-sm text-slate-500">
          Theo dõi câu hỏi khách hàng và gắn cờ câu trả lời chưa tốt để cải
          thiện FAQ
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-slate-500">Tổng phiên hội thoại</p>
            <p className="mt-1 text-2xl font-bold">{stats.totalSessions}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-slate-500">Tổng câu hỏi của khách</p>
            <p className="mt-1 text-2xl font-bold">
              {stats.totalUserQuestions}
            </p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-slate-500">Câu trả lời bị gắn cờ</p>
            <p className="mt-1 text-2xl font-bold text-red-600">
              {stats.flaggedMessages}
            </p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !sessionsData?.data.length ? (
        <EmptyState title="Chưa có phiên hội thoại nào" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Phiên</th>
                <th className="px-4 py-3">Người dùng</th>
                <th className="px-4 py-3">Số tin nhắn</th>
                <th className="px-4 py-3">Bắt đầu</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sessionsData.data.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono text-xs">
                    #{s.id} ({s.sessionKey.slice(0, 8)}...)
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {s.userId ? `User #${s.userId}` : 'Khách vãng lai'}
                  </td>
                  <td className="px-4 py-3">
                    {s.messageCount}{' '}
                    {s.flaggedCount > 0 && (
                      <Badge variant="danger">{s.flaggedCount} gắn cờ</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {formatDate(s.startedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedSessionId(s.id)}
                    >
                      Xem hội thoại
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedSessionId)}
        onClose={() => setSelectedSessionId(null)}
        title={`Chi tiết phiên chat #${selectedSessionId ?? ''}`}
        maxWidthClass="max-w-2xl"
      >
        {loadingDetail || !detail ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : (
          <div className="space-y-3">
            {detail.messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl p-3 text-sm ${
                  m.role === 'user' ? 'bg-blue-50' : 'bg-slate-50'
                }`}
              >
                <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold uppercase">{m.role}</span>
                  {m.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() =>
                        flagMutation.mutate({
                          id: m.id,
                          isFlagged: !m.isFlagged,
                        })
                      }
                      className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                        m.isFlagged ? 'text-red-600' : 'text-slate-400 hover:text-red-600'
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5" />
                      {m.isFlagged ? 'Đã gắn cờ' : 'Gắn cờ'}
                    </button>
                  )}
                </div>
                <p className="whitespace-pre-line text-slate-800">{m.content}</p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};
