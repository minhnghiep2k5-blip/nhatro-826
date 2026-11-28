import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button, Input, Spinner } from '@/shared/components/ui';
import { getErrorMessage } from '@/shared/utils';
import { settingService } from '../services/setting.service';

export const AdminSettingsPage = () => {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const res = await settingService.getAdminSettings();
      return res.data.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: Record<string, string | null>) =>
      settingService.updateAdminSettings(payload),
    onSuccess: () => {
      setDraft({});
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      queryClient.invalidateQueries({ queryKey: ['house-info'] });
      toast.success('Đã lưu cấu hình hệ thống');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const payload: Record<string, string | null> = {};
    for (const item of data) {
      payload[item.key] = draft[item.key] ?? item.value ?? '';
    }
    updateMutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Cấu hình Nhà trọ 826
        </h1>
        <p className="text-sm text-slate-500">
          Thông tin nhà trọ, tài khoản nhận chuyển khoản VietQR và cấu hình AI
          Chatbot
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
      >
        {data?.map((item) => (
          <Input
            key={item.key}
            label={item.description ?? item.key}
            helperText={`Key: ${item.key}`}
            value={draft[item.key] ?? item.value ?? ''}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, [item.key]: e.target.value }))
            }
          />
        ))}
        <Button type="submit" isLoading={updateMutation.isPending}>
          Lưu cấu hình
        </Button>
      </form>
    </div>
  );
};
