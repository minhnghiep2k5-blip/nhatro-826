import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/routes/routes';
import { Badge, Button, Input } from '@/shared/components/ui';
import { useAuthStore } from '../stores/auth.store';
import {
  useChangePassword,
  useUpdateProfile,
} from '../hooks/useAuthMutations';

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự'),
  phone: z
    .string()
    .regex(/^(0|\+84)\d{9}$/, 'Số điện thoại không hợp lệ')
    .or(z.literal(''))
    .optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Nhập mật khẩu hiện tại'),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu mới tối thiểu 8 ký tự')
      .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Phải gồm cả chữ và số'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp',
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export const ProfilePage = () => {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onSaveProfile = (values: ProfileFormValues) => {
    updateProfile.mutate({
      fullName: values.fullName,
      phone: values.phone || undefined,
    });
  };

  const onChangePassword = (values: PasswordFormValues) => {
    changePassword.mutate(
      {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      },
      {
        onSuccess: () => navigate(ROUTES.LOGIN, { replace: true }),
      },
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hồ sơ cá nhân</h1>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={user?.role === 'admin' ? 'info' : 'default'}>
            {user?.role === 'admin' ? 'Chủ trọ / Quản trị' : 'Khách hàng'}
          </Badge>
          {user?.isTenant && <Badge variant="success">Khách thuê</Badge>}
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Thông tin cơ bản
        </h2>
        <form
          onSubmit={profileForm.handleSubmit(onSaveProfile)}
          className="space-y-4"
        >
          <Input
            label="Họ và tên"
            error={profileForm.formState.errors.fullName?.message}
            {...profileForm.register('fullName')}
          />
          <Input
            label="Số điện thoại"
            error={profileForm.formState.errors.phone?.message}
            {...profileForm.register('phone')}
          />
          <Button type="submit" isLoading={updateProfile.isPending}>
            Lưu thay đổi
          </Button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Đổi mật khẩu
        </h2>
        <form
          onSubmit={passwordForm.handleSubmit(onChangePassword)}
          className="space-y-4"
        >
          <Input
            label="Mật khẩu hiện tại"
            type="password"
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register('currentPassword')}
          />
          <Input
            label="Mật khẩu mới"
            type="password"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register('newPassword')}
          />
          <Input
            label="Xác nhận mật khẩu mới"
            type="password"
            error={passwordForm.formState.errors.confirmPassword?.message}
            {...passwordForm.register('confirmPassword')}
          />
          <Button
            type="submit"
            variant="secondary"
            isLoading={changePassword.isPending}
          >
            Đổi mật khẩu
          </Button>
        </form>
      </section>
    </div>
  );
};
