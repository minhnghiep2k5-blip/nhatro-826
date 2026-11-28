import { useSearchParams } from 'react-router';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Pagination,
  Spinner,
} from '@/shared/components/ui';
import { formatDate } from '@/shared/utils';
import {
  useAdminUsers,
  useUpdateAdminUserStatus,
} from '../hooks/useAuthMutations';
import { useAuthStore } from '../stores/auth.store';

export const AdminUsersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentUserId = useAuthStore((s) => s.user?.id);

  const keyword = searchParams.get('keyword') ?? '';
  const page = Number(searchParams.get('page') ?? '1');

  const { data, isLoading } = useAdminUsers({
    keyword: keyword || undefined,
    page,
    limit: 10,
  });

  const updateStatus = useUpdateAdminUserStatus();

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Quản lý tài khoản
        </h1>
        <p className="text-sm text-slate-500">
          Xem danh sách và khóa / mở khóa tài khoản người dùng
        </p>
      </div>

      <div className="max-w-sm">
        <Input
          placeholder="Tìm theo tên, email, SĐT..."
          value={keyword}
          onChange={(e) => setParam('keyword', e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : !data?.data.length ? (
        <EmptyState title="Không tìm thấy tài khoản nào" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Họ tên</th>
                <th className="px-4 py-3">Email / SĐT</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Ngày tạo</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.data.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {u.fullName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <div>{u.email}</div>
                    <div className="text-xs text-slate-400">
                      {u.phone ?? '—'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === 'admin' ? 'info' : 'neutral'}>
                      {u.role === 'admin' ? 'Admin' : 'Khách hàng'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(u.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.id !== currentUserId && (
                      <Button
                        variant={u.isActive ? 'danger' : 'outline'}
                        size="sm"
                        isLoading={updateStatus.isPending}
                        onClick={() =>
                          updateStatus.mutate({
                            id: u.id,
                            isActive: !u.isActive,
                          })
                        }
                      >
                        {u.isActive ? 'Khóa' : 'Mở khóa'}
                      </Button>
                    )}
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
          onPageChange={(p) => setParam('page', String(p))}
        />
      )}
    </div>
  );
};
