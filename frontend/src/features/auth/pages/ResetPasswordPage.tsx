import { Link, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ROUTES } from '@/routes/routes';
import { Button, Input } from '@/shared/components/ui';
import { getErrorMessage } from '@/shared/utils';
import { authService } from '../services/auth.service';

const schema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Mật khẩu mới tối thiểu 8 ký tự')
      .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Phải bao gồm cả chữ và số'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp',
  });

type FormValues = z.infer<typeof schema>;

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    if (!token) {
      toast.error('Liên kết đặt lại mật khẩu không hợp lệ');
      return;
    }
    try {
      await authService.resetPassword(token, values.newPassword);
      toast.success('Đặt lại mật khẩu thành công');
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">Đặt lại mật khẩu</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Mật khẩu mới"
          type="password"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <Input
          label="Xác nhận mật khẩu mới"
          type="password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Cập nhật mật khẩu
        </Button>
      </form>

      <p className="text-center text-sm text-slate-600">
        <Link to={ROUTES.LOGIN} className="text-blue-600 hover:underline">
          Quay lại đăng nhập
        </Link>
      </p>
    </div>
  );
};
