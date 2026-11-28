# Frontend Architecture

> Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826.
> Tham chiếu: `../../share-docs/API_SPEC.md`, `../../MO_TA_BAI_TOAN.md` (mục 10 – Giao diện chính).

---

## Overview

```mermaid
graph TB
    subgraph React App ["React 19 + Vite (Responsive: Mobile ≥ 360px → Desktop)"]
        Router[React Router v7<br/>Public / Protected / Tenant / Admin]
        Layouts[Layouts<br/>Main + ChatbotWidget / Auth / Admin]
        Features[Feature Modules]
        Shared[Shared UI & Utils]
    end

    subgraph State
        Zustand[Zustand<br/>Auth + Chatbot Widget]
        TanStack[TanStack Query<br/>Server State & Cache]
        URL[URL State<br/>Filters + Pagination]
        RHF[React Hook Form + Zod<br/>Forms & Validation]
    end

    subgraph API Layer
        Axios[Axios Client<br/>JWT + Auto-Refresh + Blob]
        SSE[Fetch SSE Client<br/>Chatbot Streaming]
        Backend[NestJS API /api/v1]
    end

    Router --> Layouts
    Layouts --> Features
    Features --> Shared
    Features --> Zustand
    Features --> TanStack
    Features --> URL
    Features --> RHF
    TanStack --> Axios
    Features --> SSE
    Axios --> Backend
    SSE --> Backend
```

**Architecture**: Feature-based modules (self-contained, export qua `index.ts`)

### Tech Stack Justification

| Tech | Why |
|------|-----|
| React 19 + Vite | Fast HMR, modern React features, build nhẹ |
| TypeScript (strict) | Type safety khớp DTO trong `API_SPEC.md` |
| TanStack Query | Server state, caching, auto-refetch, invalidation |
| Zustand | Global state tối giản (Auth in-memory + Chatbot widget state) |
| React Router v7 | Nested layouts, route guards, `useSearchParams` |
| Tailwind CSS | Utility-first, responsive mobile-first nhanh và nhất quán |
| React Hook Form + Zod | Form phức tạp (hợp đồng, nhập điện nước hàng loạt), validate client |
| Axios + Fetch SSE | Axios cho REST + auto-refresh + blob PDF/CCCD; Fetch cho SSE chatbot |

---

## Folder Structure

```
src/
├── main.tsx                        # Entry point
├── App.tsx                         # QueryClientProvider, RouterProvider, Toaster
├── config/
│   └── constants.ts                # API_BASE_URL, PAGINATION_DEFAULT, MAX_UPLOAD_MB
│
├── routes/
│   ├── index.tsx                   # createBrowserRouter
│   ├── routes.ts                   # ROUTES constants (Public / My / Admin)
│   ├── ProtectedRoute.tsx          # Yêu cầu đăng nhập
│   ├── TenantRoute.tsx             # Yêu cầu user.isTenant === true (/my/*)
│   └── AdminRoute.tsx              # Yêu cầu user.role === 'admin' (/admin/*)
│
├── layouts/
│   ├── MainLayout.tsx              # Header + NotificationBell + Outlet + Footer + <ChatbotWidget />
│   ├── AuthLayout.tsx              # Centered card (Login / Register / Reset)
│   └── AdminLayout.tsx             # Collapsible Sidebar + Topbar + Outlet
│
├── shared/
│   ├── components/
│   │   ├── ui/                     # Button, Input, Select, Modal, Drawer, Table, Badge, Tabs, Pagination
│   │   ├── feedback/               # Toast, Skeleton, Spinner, EmptyState, ConfirmDialog
│   │   ├── media/                  # ImageGallery, FileUploader, PrivateImage (blob fetch)
│   │   └── layout/                 # Header, Footer, AdminSidebar, PageHeader
│   ├── hooks/                      # useDebounce, useLocalStorage, usePaginationParams, useBlobDownload
│   ├── lib/
│   │   ├── axios.ts                # Axios instance + Bearer interceptor + 401 refresh queue
│   │   ├── sse.ts                  # Fetch ReadableStream parser cho /chat/messages/stream
│   │   └── queryClient.ts          # TanStack Query default config & retry policy
│   ├── constants/
│   │   └── status-badges.ts        # Map enum status → nhãn tiếng Việt + màu Tailwind
│   ├── types/                      # ApiResponse, PaginatedResponse, ApiError, CommonEnums
│   └── utils/                      # formatVnd, formatDate, formatPeriod, getErrorMessage
│
├── features/
│   ├── auth/                       # Login, register, reset password, profile, sessions, admin users
│   ├── room/                       # Public listing/filter/detail + Admin rooms/images/amenities (UC1)
│   ├── rental-request/             # Customer request form & history + Admin xử lý yêu cầu (UC2)
│   ├── tenant/                     # Admin tenants + CCCD private viewer + Tenant profile (UC3)
│   ├── contract/                   # My contracts + Admin CRUD/renew/terminate/PDF (UC3)
│   ├── billing/                    # Pricing, bulk meter reading, invoices, payments, VietQR, PDF (UC4)
│   ├── chatbot/                    # Floating ChatbotWidget (SSE + room cards) + Admin KB/logs/stats (UC5)
│   ├── dashboard/                  # Admin KPI summary, revenue chart, debt report (UC4)
│   ├── notification/               # NotificationBell dropdown + danh sách thông báo
│   └── setting/                    # Admin settings (nhà trọ 826, VietQR, prompt)
└── assets/
```

