import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Badge, Button, Input, Modal } from '@/shared/components/ui';
import { useAdminAmenities, useRoomMutations } from '../../hooks/useRooms';

interface AmenityManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AmenityManager = ({ isOpen, onClose }: AmenityManagerProps) => {
  const [name, setName] = useState('');
  const { data: amenities = [] } = useAdminAmenities();
  const { createAmenity, deleteAmenity } = useRoomMutations();

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createAmenity.mutate(
      { name: name.trim() },
      { onSuccess: () => setName('') },
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Quản lý danh mục tiện ích">
      <div className="space-y-4">
        <form onSubmit={handleAdd} className="flex gap-2">
          <Input
            placeholder="Nhập tên tiện ích mới (vd: Máy sấy)..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" isLoading={createAmenity.isPending}>
            Thêm
          </Button>
        </form>

        <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
          {amenities.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-800">{a.name}</span>
                {a.isActive === false && (
                  <Badge variant="neutral">Đã ẩn</Badge>
                )}
              </div>
              {a.isActive !== false && (
                <button
                  type="button"
                  onClick={() => deleteAmenity.mutate(a.id)}
                  className="rounded p-1 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};
