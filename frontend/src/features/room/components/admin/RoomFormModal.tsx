import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Modal } from '@/shared/components/ui';
import { useAdminAmenities, useRoomMutations } from '../../hooks/useRooms';
import type { RoomDetail } from '../../types/room.types';

const roomSchema = z.object({
  code: z.string().trim().min(1, 'Nhập mã phòng').max(20),
  name: z.string().trim().min(2, 'Nhập tên phòng').max(100),
  floor: z.number().int().min(1, 'Tầng ≥ 1'),
  area: z.number().min(1, 'Diện tích > 0'),
  price: z.number().min(0, 'Giá thuê ≥ 0'),
  deposit: z.number().min(0, 'Tiền cọc ≥ 0'),
  maxOccupants: z.number().int().min(1, 'Số người ≥ 1'),
  description: z.string().optional(),
});

type RoomFormValues = z.infer<typeof roomSchema>;

interface RoomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingRoom?: RoomDetail | null;
}

export const RoomFormModal = ({
  isOpen,
  onClose,
  editingRoom,
}: RoomFormModalProps) => {
  const { data: amenities = [] } = useAdminAmenities();
  const { createRoom, updateRoom } = useRoomMutations();
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>(
    () => editingRoom?.amenities.map((a) => a.id) ?? [],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      code: editingRoom?.code ?? '',
      name: editingRoom?.name ?? '',
      floor: editingRoom?.floor ?? 1,
      area: editingRoom?.area ?? 20,
      price: editingRoom?.price ?? 2000000,
      deposit: editingRoom?.deposit ?? 2000000,
      maxOccupants: editingRoom?.maxOccupants ?? 2,
      description: editingRoom?.description ?? '',
    },
  });

  const toggleAmenity = (id: number) => {
    setSelectedAmenities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const onSubmit = (values: RoomFormValues) => {
    const payload = { ...values, amenityIds: selectedAmenities };
    if (editingRoom) {
      updateRoom.mutate(
        { id: editingRoom.id, payload },
        { onSuccess: onClose },
      );
    } else {
      createRoom.mutate(payload, { onSuccess: onClose });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingRoom ? `Sửa phòng ${editingRoom.code}` : 'Thêm phòng mới'}
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Mã phòng"
            placeholder="P101"
            error={errors.code?.message}
            {...register('code')}
          />
          <Input
            label="Tên phòng"
            placeholder="Phòng 101 - Có gác xép"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Tầng"
            type="number"
            error={errors.floor?.message}
            {...register('floor', { valueAsNumber: true })}
          />
          <Input
            label="Diện tích (m²)"
            type="number"
            step="0.5"
            error={errors.area?.message}
            {...register('area', { valueAsNumber: true })}
          />
          <Input
            label="Giá thuê/tháng (VNĐ)"
            type="number"
            error={errors.price?.message}
            {...register('price', { valueAsNumber: true })}
          />
          <Input
            label="Tiền cọc mặc định (VNĐ)"
            type="number"
            error={errors.deposit?.message}
            {...register('deposit', { valueAsNumber: true })}
          />
          <Input
            label="Số người tối đa"
            type="number"
            error={errors.maxOccupants?.message}
            {...register('maxOccupants', { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">
            Mô tả
          </label>
          <textarea
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            {...register('description')}
          />
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-700">
            Tiện ích phòng
          </span>
          <div className="flex flex-wrap gap-2">
            {amenities
              .filter((a) => a.isActive !== false)
              .map((a) => {
                const active = selectedAmenities.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleAmenity(a.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {a.name}
                  </button>
                );
              })}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            isLoading={createRoom.isPending || updateRoom.isPending}
          >
            {editingRoom ? 'Lưu thay đổi' : 'Tạo phòng'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
