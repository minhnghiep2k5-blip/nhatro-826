import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router';
import { ROUTES } from '@/routes/routes';
import { z } from 'zod';
import { useAuthStore } from '@/features/auth';
import { Button, Input, Modal } from '@/shared/components/ui';
import { useRentalRequestMutations } from '../hooks/useRentalRequests';

interface RentalRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: number;
  roomName: string;
  maxOccupants: number;
}

export const RentalRequestModal = ({
  isOpen,
  onClose,
  roomId,
  roomName,
  maxOccupants,
}: RentalRequestModalProps) => {
  const user = useAuthStore((s) => s.user);
  const { createRequest } = useRentalRequestMutations();

  const schema = z.object({
    fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên'),
    phone: z.string().regex(/^(0|\+84)\d{9}$/, 'Số điện thoại không hợp lệ'),
    expectedMoveInDate: z.string().min(1, 'Chọn ngày dự kiến vào ở'),
    occupants: z
      .number()
      .int()
      .min(1, 'Tối thiểu 1 người')
      .max(maxOccupants, `Tối đa ${maxOccupants} người cho phòng này`),
    leaseMonths: z.number().int().min(1).max(60).optional(),
    note: z.string().max(500).optional(),
  });

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      occupants: 1,
      leaseMonths: 6,
    },
  });

  const onSubmit = (values: FormValues) => {
    createRequest.mutate({ roomId, ...values });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Đăng ký thuê — ${roomName}`}
    >
      {createRequest.isSuccess ? (
        <div className="space-y-4">
          <p role="status">
            <strong>{roomName}</strong> · Chờ xử lý
          </p>
          <p className="text-sm text-slate-600">
            Chủ trọ đã nhận được yêu cầu. Bạn có thể theo dõi lịch hẹn và kết
            quả tại đây.
          </p>
          <Link
            className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-white"
            to={ROUTES.MY_REQUESTS}
          >
            Xem yêu cầu của tôi
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Họ và tên"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Số điện thoại liên hệ"
            placeholder="0912345678"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Ngày dự kiến vào ở"
              type="date"
              error={errors.expectedMoveInDate?.message}
              {...register('expectedMoveInDate')}
            />
            <Input
              label={`Số người ở (tối đa ${maxOccupants})`}
              type="number"
              min={1}
              max={maxOccupants}
              error={errors.occupants?.message}
              {...register('occupants', { valueAsNumber: true })}
            />
          </div>
          <Input
            label="Thời hạn thuê mong muốn (tháng)"
            type="number"
            min={1}
            max={60}
            error={errors.leaseMonths?.message}
            {...register('leaseMonths', { valueAsNumber: true })}
          />
          <div className="space-y-1">
            <label
              htmlFor="request-note"
              className="block text-sm font-medium text-slate-700"
            >
              Ghi chú (tùy chọn)
            </label>
            <textarea
              id="request-note"
              rows={3}
              placeholder="Ví dụ: muốn xem phòng vào cuối tuần, có 1 xe máy..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              {...register('note')}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit" isLoading={createRequest.isPending}>
              Gửi yêu cầu thuê
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
