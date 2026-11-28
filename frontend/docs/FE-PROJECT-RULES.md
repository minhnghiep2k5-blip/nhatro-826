# Frontend Project Rules

> Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826.
> Tham chiếu: `FE-ARCHITECTURE.md`, `../../share-docs/API_SPEC.md`, `../../MO_TA_BAI_TOAN.md`.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React 19 + Vite | Framework & bundler |
| TypeScript (strict) | Type safety |
| TanStack Query | Server state & caching |
| Zustand | Global state tối giản (Auth + Chatbot widget) |
| Tailwind CSS | Mobile-first responsive styling |
| React Hook Form + Zod | Forms & client validation |
| React Router v7 | Routing (`react-router`) |
| Axios + Fetch SSE | REST API (auto-refresh, blob) + Chatbot streaming |

---

## 1. Feature Structure

```
src/
├── features/
│   ├── auth/            # login, register, reset password, profile, sessions, admin users
│   ├── room/            # public room list/detail + admin rooms/images/amenities (UC1)
│   ├── rental-request/  # customer request form & history + admin xử lý yêu cầu (UC2)
│   ├── tenant/          # admin tenants, private CCCD viewer, tenant profile (UC3)
│   ├── contract/        # my contracts + admin CRUD/renew/terminate/PDF (UC3)
│   ├── billing/         # pricing, bulk meter reading, invoices, payments, VietQR, PDF (UC4)
│   ├── chatbot/         # floating ChatbotWidget (SSE + room cards) + admin KB/logs (UC5)
│   ├── dashboard/       # admin KPI summary, revenue chart, debt report
│   ├── notification/    # notification bell + danh sách thông báo
│   └── setting/         # admin settings (nhà trọ 826, VietQR, prompt)
├── layouts/             # MainLayout (+ ChatbotWidget), AuthLayout, AdminLayout
├── routes/              # index.tsx, routes.ts, ProtectedRoute, TenantRoute, AdminRoute
├── shared/              # components, hooks, lib (axios, sse, queryClient), constants, types, utils
└── config/              # constants.ts
```

**Each feature folder:**
```
features/[feature-name]/
├── components/          # UI đặc thù của feature (tách thư mục con admin/ nếu nhiều)
├── hooks/               # TanStack Query / Mutation hooks + queryKeys factory
├── services/            # Gọi API qua axiosClient / streamSse
├── stores/              # Zustand (chỉ auth & chatbot)
├── types/               # Interfaces / DTOs khớp API_SPEC.md
├── pages/               # Page components gắn vào router
├── index.ts             # Barrel exports (public API của feature)
└── CONTEXT.md
```

---

## 2. Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Feature folders | kebab-case | `rental-request/`, `billing/` |
| Components | PascalCase | `RoomCard.tsx`, `VietQrCard.tsx` |
| Hooks | camelCase + `use` | `useRooms.ts`, `useSendChatMessage.ts` |
| Query keys | `[feature]Keys` | `roomKeys.list(params)`, `invoiceKeys.detail(id)` |
| Services | `.service.ts` | `billing.service.ts`, `chatbot.service.ts` |
| Stores | `.store.ts` | `auth.store.ts`, `chat.store.ts` |
| Types | `.types.ts` | `contract.types.ts` |
| Pages | PascalCase + `Page` | `RoomDetailPage.tsx`, `AdminInvoicesPage.tsx` |
| Constants | UPPER_SNAKE_CASE | `API_BASE_URL`, `STATUS_BADGES` |
| Route paths | `ROUTES.*` | `ROUTES.ROOM_DETAIL`, `ROUTES.ADMIN_INVOICES` |

---

## 3. Feature Rules

### Feature Boundaries