---

## Feature Anatomy

### 1. Auth Feature (`auth`)

```
features/auth/
├── components/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   ├── ProfileForm.tsx
│   └── ChangePasswordForm.tsx
├── hooks/
│   ├── useAuthInit.ts              # Gọi POST /auth/refresh khi F5 để khôi phục phiên
│   ├── useLogin.ts
│   ├── useRegister.ts
│   └── useLogout.ts
├── services/
│   └── auth.service.ts             # /auth/* & /admin/users/*
├── stores/
│   └── auth.store.ts               # accessToken (memory only), user, isAuthenticated, isInitialized
├── types/
│   └── auth.types.ts
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── ResetPasswordPage.tsx
│   ├── ProfilePage.tsx
│   └── AdminUsersPage.tsx
└── index.ts
```

### 2. Room Feature (`room` — UC1)

```
features/room/
├── components/
│   ├── RoomCard.tsx                # Dùng chung ở trang danh sách & thẻ gợi ý trong Chatbot
│   ├── RoomFilters.tsx             # Sync trực tiếp với URL searchParams
│   ├── RoomImageGallery.tsx
│   ├── RoomPricingBox.tsx          # Điện, nước, dịch vụ hiện hành
│   └── admin/
│       ├── RoomFormModal.tsx
│       ├── RoomImageManager.tsx    # Upload nhiều ảnh, chọn thumbnail, kéo thả thứ tự
│       └── AmenityManager.tsx
├── hooks/
│   ├── useRooms.ts                 # useQuery(['rooms', params])
│   ├── useRoomDetail.ts
│   └── useAdminRooms.ts
├── services/
│   └── room.service.ts
├── types/
│   └── room.types.ts
├── pages/
│   ├── HomePage.tsx                # Hero + phòng trống nổi bật + thông tin nhà trọ 826
│   ├── RoomListPage.tsx
│   ├── RoomDetailPage.tsx
│   └── AdminRoomsPage.tsx
└── index.ts
```

### 3. Billing Feature (`billing` — UC4)

