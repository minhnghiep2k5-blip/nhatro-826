import { useEffect, useState } from 'react';
import { getErrorMessage } from '@/shared/utils';
import { Link, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ROUTES } from '@/routes/routes';
import { Button, Input } from '@/shared/components/ui';
import { useLogin } from '../hooks/useAuthMutations';

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  const [slowLogin, setSlowLogin] = useState(false);
  useEffect(() => {
    if (!loginMutation.isPending) return;
    const timer = window.setTimeout(() => setSlowLogin(true), 8000);
    return () => window.clearTimeout(timer);
  }, [loginMutation.isPending]);

  const from =
    (location.state as { from?: string } | null)?.from ?? ROUTES.HOME;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (values: LoginFormValues) => {
    setSlowLogin(false);
    loginMutation.mutate(values, {
      onSuccess: (res) => {
        const role = res.data.data.user.role;
        navigate(role === 'admin' ? ROUTES.ADMIN_DASHBOARD : from, {
          replace: true,
        });
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">Đăng nhập</h1>
        <p className="mt-1 text-sm text-slate-500">
          Chào mừng bạn đến với Nhà trọ 826
        </p>
      </div>

      {loginMutation.isPending && slowLogin && (
        <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950">
          Máy chủ đang phản hồi chậm, có thể đang khởi động lại. Bạn giữ trang này mở và đợi thêm một chút, chưa cần bấm đăng nhập lần nữa.
        </p>
      )}
      {loginMutation.isError && !loginMutation.isPending && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-800">
          {getErrorMessage(loginMutation.error)}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="email@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Mật khẩu"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full"
          isLoading={loginMutation.isPending}
        >
          Đăng nhập
        </Button>
      </form>

      <p className="text-center text-sm text-slate-600">
        Chưa có tài khoản?{' '}
        <Link
          to={ROUTES.REGISTER}
          className="font-medium text-blue-600 hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
};