| Feature | Owns |
|---------|------|
| `auth` | Đăng nhập, đăng ký, quên/đổi mật khẩu, hồ sơ cá nhân, phiên đăng nhập, quản lý tài khoản (Admin), `useAuthStore` |
| `room` | Trang chủ, tìm kiếm/lọc phòng, chi tiết phòng, quản lý phòng/ảnh/tiện ích (Admin) |
| `rental-request` | Form đăng ký thuê, "Yêu cầu của tôi", duyệt/hẹn xem/từ chối yêu cầu (Admin) |
| `tenant` | Hồ sơ khách thuê (Admin), xem ảnh CCCD private, liên kết user, `/my/tenant-profile` |
| `contract` | `/my/contracts`, lập/gia hạn/thanh lý hợp đồng, xuất PDF |
| `billing` | Đơn giá điện nước & dịch vụ, bảng nhập chỉ số hàng loạt, hóa đơn, thanh toán, VietQR, PDF |
| `chatbot` | `ChatbotWidget` nổi toàn site, SSE streaming, thẻ phòng gợi ý, kho kiến thức & log chat (Admin) |
| `dashboard` | Thống kê tổng quan, biểu đồ doanh thu theo tháng, danh sách công nợ |
| `notification` | Chuông thông báo ở Header, đánh dấu đã đọc |
| `setting` | Cấu hình thông tin nhà trọ, tài khoản VietQR, system prompt chatbot |

### Cross-Feature Communication

```tsx
// ✅ DO: Import qua barrel export (index.ts)
import { useAuthStore } from '@/features/auth';
import { RoomCard } from '@/features/room';
import { useChatStore } from '@/features/chatbot';

// ✅ DO: Truyền ngữ cảnh qua URL params (ví dụ: tạo hợp đồng từ yêu cầu #45)
navigate(`${ROUTES.ADMIN_CONTRACTS}?from_request=${request.id}`);

// ❌ DON'T: Import file nội bộ của feature khác
import { RoomCard } from '../room/components/RoomCard'; // WRONG
```

---

## 4. Code Patterns

### API Calls (Services + TanStack Query)

```tsx
// features/billing/services/billing.service.ts
export const billingService = {
  getMyInvoices: (params: InvoiceQueryParams) =>
    axiosClient.get<PaginatedResponse<InvoiceSummary>>('/my/invoices', { params }),
  recordPayment: (invoiceId: number, payload: FormData | RecordPaymentDto) =>
    axiosClient.post<ApiResponse<RecordPaymentResult>>(`/admin/invoices/${invoiceId}/payments`, payload),
};

// features/billing/hooks/useRecordPayment.ts
export const useRecordPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ invoiceId, payload }: { invoiceId: number; payload: FormData | RecordPaymentDto }) =>
      billingService.recordPayment(invoiceId, payload),
    onSuccess: (_, { invoiceId }) => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(invoiceId) });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.summary() });
    },
  });
};

// ❌ DON'T: Gọi axios trực tiếp trong component hoặc useEffect
useEffect(() => { axiosClient.get('/rooms'); }, []); // WRONG
```

### Error Handling (khớp `API_SPEC.md`)

```tsx
// ✅ DO: Đọc error.message & map error.details (SYS_002) vào React Hook Form
onError: (err) => {
  const apiError = extractApiError(err); // { code, message, details }
  if (apiError.code === 'SYS_002' && apiError.details) {
    Object.entries(apiError.details).forEach(([field, messages]) => {
      setError(field as keyof FormValues, { message: messages[0] });
    });
    return;
  }
  toast.error(apiError.message || 'Có lỗi xảy ra, vui lòng thử lại');
}
```

### State Management

```tsx
// ✅ Local UI state trước
const [isModalOpen, setIsModalOpen] = useState(false);

// ✅ Server state: TanStack Query
const { data, isLoading } = useRooms(params);

// ✅ Global state: Zustand (CHỈ auth & chatbot widget)
const { user, logout } = useAuthStore();
const { openWithPrompt } = useChatStore();

// ✅ URL state: filters, sorting, pagination (snake_case khớp API_SPEC.md)
const [searchParams, setSearchParams] = useSearchParams();
```

### Routing (React Router v7)

```tsx
// ✅ Import từ 'react-router' (KHÔNG dùng 'react-router-dom')
import { Navigate, Outlet, useNavigate, useParams, useSearchParams } from 'react-router';
import { ROUTES } from '@/routes/routes';

const navigate = useNavigate();
const { slug } = useParams<{ slug: string }>();

navigate(ROUTES.ROOM_DETAIL.replace(':slug', slug!));

// Route guards
export const TenantRoute = () => {
  const { isAuthenticated, user, isInitialized } = useAuthStore();
  if (!isInitialized) return <FullPageSpinner />;
  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
  if (!user?.isTenant) return <NotATenantEmptyState />;
  return <Outlet />;
};
```