```
features/billing/
├── components/
│   ├── InvoiceDetailView.tsx       # Bảng chi tiết items + lịch sử thanh toán (dùng chung Tenant & Admin)
│   ├── VietQrCard.tsx              # Hiển thị mã VietQR + nút copy số TK / nội dung CK
│   └── admin/
│       ├── MeterReadingGrid.tsx    # Bảng nhập chỉ số điện nước hàng loạt theo kỳ
│       ├── GenerateInvoiceModal.tsx
│       ├── InvoiceDraftEditor.tsx  # Thêm/xóa khoản extra, discount
│       ├── RecordPaymentModal.tsx  # Nhập tiền + upload minh chứng
│       └── UtilityPriceManager.tsx
├── hooks/
│   ├── useMyInvoices.ts
│   ├── useMeterReadings.ts
│   ├── useAdminInvoices.ts
│   └── useRecordPayment.ts
├── services/
│   └── billing.service.ts
├── pages/
│   ├── MyInvoicesPage.tsx
│   ├── MyInvoiceDetailPage.tsx
│   ├── MyMeterReadingsPage.tsx
│   ├── AdminMeterReadingsPage.tsx
│   ├── AdminInvoicesPage.tsx
│   └── AdminPricingPage.tsx
└── index.ts
```

### 4. AI Chatbot Feature (`chatbot` — UC5)

```
features/chatbot/
├── components/
│   ├── ChatbotWidget.tsx           # Nút nổi góc phải dưới + khung chat responsive (full-screen trên mobile)
│   ├── ChatMessageList.tsx         # Bong bóng chat + typing indicator
│   ├── ChatSuggestedRooms.tsx      # Render thẻ phòng gợi ý có link tới /rooms/:slug
│   ├── ChatQuickReplies.tsx        # Nút câu hỏi gợi ý nhanh
│   └── admin/
│       ├── KnowledgeBaseModal.tsx
│       └── ChatSessionDetailDrawer.tsx
├── hooks/
│   ├── useChatSession.ts           # Khởi tạo / load lịch sử theo sessionKey
│   └── useSendChatMessage.ts       # SSE streaming (fallback REST nếu stream lỗi)
├── services/
│   └── chatbot.service.ts
├── stores/
│   └── chat.store.ts               # isOpen, sessionKey (persist localStorage), pendingPrompt
├── pages/
│   ├── AdminKnowledgeBasePage.tsx
│   └── AdminChatLogsPage.tsx
└── index.ts
```

---

## Data Flow

### 1. Standard Mutation Flow (Gửi yêu cầu thuê phòng)

```mermaid
sequenceDiagram
    participant U as Customer
    participant C as RentalRequestModal
    participant H as useCreateRentalRequest
    participant S as rentalRequestService
    participant A as Axios
    participant API as Backend

    U->>C: Điền form & bấm "Gửi yêu cầu"
    C->>C: Zod validate (SĐT, ngày vào, số người)
    C->>H: mutate(dto)
    H->>S: create(dto)
    S->>A: POST /rental-requests
    A->>API: Request + Bearer token
    API-->>A: 201 { success: true, data }
    A-->>S: Data
    S-->>H: Success
    H->>H: invalidateQueries(['my-rental-requests'])
    H-->>C: Re-render
    C-->>U: Toast thành công + điều hướng /my/requests
```

### 2. Auth Auto-Refresh Flow (Axios Interceptor)

```
1. Access token chỉ lưu trong Zustand memory (KHÔNG lưu localStorage).
2. Khi F5 / mở tab mới: useAuthInit gọi POST /auth/refresh (trình duyệt tự gửi httpOnly cookie).
3. Nếu API bất kỳ trả 401 (AUTH_002):
   - Request đầu tiên gọi POST /auth/refresh, các request song song chờ trong hàng đợi (queue).
   - Refresh thành công → cập nhật accessToken trong auth.store → retry toàn bộ queue.
   - Refresh thất bại → clear auth.store → redirect /login (giữ returnUrl).
```

### 3. AI Chatbot Streaming Flow (SSE)

