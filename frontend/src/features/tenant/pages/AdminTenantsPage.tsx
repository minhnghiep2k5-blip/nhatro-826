import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { IdCard, Link2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PrivateImage } from '@/shared/components/media/PrivateImage';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Spinner,
} from '@/shared/components/ui';
import { getErrorMessage } from '@/shared/utils';
import { tenantService, type TenantItem } from '../services/tenant.service';

const tenantSchema = z.object({
  fullName: z.string().trim().min(2, 'Nhập họ tên'),
  phone: z.string().regex(/^(0|\+84)\d{9}$/, 'Số điện thoại không hợp lệ'),
  idCardNumber: z.string().trim().min(9, 'Nhập số CCCD hợp lệ').max(20),
  email: z.string().email('Email không hợp lệ').or(z.literal('')).optional(),
  permanentAddress: z.string().optional(),
  occupation: z.string().optional(),
  vehiclePlate: z.string().optional(),
});

type TenantFormValues = z.infer<typeof tenantSchema>;

export const AdminTenantsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [editingTenant, setEditingTenant] = useState<TenantItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [idCardTenant, setIdCardTenant] = useState<TenantItem | null>(null);
  const [linkTenant, setLinkTenant] = useState<TenantItem | null>(null);
  const [linkEmail, setLinkEmail] = useState('');

  const keyword = searchParams.get('keyword') ?? '';
  const page = Number(searchParams.get('page') ?? '1');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-tenants', { keyword, page }],
    queryFn: async () =>
      (
        await tenantService.getAdminList({
          keyword: keyword || undefined,
          page,
          limit: 10,
        })
      ).data,
  });

  const form = useForm<TenantFormValues>({
    resolver: zodResolver(tenantSchema),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['admin-tenants'] });

  const createMutation = useMutation({
    mutationFn: (v: TenantFormValues) =>
      editingTenant
        ? tenantService.update(editingTenant.id, { ...v, email: v.email || null })
        : tenantService.create({ ...v, email: v.email || undefined }),
    onSuccess: () => {
      invalidate();
      form.reset();
      setCreateOpen(false);
      toast.success(editingTenant ? 'Đã cập nhật hồ sơ khách thuê' : 'Đã tạo hồ sơ khách thuê');
      setEditingTenant(null);
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => tenantService.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success('Đã xóa hồ sơ khách thuê');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const uploadMutation = useMutation({
    mutationFn: ({ id, front, back }: { id: number; front?: File; back?: File }) =>
      tenantService.uploadIdCards(id, front, back),
    onSuccess: (res) => {
      invalidate();
      setIdCardTenant(res.data.data);
      toast.success('Đã cập nhật ảnh CCCD');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const linkMutation = useMutation({
    mutationFn: ({ id, email }: { id: number; email: string }) =>
      tenantService.linkUser(id, email),
    onSuccess: () => {
      invalidate();
      setLinkTenant(null);
      setLinkEmail('');
      toast.success('Đã liên kết tài khoản khách thuê');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý khách thuê
          </h1>
          <p className="text-sm text-slate-500">
            Quản lý hồ sơ, ảnh giấy tờ được bảo vệ và tài khoản liên kết
          </p>
        </div>
        <Button onClick={() => { setEditingTenant(null); form.reset({ fullName: '', phone: '', idCardNumber: '', email: '', permanentAddress: '', occupation: '', vehiclePlate: '' }); setCreateOpen(true); }}>
          <Plus className="h-4 w-4" />
          Thêm khách thuê
        </Button>
      </div>

      <div className="max-w-sm">
        <Input
          placeholder="Tìm theo tên, SĐT, số CCCD..."
          value={keyword}
          onChange={(e) => updateParam('keyword', e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !data?.data.length ? (
        <EmptyState title="Chưa có hồ sơ khách thuê nào" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Họ tên / SĐT</th>
                <th className="px-4 py-3">CCCD</th>
                <th className="px-4 py-3">Tài khoản</th>
                <th className="px-4 py-3">Nghề nghiệp / Xe</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.data.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">
                      {t.fullName}
                    </div>
                    <div className="text-xs text-slate-500">{t.phone}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-700">
                    {t.idCardNumber}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={t.userId ? 'success' : 'neutral'}>
                      {t.userId ? `Đã liên kết (#${t.userId})` : 'Chưa liên kết'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <div>{t.occupation ?? '—'}</div>
                    <div>{t.vehiclePlate ?? ''}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" aria-label="Sửa hồ sơ" onClick={() => {
                        setEditingTenant(t);
                        form.reset({ fullName: t.fullName, phone: t.phone, idCardNumber: t.idCardNumber,
                          email: t.email ?? '', permanentAddress: t.permanentAddress ?? '',
                          occupation: t.occupation ?? '', vehiclePlate: t.vehiclePlate ?? '' });
                        setCreateOpen(true);
                      }}><Pencil className="h-4 w-4" /></Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Ảnh CCCD"
                        onClick={() => setIdCardTenant(t)}
                      >
                        <IdCard className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Liên kết tài khoản"
                        onClick={() => {
                          setLinkTenant(t);
                          setLinkEmail(t.email ?? '');
                        }}
                      >
                        <Link2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label="Xóa"
                        onClick={() => {
                          if (window.confirm(`Xóa hồ sơ ${t.fullName}?`)) {
                            deleteMutation.mutate(t.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data?.meta && (
        <Pagination
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          onPageChange={(p) => updateParam('page', String(p))}
        />
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={editingTenant ? 'Sửa hồ sơ khách thuê' : 'Thêm hồ sơ khách thuê'}
      >
        <form
          onSubmit={form.handleSubmit((v) => createMutation.mutate(v))}
          className="space-y-3"
        >
          <Input
            label="Họ và tên"
            error={form.formState.errors.fullName?.message}
            {...form.register('fullName')}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Số điện thoại"
              error={form.formState.errors.phone?.message}
              {...form.register('phone')}
            />
            <Input
              label="Số CCCD"
              error={form.formState.errors.idCardNumber?.message}
              {...form.register('idCardNumber')}
            />
          </div>
          <Input
            label="Email"
            type="email"
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />
          <Input
            label="Quê quán / Thường trú"
            {...form.register('permanentAddress')}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Nghề nghiệp / Trường" {...form.register('occupation')} />
            <Input label="Biển số xe" {...form.register('vehiclePlate')} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Hủy
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Lưu hồ sơ
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(idCardTenant)}
        onClose={() => setIdCardTenant(null)}
        title={`Ảnh CCCD được bảo vệ — ${idCardTenant?.fullName ?? ''}`}
        maxWidthClass="max-w-2xl"
      >
        {idCardTenant && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-600">Mặt trước</p>
                {idCardTenant.hasIdCardFront ? (
                  <PrivateImage
                    src={`/admin/tenants/${idCardTenant.id}/id-card/front`}
                    alt="CCCD mặt trước"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-xs text-slate-400">
                    Chưa có ảnh mặt trước
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="text-xs"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadMutation.mutate({ id: idCardTenant.id, front: f });
                  }}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-600">Mặt sau</p>
                {idCardTenant.hasIdCardBack ? (
                  <PrivateImage
                    src={`/admin/tenants/${idCardTenant.id}/id-card/back`}
                    alt="CCCD mặt sau"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-xs text-slate-400">
                    Chưa có ảnh mặt sau
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="text-xs"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadMutation.mutate({ id: idCardTenant.id, back: f });
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(linkTenant)}
        onClose={() => setLinkTenant(null)}
        title={`Liên kết tài khoản — ${linkTenant?.fullName ?? ''}`}
      >
        <div className="space-y-4">
          <Input
            label="Email tài khoản khách hàng"
            type="email"
            placeholder="customer@example.com"
            value={linkEmail}
            onChange={(e) => setLinkEmail(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setLinkTenant(null)}>
              Hủy
            </Button>
            <Button
              disabled={!linkEmail.trim()}
              isLoading={linkMutation.isPending}
              onClick={() => {
                if (!linkTenant) return;
                linkMutation.mutate({
                  id: linkTenant.id,
                  email: linkEmail.trim(),
                });
              }}
            >
              Liên kết
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
