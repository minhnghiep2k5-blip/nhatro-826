import { useState } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ROUTES } from '@/routes/routes';
import { Button, Input } from '@/shared/components/ui';
import { getErrorMessage } from '@/shared/utils';
import { authService } from '../services/auth.service';

const schema = z.object({
  email: z.string().email('Email không hợp lệ'),
});

type FormValues = z.infer<typeof schema>;

export const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await authService.forgotPassword(values.email);
      setSent(true);
      toast.success('Đã gửi hướng dẫn đặt lại mật khẩu');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-xl font-bold text-slate-900">Kiểm tra email</h1>
        <p className="text-sm text-slate-600">
          Nếu email tồn tại trong hệ thống, liên kết đặt lại mật khẩu đã được
          gửi (có hiệu lực 15 phút).
        </p>
        <Link to={ROUTES.LOGIN}>
          <Button variant="outline" className="w-full">
            Quay lại đăng nhập
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">Quên mật khẩu</h1>
        <p className="mt-1 text-sm text-slate-500">
          Nhập email đăng ký để nhận liên kết đặt lại mật khẩu
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="email@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Gửi yêu cầu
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