```
1. User gửi câu hỏi (hoặc bấm "Hỏi Chatbot" từ trang chi tiết phòng → mở widget kèm pendingPrompt).
2. Thêm tin nhắn user vào danh sách (optimistic) + tạo placeholder cho assistant.
3. Gọi POST /chat/messages/stream bằng fetch() (kèm Authorization header nếu đã đăng nhập).
4. Đọc SSE events từ ReadableStream:
   - event: token → nối text dần vào tin nhắn assistant
   - event: rooms → gắn danh sách suggestedRooms để render thẻ phòng
   - event: done  → cập nhật messageId, hoàn tất trạng thái streaming
5. Nếu lỗi 429 (CHAT_002) → báo giới hạn tốc độ; lỗi 503 (CHAT_004) → hiển thị fallback + SĐT chủ trọ.
```

### 4. Private Files & PDF Download

```
- Ảnh CCCD (/admin/tenants/:id/id-card/:side) & minh chứng (/admin/payments/:id/proof):
  Không đặt URL trực tiếp vào <img src> (vì trình duyệt không gửi Bearer header).
  Dùng component <PrivateImage url="..." /> gọi axios.get(url, { responseType: 'blob' })
  → URL.createObjectURL(blob) → revokeObjectURL khi unmount.
- Hợp đồng & hóa đơn PDF (/my/contracts/:id/pdf, /admin/invoices/:id/pdf):
  Dùng hook useBlobDownload tải file có xác thực và mở tab xem / lưu PDF.
```

---

## Routing (React Router v7)

### Route Constants (`routes/routes.ts`)

```ts
export const ROUTES = {
  // Public
  HOME: '/',
  ROOMS: '/rooms',
  ROOM_DETAIL: '/rooms/:slug',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Customer (ProtectedRoute)
  PROFILE: '/profile',
  MY_REQUESTS: '/my/requests',
  NOTIFICATIONS: '/notifications',

  // Tenant (TenantRoute)
  MY_CONTRACTS: '/my/contracts',
  MY_CONTRACT_DETAIL: '/my/contracts/:id',
  MY_INVOICES: '/my/invoices',
  MY_INVOICE_DETAIL: '/my/invoices/:id',
  MY_METER_READINGS: '/my/meter-readings',

  // Admin (AdminRoute)
  ADMIN_DASHBOARD: '/admin',
  ADMIN_ROOMS: '/admin/rooms',
  ADMIN_REQUESTS: '/admin/rental-requests',
  ADMIN_TENANTS: '/admin/tenants',
  ADMIN_CONTRACTS: '/admin/contracts',
  ADMIN_METERS: '/admin/meter-readings',
  ADMIN_INVOICES: '/admin/invoices',
  ADMIN_PRICING: '/admin/pricing',
  ADMIN_CHATBOT_KB: '/admin/chatbot/knowledge-base',
  ADMIN_CHATBOT_LOGS: '/admin/chatbot/logs',
  ADMIN_USERS: '/admin/users',
  ADMIN_SETTINGS: '/admin/settings',
} as const;
```

### Route Config (`routes/index.tsx`)

```tsx
import { createBrowserRouter } from 'react-router';

export const router = createBrowserRouter([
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
    element: <MainLayout />,
    children: [
      // Public
      { path: ROUTES.HOME, element: <HomePage /> },
      { path: ROUTES.ROOMS, element: <RoomListPage /> },
      { path: ROUTES.ROOM_DETAIL, element: <RoomDetailPage /> },

      // Authenticated Customer
      {
        element: <ProtectedRoute />,
        children: [
          { path: ROUTES.PROFILE, element: <ProfilePage /> },
          { path: ROUTES.MY_REQUESTS, element: <MyRequestsPage /> },
          { path: ROUTES.NOTIFICATIONS, element: <NotificationsPage /> },
        ],
      },

      // Active/Linked Tenant
      {
        element: <TenantRoute />,
        children: [
          { path: ROUTES.MY_CONTRACTS, element: <MyContractsPage /> },
          { path: ROUTES.MY_CONTRACT_DETAIL, element: <MyContractDetailPage /> },
          { path: ROUTES.MY_INVOICES, element: <MyInvoicesPage /> },
          { path: ROUTES.MY_INVOICE_DETAIL, element: <MyInvoiceDetailPage /> },
          { path: ROUTES.MY_METER_READINGS, element: <MyMeterReadingsPage /> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <AdminRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'rooms', element: <AdminRoomsPage /> },
          { path: 'rental-requests', element: <AdminRequestsPage /> },
          { path: 'tenants', element: <AdminTenantsPage /> },
          { path: 'contracts', element: <AdminContractsPage /> },
          { path: 'meter-readings', element: <AdminMeterReadingsPage /> },
          { path: 'invoices', element: <AdminInvoicesPage /> },
          { path: 'pricing', element: <AdminPricingPage /> },
          { path: 'chatbot/knowledge-base', element: <AdminKnowledgeBasePage /> },
          { path: 'chatbot/logs', element: <AdminChatLogsPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'settings', element: <AdminSettingsPage /> },
        ],
      },
    ],
  },
]);
```

