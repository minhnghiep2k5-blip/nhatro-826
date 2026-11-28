import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ROUTES } from '@/routes/routes';
import { Button, Input } from '@/shared/components/ui';
import { useRegister } from '../hooks/useAuthMutations';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự'),
    email: z.string().email('Email không hợp lệ'),
    phone: z
      .string()
      .regex(/^(0|\+84)\d{9}$/, 'Số điện thoại không hợp lệ')
      .or(z.literal(''))
      .optional(),
    password: z
      .string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
      .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Mật khẩu phải gồm cả chữ và số'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp',
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage = () => {
  const navigate = useNavigate();
  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(
      {
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
      },
      {
        onSuccess: () => navigate(ROUTES.LOGIN),
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900">Đăng ký tài khoản</h1>
        <p className="mt-1 text-sm text-slate-500">
          Tạo tài khoản để gửi yêu cầu thuê và theo dõi hợp đồng
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Input
          label="Họ và tên"
          placeholder="Nguyễn Văn A"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <Input
          label="Email"
          type="email"
          placeholder="email@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Số điện thoại"
          placeholder="0912345678"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Input
          label="Mật khẩu"
          type="password"
          placeholder="Tối thiểu 8 ký tự (chữ và số)"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Xác nhận mật khẩu"
          type="password"
          placeholder="Nhập lại mật khẩu"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          className="w-full"
          isLoading={registerMutation.isPending}
        >
          Đăng ký
        </Button>
      </form>

      <p className="text-center text-sm text-slate-600">
        Đã có tài khoản?{' '}
        <Link
          to={ROUTES.LOGIN}
          className="font-medium text-blue-600 hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
};
