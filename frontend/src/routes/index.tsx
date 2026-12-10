import { AdminRequestsPage, MyRequestsPage } from "@/features/rental-request";
import { AdminSettingsPage } from "@/features/setting";
import { AdminChatLogsPage, AdminKnowledgeBasePage } from "@/features/chatbot";
import { Spinner } from "@/shared/components/ui";
import { createBrowserRouter } from "react-router";
import {
  AdminRoomsPage,
  HomePage,
  RoomDetailPage,
  RoomListPage,
} from "@/features/room";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import { MainLayout } from "@/layouts/MainLayout";
import { AdminRoute } from "./AdminRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { ROUTES } from "./routes";
import { TenantRoute } from "./TenantRoute";

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    hydrateFallbackElement: (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner />
      </div>
    ),
    children: [
      { path: ROUTES.HOME, element: <HomePage /> },
      { path: ROUTES.ROOMS, element: <RoomListPage /> },
      { path: ROUTES.ROOM_DETAIL, element: <RoomDetailPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: ROUTES.PROFILE,
            lazy: async () => ({
              Component: (await import("@/features/auth")).ProfilePage,
            }),
          },
          {
            path: ROUTES.MY_REQUESTS,
            element: <MyRequestsPage />,
          },
        ],
      },
      {
        element: <TenantRoute />,
        children: [
          {
            path: ROUTES.MY_CONTRACTS,
            lazy: async () => ({
              Component: (await import("@/features/contract")).MyContractsPage,
            }),
          },
          {
            path: ROUTES.MY_INVOICES,
            lazy: async () => ({
              Component: (await import("@/features/billing")).MyInvoicesPage,
            }),
          },
          {
            path: ROUTES.MY_METER_READINGS,
            lazy: async () => ({
              Component: (await import("@/features/billing"))
                .MyMeterReadingsPage,
            }),
          },
        ],
      },
    ],
  },
  {
    element: <AuthLayout />,
    hydrateFallbackElement: (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner />
      </div>
    ),
    children: [
      {
        path: ROUTES.LOGIN,
        lazy: async () => ({
          Component: (await import("@/features/auth")).LoginPage,
        }),
      },
      {
        path: ROUTES.REGISTER,
        lazy: async () => ({
          Component: (await import("@/features/auth")).RegisterPage,
        }),
      },
      {
        path: ROUTES.FORGOT_PASSWORD,
        lazy: async () => ({
          Component: (await import("@/features/auth")).ForgotPasswordPage,
        }),
      },
      {
        path: ROUTES.RESET_PASSWORD,
        lazy: async () => ({
          Component: (await import("@/features/auth")).ResetPasswordPage,
        }),
      },
    ],
  },
  {
    element: <AdminRoute />,
    hydrateFallbackElement: (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner />
      </div>
    ),
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            path: ROUTES.ADMIN_DASHBOARD,
            lazy: async () => ({
              Component: (await import("@/features/dashboard"))
                .AdminDashboardPage,
            }),
          },
          { path: ROUTES.ADMIN_ROOMS, element: <AdminRoomsPage /> },
          {
            path: ROUTES.ADMIN_REQUESTS,
            element: <AdminRequestsPage />,
          },
          {
            path: ROUTES.ADMIN_TENANTS,
            lazy: async () => ({
              Component: (await import("@/features/tenant")).AdminTenantsPage,
            }),
          },
          {
            path: ROUTES.ADMIN_CONTRACTS,
            lazy: async () => ({
              Component: (await import("@/features/contract"))
                .AdminContractsPage,
            }),
          },
          {
            path: ROUTES.ADMIN_METER_READINGS,
            lazy: async () => ({
              Component: (await import("@/features/billing"))
                .AdminMeterReadingsPage,
            }),
          },
          {
            path: ROUTES.ADMIN_INVOICES,
            lazy: async () => ({
              Component: (await import("@/features/billing")).AdminInvoicesPage,
            }),
          },
          {
            path: ROUTES.ADMIN_PRICING,
            lazy: async () => ({
              Component: (await import("@/features/billing")).AdminPricingPage,
            }),
          },
          {
            path: ROUTES.ADMIN_KNOWLEDGE_BASE,
            element: <AdminKnowledgeBasePage />,
          },
          {
            path: ROUTES.ADMIN_CHAT_LOGS,
            element: <AdminChatLogsPage />,
          },
          {
            path: ROUTES.ADMIN_USERS,
            lazy: async () => ({
              Component: (await import("@/features/auth")).AdminUsersPage,
            }),
          },
          {
            path: ROUTES.ADMIN_SETTINGS,
            element: <AdminSettingsPage />,
          },
        ],
      },
    ],
  },
]);