---

## State Management

| State Type | Tool | Example |
|------------|------|---------|
| Server state | TanStack Query | Rooms, requests, tenants, contracts, meter readings, invoices, dashboard, notifications, KB |
| Auth state | Zustand (memory) | `accessToken`, `user` (gồm `role`, `isTenant`, `tenantId`), `isAuthenticated` |
| Chatbot widget | Zustand + `localStorage` | `isOpen`, `sessionKey` (guest UUID), `pendingPrompt` |
| URL state | `useSearchParams` | Room filters (`min_price`, `amenity_ids`, `occupants`), admin table filters & pagination |
| Form state | React Hook Form + Zod | Rental request, create/terminate contract, bulk meter readings, record payment |
| Local UI | `useState` | Modal/drawer open, active gallery image, tab |

### Rules

- ✅ Server data → TanStack Query (NEVER Zustand)
- ✅ Access token chỉ giữ trong Zustand memory (refresh token nằm ở `httpOnly` cookie)
- ✅ Bộ lọc danh sách phòng & bảng quản trị → URL params (chia sẻ / F5 không mất lọc)
- ✅ Query keys đặt tập trung theo factory trong từng feature (`roomKeys.list(params)`, `invoiceKeys.detail(id)`)
- ❌ Không lưu danh sách phòng, hợp đồng, hóa đơn vào Zustand

---

## API Layer

```
axios.ts (Bearer + auto-refresh + unwrap response.data)
    ↓
[feature].service.ts (gọi endpoint khớp API_SPEC.md)
    ↓
use[Feature].ts (TanStack Query / Mutation + invalidate)
    ↓
Component.tsx (UI thuần)
```

### Example

```ts
// features/room/services/room.service.ts
export const roomService = {
  getPublicRooms: (params: RoomQueryParams) =>
    axiosClient.get<PaginatedResponse<RoomSummary>>('/rooms', { params }),
  getBySlug: (slug: string) =>
    axiosClient.get<ApiResponse<RoomDetail>>(`/rooms/${slug}`),
};

// features/room/hooks/useRooms.ts
export const roomKeys = {
  all: ['rooms'] as const,
  list: (params: RoomQueryParams) => [...roomKeys.all, 'list', params] as const,
  detail: (slug: string) => [...roomKeys.all, 'detail', slug] as const,
};

export const useRooms = (params: RoomQueryParams) =>
  useQuery({
    queryKey: roomKeys.list(params),
    queryFn: () => roomService.getPublicRooms(params),
    placeholderData: keepPreviousData,
  });
```

---

## Cross-Feature Communication

```mermaid
graph LR
    auth[auth]
    room[room]
    req[rental-request]
    tenant[tenant]
    contract[contract]
    billing[billing]
    chatbot[chatbot]
    dashboard[dashboard]
    notif[notification]
    setting[setting]

    req --> auth
    req --> room
    tenant --> auth
    contract --> room
    contract --> tenant
    contract --> req
    billing --> contract
    billing --> room
    chatbot --> auth
    chatbot --> room
    dashboard --> room
    dashboard --> billing
    dashboard --> contract
    notif --> auth
    setting --> auth
```