### Form Handling (React Hook Form + Zod)

```tsx
const rentalRequestSchema = z.object({
  roomId: z.number().int().positive(),
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên'),
  phone: z.string().regex(/^(0|\+84)\d{9}$/, 'Số điện thoại không hợp lệ'),
  expectedMoveInDate: z.string().min(1, 'Chọn ngày dự kiến vào ở'),
  occupants: z.coerce.number().int().min(1, 'Tối thiểu 1 người'),
  leaseMonths: z.coerce.number().int().min(1).optional(),
  note: z.string().max(500).optional(),
});

const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
  resolver: zodResolver(rentalRequestSchema),
});
```

### Authentication & Auto-Refresh (Axios)

- `accessToken` chỉ lưu trong `useAuthStore` (memory); `refreshToken` nằm ở `httpOnly` cookie (`withCredentials: true`).
- Khi gặp `401` (`AUTH_002`), interceptor dùng **mutex/queue** để chỉ gọi `POST /auth/refresh` **1 lần duy nhất**, sau đó retry các request đang chờ.
- Không gọi refresh lặp vô hạn nếu chính endpoint `/auth/refresh` hoặc `/auth/login` trả `401`.

### Private Files & PDF Downloads

```tsx
// ✅ DO: Tải ảnh CCCD / minh chứng qua PrivateImage (axios blob + revoke URL)
<PrivateImage src={`/admin/tenants/${tenant.id}/id-card/front`} alt="CCCD mặt trước" />

// ✅ DO: Tải hợp đồng / hóa đơn PDF qua hook có kèm Bearer token
const { download, isDownloading } = useBlobDownload();
<Button onClick={() => download(`/my/invoices/${invoice.id}/pdf`, `${invoice.code}.pdf`)}>
  Tải PDF
</Button>

// ❌ DON'T: Đặt endpoint private trực tiếp vào <img src> hoặc <a href> (sẽ bị 401)
```

### AI Chatbot Streaming (`SSE`)

- Dùng `fetch` với `AbortController` trong `shared/lib/sse.ts`; hủy stream khi người dùng đóng hoặc gửi câu mới.
- Luôn xử lý đủ 3 event (`token`, `rooms`, `done`) và fallback thân thiện kèm SĐT chủ trọ khi nhận `CHAT_004` (503) hoặc lỗi mạng.
- Giới hạn input tối đa 1000 ký tự (`CHAT_003`), khóa nút gửi khi đang stream.

### Formatting & Status Badges

- Tiền VNĐ luôn format qua `formatVnd(2000000)` → `"2.000.000 ₫"`.
- Ngày hiển thị theo chuẩn VN `DD/MM/YYYY` qua `formatDate()`.
- Nhãn & màu trạng thái (`available`, `partially_paid`, `overdue`…) lấy tập trung từ `shared/constants/status-badges.ts`, không hardcode rải rác trong component.

---

## 5. Anti-Patterns (DON'T)

| ❌ DON'T | ✅ DO |
|----------|-------|
| Import file nội bộ của feature khác | Import qua barrel export (`index.ts`) |
| Gọi API trực tiếp trong component / `useEffect` | Tách `*.service.ts` + TanStack Query hook |
| Lưu dữ liệu server (rooms, invoices, contracts) vào Zustand | Dùng TanStack Query cache |
| Lưu `accessToken` trong `localStorage` / `sessionStorage` | Giữ trong Zustand memory + `httpOnly` refresh cookie |
| Đặt API key LLM (Gemini/OpenAI) ở biến `VITE_*` | Mọi lời gọi LLM đi qua backend `/api/v1/chat/*` |
| Đặt URL ảnh CCCD / minh chứng trực tiếp vào `<img src>` | Dùng `<PrivateImage />` fetch blob kèm Bearer token |
| Hardcode route string (`'/rooms/' + slug`) | Dùng `ROUTES.ROOM_DETAIL.replace(':slug', slug)` |
| `import ... from 'react-router-dom'` | `import ... from 'react-router'` |
| Dùng inline `style={{ ... }}` hoặc CSS thủ công rải rác | Dùng Tailwind CSS (mobile-first) |
| Dùng `any` hoặc tắt TypeScript strict | Định nghĩa interface rõ ràng khớp `API_SPEC.md` |
| Hardcode nhãn/màu trạng thái ở từng component | Dùng `STATUS_BADGES` tập trung |
| Tạo component dài > 200 dòng, ôm cả logic + UI | Tách custom hook và sub-components |

