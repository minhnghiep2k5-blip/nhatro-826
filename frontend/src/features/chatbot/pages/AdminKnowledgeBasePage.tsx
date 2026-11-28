import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Spinner,
} from '@/shared/components/ui';
import { getErrorMessage } from '@/shared/utils';
import {
  chatbotService,
  type KnowledgeBaseItem,
} from '../services/chatbot.service';

export const AdminKnowledgeBasePage = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [category, setCategory] =
    useState<KnowledgeBaseItem['category']>('faq');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [keywords, setKeywords] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-kb'],
    queryFn: async () => (await chatbotService.getKnowledgeBase()).data,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      chatbotService.createKnowledgeBase({
        category,
        title: title.trim(),
        content: content.trim(),
        keywords: keywords.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-kb'] });
      setOpen(false);
      setTitle('');
      setContent('');
      setKeywords('');
      toast.success('Đã thêm kiến thức cho AI Chatbot');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => chatbotService.deleteKnowledgeBase(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-kb'] });
      toast.success('Đã ẩn mục kiến thức');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    createMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kho kiến thức AI Chatbot (RAG)
          </h1>
          <p className="text-sm text-slate-500">
            Quản lý FAQ, nội quy, giờ giấc, vị trí và thủ tục thuê phòng Nhà trọ
            826
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Thêm kiến thức
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !data?.data.length ? (
        <EmptyState title="Kho kiến thức đang trống" />
      ) : (
        <div className="space-y-3">
          {data.data.map((kb) => (
            <div
              key={kb.id}
              className="rounded-xl border border-slate-200 bg-white p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="info">{kb.category}</Badge>
                  <h3 className="font-semibold text-slate-900">{kb.title}</h3>
                  {!kb.isActive && <Badge variant="neutral">Đã ẩn</Badge>}
                </div>
                {kb.isActive && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(kb.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                )}
              </div>
              <p className="text-sm text-slate-600 whitespace-pre-line">
                {kb.content}
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Thêm mục kiến thức mới"
      >
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Danh mục
            </label>
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as KnowledgeBaseItem['category'])
              }
            >
              <option value="faq">FAQ</option>
              <option value="house_rule">Nội quy</option>
              <option value="pricing">Chi phí / Cọc</option>
              <option value="location">Vị trí</option>
              <option value="procedure">Thủ tục thuê</option>
              <option value="general">Thông tin chung</option>
            </select>
          </div>
          <Input
            label="Câu hỏi / Tiêu đề"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">
              Nội dung trả lời
            </label>
            <textarea
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
          <Input
            label="Từ khóa tìm kiếm (tùy chọn)"
            placeholder="gio dong cong, gui xe, tien coc"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Lưu kiến thức
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