| Method | Use Case |
|--------|----------|
| `useAuthStore` | Kiểm tra `user`, `role`, `isTenant` ở Header, Guards, Chatbot |
| `useChatStore` | Nút "Hỏi Chatbot về phòng P201" ở `RoomDetailPage` mở `ChatbotWidget` với `pendingPrompt` |
| TanStack Query cache | Sau khi tạo hợp đồng → invalidate `rooms`, `rental-requests`, `contracts`, `dashboard` |
| URL params | "Tạo hợp đồng từ yêu cầu #45" điều hướng `/admin/contracts?from_request=45` |
| Barrel exports (`index.ts`) | Giao diện public duy nhất giữa các feature |

---

## Shared vs Features

| `shared/` | `features/` |
|-----------|-------------|
| `Button`, `Input`, `Modal`, `Table`, `Badge` | `RoomCard`, `MeterReadingGrid`, `VietQrCard`, `ChatbotWidget` |
| `PrivateImage`, `FileUploader`, `ImageGallery` | `RoomImageManager`, `TenantIdCardViewer` |
| `useDebounce`, `usePaginationParams`, `useBlobDownload` | `useRooms`, `useAdminInvoices`, `useSendChatMessage` |
| `axiosClient`, `streamSse`, `queryClient` | `roomService`, `billingService`, `chatbotService` |
| `ApiResponse`, `PaginatedResponse`, `STATUS_BADGES` | `RoomDetail`, `Contract`, `Invoice`, `ChatMessage` |
| `formatVnd`, `formatDate`, `formatPeriod` | `calcInvoicePreview` |

### Import Rules

```tsx
// ✅ Features import từ shared
import { Button, PrivateImage } from '@/shared/components';
import { formatVnd } from '@/shared/utils';

// ✅ Features import public API của feature khác qua barrel export
import { useAuthStore } from '@/features/auth';
import { RoomCard } from '@/features/room';
import { useChatStore } from '@/features/chatbot';

// ❌ NEVER import file nội bộ của feature khác
import { RoomCard } from '@/features/room/components/RoomCard';
```

---

## Responsive & Environment

- **Mobile-first (≥ 360px):**
  - Danh sách phòng: 1 cột mobile → 2 cột tablet → 3–4 cột desktop; bộ lọc gom vào Drawer trên mobile.
  - `AdminLayout`: Sidebar dạng Drawer trên mobile, cố định trên `lg:`.
  - `ChatbotWidget`: Full-screen overlay trên mobile, khung nổi `380×560px` góc phải dưới trên desktop.
  - Bảng dữ liệu quản trị (hóa đơn, nhập điện nước): bọc container cuộn ngang hoặc chuyển dạng card trên màn hình nhỏ.
- **Environment (`.env.example`):**
  ```bash
  VITE_API_BASE_URL=http://localhost:3000/api/v1
  VITE_APP_NAME="Nhà trọ 826"
  ```
  *(Tuyệt đối không đặt API key LLM ở frontend.)*


---

## Responsive & Environment

- **Mobile-first (≥ 360px):**
  - Danh sách phòng: 1 cột mobile → 2 cột tablet → 3–4 cột desktop; bộ lọc gom vào Drawer trên mobile.
  - `AdminLayout`: Sidebar dạng Drawer trên mobile, cố định trên `lg:`.
  - `ChatbotWidget`: Full-screen overlay trên mobile, khung nổi `380×560px` góc phải dưới trên desktop.
  - Bảng dữ liệu quản trị (hóa đơn, nhập điện nước): bọc container cuộn ngang hoặc chuyển dạng card trên màn hình nhỏ.
- **Environment (`.env.example`):**
  ```bash
  VITE_API_BASE_URL=http://localhost:3000/api/v1
  VITE_APP_NAME="Nhà trọ 826"
  ```
  *(Tuyệt đối không đặt API key LLM ở frontend.)*