import { createBrowserRouter } from 'react-router';
import {
  AdminUsersPage,
  ForgotPasswordPage,
  LoginPage,
  ProfilePage,
  RegisterPage,
  ResetPasswordPage,
} from '@/features/auth';
import {
  AdminInvoicesPage,
  AdminMeterReadingsPage,
  AdminPricingPage,
  MyInvoicesPage,
  MyMeterReadingsPage,
} from '@/features/billing';
import {
  AdminChatLogsPage,
  AdminKnowledgeBasePage,
} from '@/features/chatbot';
import { AdminContractsPage, MyContractsPage } from '@/features/contract';
import { AdminDashboardPage } from '@/features/dashboard';
import {
  AdminRequestsPage,
  MyRequestsPage,
} from '@/features/rental-request';
import {
  AdminRoomsPage,
  HomePage,
  RoomDetailPage,
  RoomListPage,
} from '@/features/room';
import { AdminSettingsPage } from '@/features/setting';
import { AdminTenantsPage } from '@/features/tenant';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { AdminRoute } from './AdminRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTES } from './routes';
import { TenantRoute } from './TenantRoute';

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: ROUTES.HOME, element: <HomePage /> },
      { path: ROUTES.ROOMS, element: <RoomListPage /> },
      { path: ROUTES.ROOM_DETAIL, element: <RoomDetailPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: ROUTES.PROFILE, element: <ProfilePage /> },
          { path: ROUTES.MY_REQUESTS, element: <MyRequestsPage /> },
        ],
      },
      {
        element: <TenantRoute />,
        children: [
          { path: ROUTES.MY_CONTRACTS, element: <MyContractsPage /> },
          { path: ROUTES.MY_INVOICES, element: <MyInvoicesPage /> },
          { path: ROUTES.MY_METER_READINGS, element: <MyMeterReadingsPage /> },
        ],
      },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.LOGIN, element: <LoginPage /> },
      { path: ROUTES.REGISTER, element: <RegisterPage /> },
      { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
      { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
    ],
  },
  {
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: ROUTES.ADMIN_DASHBOARD, element: <AdminDashboardPage /> },
          { path: ROUTES.ADMIN_ROOMS, element: <AdminRoomsPage /> },
          { path: ROUTES.ADMIN_REQUESTS, element: <AdminRequestsPage /> },
          { path: ROUTES.ADMIN_TENANTS, element: <AdminTenantsPage /> },
          { path: ROUTES.ADMIN_CONTRACTS, element: <AdminContractsPage /> },
          { path: ROUTES.ADMIN_METER_READINGS, element: <AdminMeterReadingsPage /> },
          { path: ROUTES.ADMIN_INVOICES, element: <AdminInvoicesPage /> },
          { path: ROUTES.ADMIN_PRICING, element: <AdminPricingPage /> },
          { path: ROUTES.ADMIN_KNOWLEDGE_BASE, element: <AdminKnowledgeBasePage /> },
          { path: ROUTES.ADMIN_CHAT_LOGS, element: <AdminChatLogsPage /> },
          { path: ROUTES.ADMIN_USERS, element: <AdminUsersPage /> },
          { path: ROUTES.ADMIN_SETTINGS, element: <AdminSettingsPage /> },
        ],
      },
    ],
  },
]);
