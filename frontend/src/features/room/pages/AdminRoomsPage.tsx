import { useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  Eye,
  EyeOff,
  Image as ImageIcon,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Spinner,
} from '@/shared/components/ui';
import { ROOM_STATUS_BADGES } from '@/shared/constants/status-badges';
import type { RoomStatus } from '@/shared/types/api.types';
import { formatVnd } from '@/shared/utils';
import { AmenityManager } from '../components/admin/AmenityManager';
import { RoomFormModal } from '../components/admin/RoomFormModal';
import { RoomImageManager } from '../components/admin/RoomImageManager';
import {
  useAdminRoomDetail,
  useAdminRooms,
  useRoomMutations,
} from '../hooks/useRooms';

export const AdminRoomsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reserveRoomId, setReserveRoomId] = useState<number | null>(null);
  const [reserveReason, setReserveReason] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editRoomId, setEditRoomId] = useState<number | null>(null);
  const [imageRoomId, setImageRoomId] = useState<number | null>(null);
  const [amenityOpen, setAmenityOpen] = useState(false);

  const keyword = searchParams.get('keyword') ?? '';
  const status = (searchParams.get('status') as RoomStatus | 'all') ?? 'all';
  const page = Number(searchParams.get('page') ?? '1');

  const { data, isLoading, isError, refetch } = useAdminRooms({
    keyword: keyword || undefined,
    status,
    page,
    limit: 10,
  });
  const { data: editingRoom } = useAdminRoomDetail(editRoomId);
  const { updateStatus, updateVisibility, deleteRoom } = useRoomMutations();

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
          <h1 className="text-2xl font-bold text-slate-900">Quản lý phòng</h1>
          <p className="text-sm text-slate-500">
            Thêm, sửa, quản lý hình ảnh, tiện ích và trạng thái phòng trọ 826
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setAmenityOpen(true)}>
            <Sparkles className="h-4 w-4" />
            Tiện ích
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Thêm phòng
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="w-full max-w-xs">
          <Input
            placeholder="Tìm mã phòng, tên phòng..."
            value={keyword}
            onChange={(e) => updateParam('keyword', e.target.value)}
          />
        </div>
        <select
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          value={status}
          onChange={(e) => updateParam('status', e.target.value)}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="available">Còn trống</option>
          <option value="reserved">Đã giữ chỗ</option>
          <option value="occupied">Đang thuê</option>
          <option value="maintenance">Bảo trì</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : isError ? (
        <EmptyState title="Chưa tải được dữ liệu" description="Kiểm tra kết nối và thử lại." action={<Button onClick={() => void refetch()}>Thử lại</Button>} />
      ) : !data?.data.length ? (
        <EmptyState title="Chưa có phòng nào" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Phòng</th>
                <th className="px-4 py-3">Giá thuê</th>
                <th className="px-4 py-3">Thông số</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Hiển thị</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.data.map((room) => {
                const badge = ROOM_STATUS_BADGES[room.status];
                return (
                  <tr key={room.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {room.code} — {room.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-blue-600">
                      {formatVnd(room.price)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      Tầng {room.floor} • {room.area} m² • {room.maxOccupants}{' '}
                      người
                    </td>
                    <td className="px-4 py-3">
                      {room.status === 'occupied' ? (
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      ) : (
                        <select
                          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                          value={room.status}
                          aria-label={`Trạng thái phòng ${room.code}`}
                          onChange={(e) => {
                            if (e.target.value === 'reserved') { setReserveReason(''); setReserveRoomId(room.id); }
                            else updateStatus.mutate({ id: room.id, status: e.target.value as RoomStatus });
                          }}
                        >
                          <option value="available">Còn trống</option>
                          <option value="reserved">Đã giữ chỗ</option>
                          <option value="maintenance">Bảo trì</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateVisibility.mutate({
                            id: room.id,
                            isVisible: !room.isVisible,
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-600 cursor-pointer"
                      >
                        {room.isVisible ? (
                          <>
                            <Eye className="h-4 w-4 text-emerald-600" /> Hiện
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-4 w-4 text-slate-400" /> Ẩn
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Ảnh phòng"
                          onClick={() => setImageRoomId(room.id)}
                        >
                          <ImageIcon className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Sửa phòng"
                          onClick={() => setEditRoomId(room.id)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Xóa phòng"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Xác nhận xóa mềm phòng ${room.code}?`,
                              )
                            ) {
                              deleteRoom.mutate(room.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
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

      <Modal isOpen={reserveRoomId !== null} onClose={() => setReserveRoomId(null)} title="Giữ chỗ thủ công">
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); if (reserveRoomId && reserveReason.trim()) updateStatus.mutate({id:reserveRoomId,status:'reserved',reason:reserveReason.trim()}, {onSuccess:()=>setReserveRoomId(null)}); }}>
          <p className="text-sm text-slate-600">Ghi rõ lý do giữ phòng. Thao tác này không xác nhận đã nhận cọc hoặc tạo hợp đồng.</p>
          <Input label="Lý do giữ chỗ" value={reserveReason} onChange={e=>setReserveReason(e.target.value)} required maxLength={500} />
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={()=>setReserveRoomId(null)}>Hủy</Button><Button type="submit" disabled={!reserveReason.trim()} isLoading={updateStatus.isPending}>Xác nhận giữ chỗ</Button></div>
        </form>
      </Modal>
      {createOpen && (
        <RoomFormModal
          isOpen={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      )}

      {editRoomId && editingRoom && (
        <RoomFormModal
          key={editingRoom.id}
          isOpen
          editingRoom={editingRoom}
          onClose={() => setEditRoomId(null)}
        />
      )}

      <RoomImageManager
        roomId={imageRoomId}
        onClose={() => setImageRoomId(null)}
      />

      <AmenityManager
        isOpen={amenityOpen}
        onClose={() => setAmenityOpen(false)}
      />
    </div>
  );
};