---

## 6. Component Rules

```tsx
// Thứ tự chuẩn: Imports → Types → Component (≤ 200 dòng) → Export

// 1. Imports
import { Link } from 'react-router';
import { ROUTES } from '@/routes/routes';
import { Badge } from '@/shared/components/ui';
import { ROOM_STATUS_BADGES } from '@/shared/constants/status-badges';
import { formatVnd } from '@/shared/utils';
import type { RoomSummary } from '../types/room.types';

// 2. Types
interface RoomCardProps {
  room: RoomSummary;
  compact?: boolean; // true khi hiển thị trong ChatbotWidget
}

// 3. Component (mobile-first Tailwind)
export const RoomCard = ({ room, compact = false }: RoomCardProps) => {
  const badge = ROOM_STATUS_BADGES[room.status];
  const detailUrl = ROUTES.ROOM_DETAIL.replace(':slug', room.slug);

  return (
    <Link
      to={detailUrl}
      className="block overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
    >
      <img
        src={room.thumbnailUrl ?? '/placeholder-room.webp'}
        alt={room.name}
        className={compact ? 'h-28 w-full object-cover' : 'h-48 w-full object-cover'}
        loading="lazy"
      />
      <div className="space-y-1.5 p-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-semibold text-slate-900">{room.name}</h3>
          <Badge variant={badge.variant}>{badge.label}</Badge>
        </div>
        <p className="text-base font-bold text-blue-600">{formatVnd(room.price)}/tháng</p>
        <p className="text-xs text-slate-500">
          {room.area} m² • Tầng {room.floor} • Tối đa {room.maxOccupants} người
        </p>
      </div>
    </Link>
  );
};
```

---

## 7. Git Workflow

### Branch Naming
```
feat/room-search-filters
feat/rental-request-form
feat/billing-meter-grid
feat/chatbot-sse-widget
fix/auth-refresh-queue
refactor/invoice-detail-view
```

### Commit Messages
```
feat: add responsive room filter drawer synced with URL params
feat: implement ChatbotWidget SSE streaming and room suggestion cards
fix: revoke object URL on PrivateImage unmount to prevent memory leak
style: improve MeterReadingGrid horizontal scroll on mobile
```

### PR / Merge Requirements
- ✅ Không lỗi TypeScript (`npm run build`) và ESLint (`npm run lint`)
- ✅ Kiểm tra hiển thị trên cả mobile (`375px`) và desktop (`1280px`)
- ✅ Một feature/fix mỗi PR; đính kèm ảnh chụp UI nếu thay đổi giao diện
- ✅ Cập nhật `CONTEXT.md` của feature nếu đổi luồng xử lý

---

## 8. Testing

| Focus Area | Priority |
|------------|----------|
| Auth flow (login, refresh queue, route guards `AdminRoute`/`TenantRoute`) | Critical |
| Gửi yêu cầu thuê phòng & form validation | Critical |
| Nhập chỉ số điện nước hàng loạt (`new >= old`) & ghi nhận thanh toán | High |
| Tìm kiếm / lọc phòng đồng bộ URL params | High |
| `ChatbotWidget` (hiển thị thẻ phòng gợi ý, xử lý lỗi `CHAT_004`) | High |

```tsx
// features/rental-request/components/RentalRequestModal.test.tsx
describe('RentalRequestModal', () => {
  it('should show validation error for invalid Vietnamese phone number', async () => {
    render(<RentalRequestModal roomId={3} maxOccupants={2} onClose={vi.fn()} />);

    await userEvent.type(screen.getByLabelText(/họ tên/i), 'Nguyen Van A');
    await userEvent.type(screen.getByLabelText(/số điện thoại/i), '12345');
    await userEvent.click(screen.getByRole('button', { name: /gửi yêu cầu/i }));

    expect(await screen.findByText(/số điện thoại không hợp lệ/i)).toBeInTheDocument();
  });
});
```

**Skip testing:** Pure presentational UI wrappers, third-party library internals.
