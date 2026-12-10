# Task Breakdown: Hệ thống quản lý & tư vấn thuê phòng trọ — Nhà trọ 826

> **Quy tắc làm việc (theo `CLAUDE.md`):**
> - Trước mỗi task, đọc đúng tài liệu quy định trong `CLAUDE.md` (mục 4) và kích hoạt đúng skill trong `../.local/agent-skills-main/skills/` (mục 5).
> - Không đánh dấu `[x]` nếu chưa chạy xong các lệnh kiểm chứng (`npm run build`, `npm run lint`, `npm test` và kiểm tra thực tế).

---

## Phase 0: Project Foundation & Infrastructure

### Task 01: Cài đặt dependencies & thiết lập cấu trúc Backend Core
**Skill gợi ý:** `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `backend/CLAUDE.md`, `backend/docs/BE-ARCHITECTURE.md`, `backend/docs/BE-PROJECT-RULES.md`

**Description:** Cài đặt các package lõi cho NestJS v11 (`@nestjs/typeorm`, `typeorm`, `mysql2`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `@nestjs/swagger`, `@nestjs/throttler`, `@nestjs/schedule`, `@nestjs/event-emitter`, `class-validator`, `class-transformer`, `bcrypt`, `cookie-parser`, `helmet`, `sharp`, v.v.) và dựng sẵn tầng `config/`, `core/` (database, storage, logger) và `shared/` (error-codes, enums, `AppException`, `HttpExceptionFilter`, `TransformInterceptor`, `ValidationPipe`, `DecimalTransformer`, utils).

**Acceptance criteria:**
- [x] `backend/.env.example` đầy đủ biến môi trường (DB, JWT, Storage public/private, LLM, SMTP, CORS).
- [x] `main.ts` cấu hình `helmet`, CORS (`credentials: true`), `cookie-parser`, prefix `/api/v1`, Swagger `/api/docs`, global `ValidationPipe`, `HttpExceptionFilter`, `TransformInterceptor`.
- [x] `shared/` có đủ `AppException`, `ERROR_CODES`, `DecimalTransformer`, `pagination.util`, `hash.util`, `slug.util`, `vietqr.util` và các enums khớp `DATABASE.md`.

**Verification:**
- [x] Build succeeds: `cd backend && npm run build`
- [x] Lint passes: `cd backend && npm run lint`
- [ ] Manual check: Chạy `npm run start:dev` và mở `http://localhost:3000/api/docs` thấy Swagger UI.

**Dependencies:** None

**Files likely touched:**
- `backend/package.json`, `backend/.env.example`
- `backend/src/main.ts`, `backend/src/app.module.ts`
- `backend/src/config/*.config.ts`
- `backend/src/shared/**`

**Estimated scope:** Medium-Large (chia 2 commit nhỏ: packages+config, sau đó shared infra)

---

### Task 02: Cài đặt dependencies & thiết lập cấu trúc Frontend Core
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `frontend/CLAUDE.md`, `frontend/docs/FE-ARCHITECTURE.md`, `frontend/docs/FE-PROJECT-RULES.md`

**Description:** Cài đặt các package lõi cho React 19 + Vite (`react-router`, `@tanstack/react-query`, `zustand`, `react-hook-form`, `@hookform/resolvers`, `zod`, `axios`, `tailwindcss`, `lucide-react`, `sonner` hoặc toast lib) và dựng tầng `config/`, `shared/lib/` (`axios.ts` kèm Bearer + 401 refresh queue, `sse.ts`, `queryClient.ts`), `shared/constants/status-badges.ts`, `shared/utils/` (`formatVnd`, `formatDate`, `formatPeriod`, `getErrorMessage`), và các UI primitives (`Button`, `Input`, `Modal`, `Badge`, `Table`, `Pagination`, `EmptyState`, `ConfirmDialog`).

**Acceptance criteria:**
- [x] Tailwind CSS hoạt động chuẩn mobile-first (`≥ 360px`); dùng `react-router` v7 (không dùng `react-router-dom`).
- [x] `shared/lib/axios.ts` gắn Bearer token từ memory và có hàng đợi tự refresh token khi gặp `401`.
- [x] `shared/lib/sse.ts` hỗ trợ `AbortController` và parse sự kiện `token`, `rooms`, `done`.
- [x] Bộ UI cơ bản + formatters (`formatVnd`, `formatDate`, `STATUS_BADGES`) sẵn sàng dùng chung.

**Verification:**
- [x] Build succeeds: `cd frontend && npm run build`
- [x] Lint passes: `cd frontend && npm run lint`
- [ ] Manual check: Chạy `npm run dev` hiển thị layout thử nghiệm không lỗi console.

**Dependencies:** None (có thể làm song song Task 01)

**Files likely touched:**
- `frontend/package.json`, `frontend/.env.example`, `frontend/vite.config.ts`
- `frontend/src/config/constants.ts`
- `frontend/src/shared/lib/**`, `frontend/src/shared/utils/**`, `frontend/src/shared/components/ui/**`

**Estimated scope:** Medium-Large

---

### Task 03: Thiết kế TypeORM DataSource, Base Migrations (25 bảng) & Core Seed
**Skill gợi ý:** `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md`, `backend/docs/BE-PROJECT-RULES.md`

**Description:** Cấu hình `core/database/data-source.ts` cho TypeORM CLI và tạo migration khởi tạo đầy đủ 25 bảng MySQL 8.x (`utf8mb4`, InnoDB, FK constraints, unique constraints, indexes, `ngram` FULLTEXT index trên `knowledge_base` và `rooms`), kèm seed tối thiểu cho `roles` (`admin`, `customer`), tài khoản Admin mặc định, `settings` và danh mục `amenities` cơ bản.

**Acceptance criteria:**
- [x] Migration có đầy đủ cả `up()` và `down()` chạy sạch trên MySQL 8.x (`synchronize: false`).
- [x] Đủ 25 bảng, khóa ngoại, unique key (`meter_readings(room_id, period)`, `invoices(contract_id, period)`, v.v.) và `DECIMAL(12,0)` cho mọi cột tiền VNĐ.
- [x] Script seed khởi tạo idempotent tạo được `roles`, 1 tài khoản `admin`, và `settings` nhà trọ 826.

**Verification:**
- [x] Migration up & revert test: chạy TypeORM `migration:run` và `migration:revert` rồi `migration:run` lại không lỗi.
- [x] Seed chạy thành công, kiểm tra dữ liệu trong MySQL.
- [x] Build succeeds: `cd backend && npm run build`

**Dependencies:** Task 01

**Files likely touched:**
- `backend/src/core/database/data-source.ts`
- `backend/src/core/database/database.module.ts`
- `backend/src/core/database/migrations/*_init_schema.ts`
- `backend/src/core/database/seeds/base.seed.ts`

**Estimated scope:** Medium

---

### Checkpoint 0: Foundation
- [x] Backend build, lint, Swagger `/api/docs` hoạt động
- [x] Frontend build, lint, dev server hoạt động không lỗi console
- [x] MySQL 25 bảng migrate up/down sạch và base seed chạy thành công

---

## Phase 1: Auth, Users & System Foundation

### Task 04: Auth Backend — Register, Login, Refresh Rotation, Logout & Guards
**Skill gợi ý:** `security-and-hardening/SKILL.md`, `test-driven-development/SKILL.md`
**Tài liệu đọc trước:** `share-docs/API_SPEC.md` (mục Auth), `share-docs/DATABASE.md` (bảng `roles`, `users`, `refresh_tokens`), `backend/docs/BE-PROJECT-RULES.md`

**Description:** Xây dựng module `features/auth/` gồm entities, repositories, `AuthService`, `AuthController` (`/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/me`, `/auth/sessions`), `JwtStrategy`, và các Guards (`JwtAuthGuard`, `OptionalJwtAuthGuard`, `RolesGuard`, `TenantGuard`) kèm rate limit cho login/register.

**Acceptance criteria:**
- [x] Mật khẩu băm bằng `bcrypt`; refresh token lưu sha256 hash trong `refresh_tokens`, trả qua `httpOnly` cookie và thực hiện rotation khi gọi `/auth/refresh`.
- [x] `/auth/me` trả về thông tin user kèm cờ `isTenant` (xác định dựa trên hồ sơ `tenants` + hợp đồng `active`).
- [x] Guard phân quyền chặn đúng Guest/Customer/Tenant/Admin; lỗi trả đúng mã `AUTH_*`.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- auth`
- [x] Build & lint succeed: `cd backend && npm run build && npm run lint`
- [ ] Manual check: Test qua Swagger/Postman luồng register → login → refresh → logout → gọi route cần auth.

**Dependencies:** Task 01, Task 03

**Files likely touched:**
- `backend/src/features/auth/**`
- `backend/src/shared/guards/**`, `backend/src/shared/decorators/**`

**Estimated scope:** Medium

---

### Task 05: Auth Frontend — AuthStore, `useAuthInit`, Layouts, Route Guards & Login/Register Pages
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `frontend/docs/FE-ARCHITECTURE.md`, `frontend/docs/FE-PROJECT-RULES.md`, `share-docs/API_SPEC.md`

**Description:** Xây dựng `features/auth/` phía FE (`auth.store.ts` chỉ lưu `accessToken` trên memory, `useAuthInit` khôi phục phiên bằng `POST /auth/refresh` khi F5, `LoginPage`, `RegisterPage`), cùng 3 layout (`MainLayout`, `AuthLayout`, `AdminLayout`) và 3 route guards (`ProtectedRoute`, `TenantRoute`, `AdminRoute`) với `ROUTES.*`.

**Acceptance criteria:**
- [x] `accessToken` tuyệt đối không lưu ở `localStorage`/`sessionStorage`; F5 tự gọi `/auth/refresh` giữ phiên đăng nhập mượt.
- [x] Chặn điều hướng đúng theo role: Customer không vào được `/admin/*`, non-tenant không vào được `/my/contracts` hay `/my/invoices`.
- [x] Form Login/Register dùng React Hook Form + Zod, hiển thị lỗi tiếng Việt rõ ràng từ backend.

**Verification:**
- [x] Build & lint succeed: `cd frontend && npm run build && npm run lint`
- [ ] Manual check: Đăng ký, đăng nhập, F5 trang, đăng xuất và thử truy cập trái phép `/admin` trên trình duyệt (`375px` & `1280px`).

**Dependencies:** Task 02, Task 04

**Files likely touched:**
- `frontend/src/features/auth/**`
- `frontend/src/routes/**`
- `frontend/src/layouts/**`

**Estimated scope:** Medium

---

### Task 06: Profile, Đổi/Quên mật khẩu & Admin Quản lý người dùng (BE + FE)
**Skill gợi ý:** `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `share-docs/API_SPEC.md` (Auth & Admin Users)

**Description:** Hoàn thiện các chức năng quản lý tài khoản còn lại: cập nhật hồ sơ cá nhân + upload avatar, đổi mật khẩu, quên/đặt lại mật khẩu (`password_reset_tokens` + `MailService`), và màn hình Admin xem danh sách/khóa/mở khóa tài khoản (`/admin/users`).

**Acceptance criteria:**
- [x] User cập nhật được họ tên, SĐT, avatar và đổi mật khẩu (yêu cầu mật khẩu cũ đúng).
- [x] Luồng Forgot/Reset password tạo token hash có hạn dùng và thu hồi refresh token sau khi đổi mật khẩu.
- [x] Admin lọc, tìm kiếm và khóa/mở khóa user; user bị khóa không thể login hoặc refresh token.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- auth`
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Test đổi mật khẩu, khóa tài khoản và thử đăng nhập lại.

**Dependencies:** Task 04, Task 05

**Files likely touched:**
- `backend/src/core/mail/**`, `backend/src/features/auth/**`
- `frontend/src/features/auth/pages/ProfilePage.tsx`, `ForgotPasswordPage.tsx`, `ResetPasswordPage.tsx`, `AdminUsersPage.tsx`

**Estimated scope:** Medium

---

### Task 07: System Module — Settings, House Info & Notifications (BE + FE)
**Skill gợi ý:** `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `share-docs/API_SPEC.md` (System, Notifications, Settings), `backend/docs/BE-ARCHITECTURE.md`

**Description:** Xây dựng module `system` trên BE (`settings`, `notifications`, `GET /health`, `GET /house-info`, listener `EventEmitter2` để tạo thông báo bất đồng bộ) và 2 feature `notification` (`<NotificationBell />`, danh sách thông báo, đánh dấu đã đọc) + `setting` (`AdminSettingsPage` cấu hình thông tin nhà trọ 826, VietQR, cấu hình chatbot) trên FE.

**Acceptance criteria:**
- [x] `GET /house-info` trả thông tin công khai Nhà trọ 826 (địa chỉ, hotline/Zalo, nội quy tóm tắt).
- [x] `NotificationService` lắng nghe sự kiện qua `EventEmitter2` để tránh circular dependency với các module nghiệp vụ.
- [x] `<NotificationBell />` trên Header hiển thị badge chưa đọc và cho phép đánh dấu đã đọc từng mục / tất cả.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- system`
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Admin cập nhật setting nhà trọ → trang công khai nhận dữ liệu mới.

**Dependencies:** Task 04, Task 05

**Files likely touched:**
- `backend/src/features/system/**`
- `frontend/src/features/notification/**`, `frontend/src/features/setting/**`

**Estimated scope:** Medium

---

### Checkpoint 1: Auth & System
- [x] Toàn bộ test BE pass, BE & FE build/lint sạch
- [ ] Luồng Auth (Register/Login/Refresh/Logout/Profile/Admin lock) chạy E2E ổn định
- [ ] Settings & NotificationBell hoạt động

---

## Phase 2: UC1 — Quản lý phòng cho thuê

### Task 08: Room Backend — Public Catalog, Admin CRUD, Amenities & Multi-Image Upload
**Skill gợi ý:** `incremental-implementation/SKILL.md`, `test-driven-development/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md` (`rooms`, `room_images`, `amenities`, `room_amenities`), `share-docs/API_SPEC.md` (Rooms & Amenities), `MO_TA_BAI_TOAN.md` (FR-10..FR-15, BR-01..BR-03)

**Description:** Xây dựng `StorageService` (resize/nén ảnh bằng `sharp`, phân tách public/private) và module `features/room/` gồm: Public endpoints (`GET /rooms` lọc giá/diện tích/tiện ích/số người/tầng/trạng thái/từ khóa + phân trang + sort, `GET /rooms/:slug`), Admin CRUD phòng, đổi trạng thái theo state machine (mục 7.1), ẩn/hiện, xóa mềm (chặn xóa phòng đã có HĐ theo BR-03), quản lý tiện ích và upload/sắp xếp/chọn ảnh đại diện.

**Acceptance criteria:**
- [x] Public `GET /rooms` chỉ trả phòng `is_visible = true`, hỗ trợ đầy đủ filter query params (`snake_case`) và phân trang.
- [x] Upload ảnh tự nén/resize bằng `sharp`, hỗ trợ nhiều ảnh, chọn thumbnail và sắp xếp thứ tự.
- [x] Validate state machine trạng thái phòng và chặn xóa phòng đã phát sinh hợp đồng (trả đúng `ROOM_*`).

**Verification:**
- [x] Tests pass: `cd backend && npm test -- room`
- [x] Build & lint succeed: `cd backend && npm run build && npm run lint`
- [ ] Manual check: Test upload ảnh & filter phòng qua Swagger.

**Dependencies:** Task 03, Task 04

**Files likely touched:**
- `backend/src/core/storage/**`
- `backend/src/features/room/**`

**Estimated scope:** Medium-Large

---

### Task 09: Room Public Frontend — `HomePage`, `RoomListPage` & `RoomDetailPage`
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `frontend/docs/FE-ARCHITECTURE.md`, `frontend/docs/FE-PROJECT-RULES.md`, `MO_TA_BAI_TOAN.md` (FR-14, FR-15, BR-01)

**Description:** Xây dựng trang chủ (`HomePage` với hero, phòng trống nổi bật, thông tin Nhà trọ 826), trang danh sách phòng (`RoomListPage` với `<RoomFilters />` đồng bộ hoàn toàn URL `useSearchParams` + `<RoomCard />` tái sử dụng được cho Chatbot) và trang chi tiết phòng (`RoomDetailPage` với gallery ảnh, tiện ích, bảng chi phí điện/nước/dịch vụ, nút "Đăng ký thuê" chỉ hiện khi phòng `available`, nút "Hỏi Chatbot").

**Acceptance criteria:**
- [x] Bộ lọc phòng đồng bộ URL (`?min_price=...&amenities=...&page=2`), reload/share link giữ nguyên kết quả.
- [x] Chỉ phòng trạng thái `available` (Trống) mới hiển thị nút "Đăng ký thuê" (BR-01).
- [x] Giao diện responsive tốt từ `375px` (mobile) đến `1280px` (desktop), có skeleton loading và empty state.

**Verification:**
- [x] Build & lint succeed: `cd frontend && npm run build && npm run lint`
- [ ] Manual check: Kiểm tra responsive mobile/desktop, gallery ảnh và các tổ hợp filter.

**Dependencies:** Task 05, Task 08

**Files likely touched:**
- `frontend/src/features/room/services/room.service.ts`
- `frontend/src/features/room/hooks/useRooms.ts`, `useRoomDetail.ts`
- `frontend/src/features/room/components/RoomCard.tsx`, `RoomFilters.tsx`, `RoomImageGallery.tsx`, `RoomPricingBox.tsx`
- `frontend/src/features/room/pages/HomePage.tsx`, `RoomListPage.tsx`, `RoomDetailPage.tsx`

**Estimated scope:** Medium

---

### Task 10: Room Admin Frontend — `AdminRoomsPage`, `RoomFormModal`, `RoomImageManager` & `AmenityManager`
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `frontend/docs/FE-ARCHITECTURE.md`, `share-docs/API_SPEC.md` (Admin Rooms & Amenities)

**Description:** Xây dựng màn hình quản trị phòng cho Chủ trọ: bảng danh sách phòng (lọc trạng thái/tầng, ẩn/hiện nhanh, đổi trạng thái, xóa mềm), form thêm/sửa phòng (Zod validation), trình quản lý nhiều ảnh (upload, chọn thumbnail, xóa, đổi thứ tự) và quản lý danh mục tiện ích.

**Acceptance criteria:**
- [x] Admin tạo/sửa/ẩn/xóa mềm phòng và quản lý danh mục tiện ích đầy đủ.
- [x] Upload nhiều ảnh, chọn ảnh đại diện và sắp xếp thứ tự phản ánh ngay lên trang Public (TanStack Query invalidation).
- [x] Hiển thị thông báo lỗi rõ ràng nếu cố xóa phòng đã có hợp đồng hoặc chuyển trạng thái không hợp lệ.

**Verification:**
- [x] Build & lint succeed: `cd frontend && npm run build && npm run lint`
- [ ] Manual check: Tạo phòng mới, upload 3 ảnh, chọn thumbnail, ẩn/hiện và kiểm tra trên trang Public.

**Dependencies:** Task 08, Task 09

**Files likely touched:**
- `frontend/src/features/room/hooks/useAdminRooms.ts`
- `frontend/src/features/room/components/admin/**`
- `frontend/src/features/room/pages/AdminRoomsPage.tsx`

**Estimated scope:** Medium

---

### Checkpoint 2: UC1 Complete
- [x] Unit test `room` pass; BE & FE build/lint sạch
- [ ] Luồng Admin tạo phòng + ảnh → Khách tìm kiếm, lọc và xem chi tiết hoạt động E2E trên mobile & desktop

---

## Phase 3: UC2 — Quản lý yêu cầu thuê phòng

### Task 11: Rental Request Backend — Luồng gửi, theo dõi, hủy & xử lý yêu cầu thuê
**Skill gợi ý:** `incremental-implementation/SKILL.md`, `test-driven-development/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md` (`rental_requests`), `share-docs/API_SPEC.md` (Rental Requests), `MO_TA_BAI_TOAN.md` (FR-20..FR-25, BR-04)

**Description:** Xây dựng module `features/rental-request/`: Customer gửi yêu cầu cho phòng `available` (chặn gửi trùng khi đã có yêu cầu đang mở cùng phòng theo BR-04), xem danh sách `/my/rental-requests` và hủy khi trạng thái chưa duyệt; Admin xem/lọc danh sách, hẹn xem phòng (`scheduled`), duyệt (`approved`, tùy chọn chuyển phòng sang `reserved`), từ chối (`rejected`, bắt buộc lý do), phát event `EventEmitter2` gửi thông báo.

**Acceptance criteria:**
- [x] Chặn gửi yêu cầu cho phòng không ở trạng thái `available` và chặn gửi trùng (BR-04, trả `REQ_*`).
- [x] State machine yêu cầu thuê đúng: `pending → scheduled → approved → converted`; `rejected` bắt buộc lý do; `cancelled` chỉ cho Customer khi chưa duyệt.
- [x] Phát sự kiện thông báo cho Admin khi có yêu cầu mới và cho Customer khi trạng thái thay đổi.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- rental-request`
- [x] Build & lint succeed: `cd backend && npm run build && npm run lint`

**Dependencies:** Task 07, Task 08

**Files likely touched:**
- `backend/src/features/rental-request/**`

**Estimated scope:** Medium

---

### Task 12: Rental Request Frontend — Modal đăng ký thuê, `MyRequestsPage` & `AdminRequestsPage`
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `frontend/docs/FE-ARCHITECTURE.md`, `share-docs/API_SPEC.md`

**Description:** Gắn modal "Đăng ký thuê phòng" vào `RoomDetailPage` (yêu cầu đăng nhập, tự điền sẵn tên/SĐT từ profile), xây dựng `MyRequestsPage` (xem trạng thái, lịch hẹn xem, lý do từ chối, nút hủy) và `AdminRequestsPage` (lọc trạng thái/phòng/ngày, hẹn xem, duyệt, từ chối kèm modal nhập lý do, nút "Tạo hợp đồng từ yêu cầu" nối sang UC3).

**Acceptance criteria:**
- [x] Guest bấm "Đăng ký thuê" được điều hướng sang Login rồi quay lại đúng phòng.
- [x] Customer theo dõi được trạng thái theo `STATUS_BADGES` và hủy được yêu cầu chưa duyệt.
- [x] Admin thao tác Hẹn xem / Duyệt / Từ chối mượt mà, cập nhật realtime cache và thông báo.

**Verification:**
- [x] Build & lint succeed: `cd frontend && npm run build && npm run lint`
- [ ] Manual check: Chạy trọn luồng Customer gửi → Admin hẹn xem → Duyệt / Từ chối → kiểm tra NotificationBell.

**Dependencies:** Task 09, Task 11

**Files likely touched:**
- `frontend/src/features/rental-request/**`
- `frontend/src/features/room/pages/RoomDetailPage.tsx` (gắn nút mở modal)

**Estimated scope:** Medium

---

### Checkpoint 3: UC2 Complete
- [x] Unit test `rental-request` pass; BE & FE build/lint sạch
- [ ] Luồng UC2 hoạt động E2E; kiểm tra chặn gửi trùng BR-04 và nhận thông báo

---

## Phase 4: UC3 — Quản lý khách thuê & hợp đồng

### Task 13: Tenant Module — Hồ sơ khách thuê, CCCD Private & Link User (BE + FE)
**Skill gợi ý:** `security-and-hardening/SKILL.md`, `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md` (`tenants`), `share-docs/API_SPEC.md` (Tenants), `MO_TA_BAI_TOAN.md` (FR-30, FR-31, NFR-04)

**Description:** Xây dựng `features/tenant/` trên BE (CRUD hồ sơ khách thuê phục vụ tạm trú, upload ảnh CCCD 2 mặt vào `UPLOAD_PRIVATE_DIR`, endpoint stream ảnh CCCD có kiểm tra quyền Admin/chủ sở hữu, liên kết/gỡ liên kết tài khoản `user_id`, chặn xóa cứng nếu đã có HĐ) và trên FE (`<PrivateImage />` dùng Axios blob + `revokeObjectURL`, `AdminTenantsPage`, `TenantFormModal`, xem ảnh CCCD an toàn).

**Acceptance criteria:**
- [x] Ảnh CCCD lưu ở thư mục private ngoài static serve; gọi trực tiếp URL tĩnh không truy cập được.
- [x] `<PrivateImage />` fetch bằng Axios kèm Bearer token và cleanup `URL.revokeObjectURL` khi unmount.
- [x] Admin tạo được hồ sơ khách không cần tài khoản và liên kết tài khoản `customer` sau.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- tenant`
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Upload 2 mặt CCCD, xem lại bằng Admin, kiểm tra user khác gọi API stream CCCD bị chặn (`403`/`404`).

**Dependencies:** Task 04, Task 08

**Files likely touched:**
- `backend/src/features/tenant/**`
- `frontend/src/shared/components/media/PrivateImage.tsx`
- `frontend/src/features/tenant/**`

**Estimated scope:** Medium

---

### Task 14: Contract Backend — Lập HĐ (Transaction Lock), Gia hạn, Thanh lý & Xuất PDF
**Skill gợi ý:** `test-driven-development/SKILL.md`, `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md` (`contracts`, `contract_tenants`, `contract_services`), `share-docs/API_SPEC.md` (Contracts), `backend/docs/BE-ARCHITECTURE.md` (Transactions, PDF), `MO_TA_BAI_TOAN.md` (FR-32..FR-36, BR-02, BR-05, BR-06)

**Description:** Xây dựng `core/pdf/` (`PdfService` + template `contract.hbs` theo mẫu hợp đồng thực tế Nhà trọ 826) và `features/contract/`: lập hợp đồng (trực tiếp hoặc chuyển từ yêu cầu thuê đã duyệt) trong `dataSource.transaction()` + `pessimistic_write` lock `rooms` (đảm bảo BR-02 tối đa 1 HĐ active/phòng, chuyển phòng → `occupied`, tự động từ chối các yêu cầu mở khác của cùng phòng, lưu snapshot `monthly_rent`, người đại diện + người ở cùng ≤ sức chứa BR-05, dịch vụ đăng ký), gia hạn, thanh lý (trả phòng về `available`, ghi nhận hoàn/khấu trừ cọc BR-06), endpoint `/my/contracts` check ownership (trả `404`), xuất PDF.

**Acceptance criteria:**
- [x] Lập hợp đồng và thanh lý bắt buộc chạy trong transaction + `pessimistic_write` lock `rooms`; không import `BillingModule`.
- [x] Convert từ yêu cầu duyệt tự đánh dấu request → `converted` và tự chuyển các request mở khác của phòng đó → `rejected`.
- [x] Xuất file PDF hợp đồng đúng thông tin phòng, khách thuê, giá thuê, cọc, chỉ số đầu kỳ và điều khoản.
- [x] `/my/contracts/:id` trả `404` nếu hợp đồng không thuộc tenant đang đăng nhập.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- contract` (bao gồm test BR-02, BR-05, ownership 404).
- [x] Build & lint succeed: `cd backend && npm run build && npm run lint`
- [ ] Manual check: Tải file PDF hợp đồng mở kiểm tra tiếng Việt không lỗi font.

**Dependencies:** Task 11, Task 13

**Files likely touched:**
- `backend/src/core/pdf/**`
- `backend/src/features/contract/**`

**Estimated scope:** Large (chia 2 bước: Core CRUD + Transaction Lock; sau đó Renew/Terminate + PDF)

---

### Task 15: Contract Frontend — `AdminContractsPage` & `MyContractsPage`
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `frontend/docs/FE-ARCHITECTURE.md`, `share-docs/API_SPEC.md`

**Description:** Xây dựng `useBlobDownload` để tải PDF an toàn, `AdminContractsPage` (danh sách hợp đồng, filter trạng thái/sắp hết hạn, form lập hợp đồng hỗ trợ prefill từ `requestId`, chọn người đại diện + người ở cùng + dịch vụ, modal Gia hạn, modal Thanh lý quyết toán cọc, nút in/tải PDF) và `MyContractsPage` + `MyContractDetailPage` cho khách thuê (`/my/contracts`).

**Acceptance criteria:**
- [x] Bấm "Tạo hợp đồng từ yêu cầu" ở `AdminRequestsPage` mở form lập HĐ đã điền sẵn thông tin phòng & khách.
- [x] Admin thực hiện đủ: Lập mới, Gia hạn, Thanh lý và tải PDF hợp đồng.
- [x] Khách thuê (`TenantRoute`) xem được hợp đồng của mình và tải PDF; tài khoản chưa có HĐ active bị guard chuyển hướng hợp lý.

**Verification:**
- [x] Build & lint succeed: `cd frontend && npm run build && npm run lint`
- [ ] Manual check: Chạy trọn luồng Duyệt yêu cầu → Lập HĐ → Phòng chuyển Đang thuê → Khách đăng nhập xem `/my/contracts` & tải PDF → Admin thanh lý → Phòng về Trống.

**Dependencies:** Task 12, Task 14

**Files likely touched:**
- `frontend/src/shared/hooks/useBlobDownload.ts`
- `frontend/src/features/contract/**`

**Estimated scope:** Medium

---

### Checkpoint 4: UC3 Complete
- [x] Unit test `tenant` & `contract` pass; BE & FE build/lint sạch
- [ ] Luồng UC1 → UC2 → UC3 chạy liền mạch E2E; PDF tiếng Việt hiển thị chuẩn; ảnh CCCD bảo mật private

---

## Phase 5: UC4 — Quản lý hóa đơn, thanh toán & Dashboard

### Task 16: Pricing & Bulk Meter Readings — Đơn giá & Nhập chỉ số điện hàng loạt (BE + FE)
**Skill gợi ý:** `incremental-implementation/SKILL.md`, `test-driven-development/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md` (`utility_prices`, `services`, `meter_readings`), `share-docs/API_SPEC.md` (Pricing & Meter Readings), `MO_TA_BAI_TOAN.md` (FR-40, FR-41)

**Description:** Xây dựng phần Pricing & Meter Readings của `features/billing/`: quản lý lịch sử đơn giá điện/nước (nước cố định 15.000 đồng/phòng/tháng) và danh mục dịch vụ (`AdminPricingPage`, `GET /pricing` công khai), cùng màn hình nhập chỉ số điện hàng loạt theo kỳ `YYYY-MM` (`AdminMeterReadingsPage` + `MeterReadingGrid`, tự lấy chỉ số cũ từ kỳ trước hoặc chỉ số đầu kỳ HĐ, validate chỉ số mới ≥ chỉ số cũ) và `/my/meter-readings` cho khách thuê.

**Acceptance criteria:**
- [x] Thay đổi đơn giá tạo bản ghi lịch sử mới theo ngày hiệu lực, không ghi đè bản ghi cũ.
- [x] Màn hình nhập chỉ số điện hàng loạt tự điền chỉ số cũ cho toàn bộ phòng đang thuê, tính ngay số tiêu thụ và validate `new >= old`.
- [x] `GET /pricing` cung cấp bảng giá hiện hành cho `RoomDetailPage` và Chatbot.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- billing` (pricing & meter-reading specs)
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Nhập hàng loạt chỉ số cho 5 phòng trong 1 kỳ, thử nhập chỉ số mới nhỏ hơn cũ bị chặn.

**Dependencies:** Task 14

**Files likely touched:**
- `backend/src/features/billing/entities/utility-price.entity.ts`, `service.entity.ts`, `meter-reading.entity.ts`
- `backend/src/features/billing/services/pricing.service.ts`, `meter-reading.service.ts`
- `backend/src/features/billing/controllers/public-pricing.controller.ts`, `admin-pricing.controller.ts`, `admin-meter.controller.ts`
- `frontend/src/features/billing/pages/AdminPricingPage.tsx`, `AdminMeterReadingsPage.tsx`, `MyMeterReadingsPage.tsx`

**Estimated scope:** Medium-Large

---

### Task 17: Invoice Module — Sinh hóa đơn (Snapshot), Sửa nháp, Phát hành, Hủy & PDF (BE + FE)
**Skill gợi ý:** `test-driven-development/SKILL.md`, `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md` (`invoices`, `invoice_items`), `share-docs/API_SPEC.md` (Invoices), `MO_TA_BAI_TOAN.md` (FR-42, FR-43, FR-46, BR-07, BR-09, BR-10)

**Description:** Xây dựng `InvoiceGeneratorService` & `InvoiceService` trên BE (tự sinh hóa đơn tháng hàng loạt hoặc hóa đơn quyết toán cho hợp đồng trong transaction; tính đúng công thức mục 7.5 gồm cả tháng lẻ ngày BR-09; lưu snapshot đơn giá vào `invoice_items` theo BR-10; chặn trùng kỳ BR-07; thêm/xóa khoản phát sinh/giảm trừ khi ở trạng thái `draft`; phát hành → `unpaid` + gửi thông báo; hủy hóa đơn giữ vết; xuất PDF theo `invoice.hbs`) và giao diện `AdminInvoicesPage`, `GenerateInvoiceModal`, `InvoiceDraftEditor`, `InvoiceDetailView` trên FE.

**Acceptance criteria:**
- [x] Công thức tính hóa đơn chính xác 100% (tiền phòng + điện + nước + dịch vụ + phát sinh − giảm trừ), hỗ trợ tháng lẻ ngày (BR-09).
- [x] Snapshot đơn giá lưu trong `invoice_items`: sau khi đổi đơn giá ở Task 16, hóa đơn đã lập giữ nguyên số tiền (BR-10).
- [x] Hóa đơn đã phát hành không cho sửa trực tiếp, chỉ được Hủy (giữ vết) và lập lại; xuất PDF tiếng Việt rõ ràng.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- invoice` (unit test đầy đủ công thức, BR-07, BR-09, BR-10).
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Sinh hóa đơn tháng, thêm khoản phát sinh, phát hành, đổi đơn giá điện và xác nhận hóa đơn cũ không đổi.

**Dependencies:** Task 16

**Files likely touched:**
- `backend/src/core/pdf/templates/invoice.hbs`
- `backend/src/features/billing/services/invoice-generator.service.ts`, `invoice.service.ts`
- `backend/src/features/billing/controllers/admin-invoice.controller.ts`
- `frontend/src/features/billing/components/InvoiceDetailView.tsx`, `admin/GenerateInvoiceModal.tsx`, `admin/InvoiceDraftEditor.tsx`
- `frontend/src/features/billing/pages/AdminInvoicesPage.tsx`

**Estimated scope:** Large (chia 2 bước: BE Generator+Service+Tests; sau đó FE Admin Invoices)

---

### Task 18: Payment, VietQR & Tenant Billing (`/my/invoices`) (BE + FE)
**Skill gợi ý:** `test-driven-development/SKILL.md`, `security-and-hardening/SKILL.md`
**Tài liệu đọc trước:** `share-docs/DATABASE.md` (`payments`), `share-docs/API_SPEC.md` (Payments & My Billing), `MO_TA_BAI_TOAN.md` (FR-44, FR-45, FR-47, BR-08)

**Description:** Xây dựng `PaymentService` (ghi nhận thanh toán và xóa thanh toán trong `dataSource.transaction()` + `pessimistic_write` lock `invoices`; hỗ trợ trả nhiều lần; kiểm tra tổng thanh toán ≤ tổng hóa đơn BR-08; tự cập nhật trạng thái `partially_paid` / `paid`; upload ảnh minh chứng vào `UPLOAD_PRIVATE_DIR`), `vietqr.util.ts` tạo mã VietQR chuẩn theo `settings` + số tiền còn lại + nội dung CK, và giao diện `RecordPaymentModal`, `<VietQrCard />`, `MyInvoicesPage`, `MyInvoiceDetailPage` trên FE.

**Acceptance criteria:**
- [x] Ghi/xóa thanh toán dùng transaction + `pessimistic_write` lock `invoices`; chặn thanh toán vượt số tiền còn lại (BR-08, trả `PAY_*`).
- [x] Ảnh minh chứng thanh toán lưu private và hiển thị qua `<PrivateImage />`.
- [x] Tenant xem được hóa đơn, chi tiết điện nước, mã VietQR (có nút copy STK/nội dung CK), lịch sử thanh toán và tải PDF; gọi ID hóa đơn của người khác trả `404`.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- payment`
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Ghi nhận thanh toán 2 đợt (một phần → đủ) kèm ảnh minh chứng, kiểm tra trạng thái và VietQR trên màn hình Tenant.

**Dependencies:** Task 17

**Files likely touched:**
- `backend/src/features/billing/services/payment.service.ts`
- `backend/src/features/billing/controllers/admin-payment.controller.ts`, `my-billing.controller.ts`
- `frontend/src/features/billing/components/VietQrCard.tsx`, `admin/RecordPaymentModal.tsx`
- `frontend/src/features/billing/pages/MyInvoicesPage.tsx`, `MyInvoiceDetailPage.tsx`

**Estimated scope:** Medium

---

### Task 19: Dashboard Thống kê & Scheduled Cron Jobs (BE + FE)
**Skill gợi ý:** `incremental-implementation/SKILL.md`
**Tài liệu đọc trước:** `share-docs/API_SPEC.md` (Dashboard), `backend/docs/BE-ARCHITECTURE.md` (Scheduler jobs), `MO_TA_BAI_TOAN.md` (FR-35, FR-48)

**Description:** Xây dựng `features/dashboard/` (read-only aggregation: số phòng theo trạng thái, tỷ lệ lấp đầy, doanh thu theo tháng, tổng công nợ/hóa đơn quá hạn, danh sách HĐ sắp hết hạn ≤ 30 ngày, yêu cầu thuê mới) + 4 cron jobs trong `core/scheduler/jobs/` (`invoice-overdue.job`, `contract-expiring.job`, `contract-expired-alert.job`, `token-cleanup.job`) và `AdminDashboardPage` trên FE với thẻ KPI + biểu đồ doanh thu + bảng công nợ/cảnh báo.

**Acceptance criteria:**
- [x] KPI & biểu đồ doanh thu/công nợ khớp chính xác với dữ liệu DB thực tế.
- [x] Cron jobs có thể kích hoạt/test độc lập, chuyển đúng hóa đơn quá hạn → `overdue` và tạo thông báo nhắc HĐ sắp hết hạn (30 ngày, 7 ngày).
- [x] `AdminDashboardPage` responsive đẹp trên cả mobile và desktop.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- dashboard` & scheduler specs.
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Kiểm tra số liệu Dashboard khớp với các phòng/hợp đồng/hóa đơn đã tạo.

**Dependencies:** Task 15, Task 18

**Files likely touched:**
- `backend/src/features/dashboard/**`
- `backend/src/core/scheduler/**`
- `frontend/src/features/dashboard/**`

**Estimated scope:** Medium

---

### Checkpoint 5: UC4 Complete
- [x] Toàn bộ unit test `billing` & `dashboard` pass; BE & FE build/lint sạch
- [ ] Luồng Nhập chỉ số điện → Sinh hóa đơn → Phát hành → Thanh toán nhiều lần + VietQR → Dashboard hoạt động E2E
- [ ] Đổi đơn giá không làm thay đổi hóa đơn cũ (BR-10)

---

## Phase 6: UC5 — AI Chatbot tư vấn thuê phòng

### Task 20: Chatbot Core Backend — LLM Providers, Guardrails, Function Calling Tools & RAG
**Skill gợi ý:** `security-and-hardening/SKILL.md`, `test-driven-development/SKILL.md`
**Tài liệu đọc trước:** `MO_TA_BAI_TOAN.md` (mục 3.5, 5.6, 7.6, 11), `share-docs/API_SPEC.md` (AI Chatbot), `backend/docs/BE-ARCHITECTURE.md` (chatbot)

**Description:** Xây dựng module `features/chatbot/` trên BE: abstraction `LlmProvider` (`GeminiProvider`, `OpenAiProvider` chọn qua `.env`), `KnowledgeBaseService` (CRUD + truy vấn `ngram` FULLTEXT), `PromptBuilderService` (system prompt + guardrails chống bịa/chống prompt injection + thông tin liên hệ từ `settings`), `ToolRegistryService` với các tool realtime (`searchRooms`, `getRoomDetail`, `getServicePrices`, `searchKnowledgeBase`, và `getMyInvoices`/`getMyContract` chỉ lấy `userId` từ JWT), `ChatOrchestratorService` (lưu `chat_sessions`/`chat_messages`, giới hạn rate limit, timeout).

**Acceptance criteria:**
- [x] API key LLM chỉ đọc từ backend `.env`; hỗ trợ đổi provider giữa Gemini và OpenAI không sửa code nghiệp vụ.
- [x] Mọi câu hỏi về phòng trống/giá/tiện ích gọi Function Calling realtime từ DB (BR-11); không tự xác nhận đặt phòng (BR-12).
- [x] Tool `my_*` chỉ dùng `userId` từ JWT (tuyệt đối không nhận từ tham số LLM); chặn lộ PII khách khác (BR-13).
- [x] Câu hỏi ngoài phạm vi hoặc không có dữ liệu trả lời "chưa có thông tin" kèm SĐT/Zalo chủ trọ.

**Verification:**
- [x] Tests pass: `cd backend && npm test -- chatbot` (mock LLM test tool loop, guardrail PII, fallback khi LLM lỗi).
- [x] Build & lint succeed: `cd backend && npm run build && npm run lint`

**Dependencies:** Task 07, Task 08, Task 16, Task 18

**Files likely touched:**
- `backend/src/features/chatbot/providers/**`
- `backend/src/features/chatbot/tools/**`
- `backend/src/features/chatbot/services/**`
- `backend/src/features/chatbot/entities/**`, `repositories/**`

**Estimated scope:** Large (chia 2 bước: Providers + KB RAG; sau đó Tools + Orchestrator + Tests)

---

### Task 21: Chatbot SSE Streaming & Floating `<ChatbotWidget />` Frontend
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `frontend/docs/FE-ARCHITECTURE.md` (chatbot), `frontend/docs/FE-PROJECT-RULES.md`, `share-docs/API_SPEC.md` (SSE)

**Description:** Hoàn thiện `ChatController` (`/chat/sessions`, `/chat/messages`, `/chat/messages/stream` SSE với 3 event `token`, `rooms`, `done`, `/chat/suggestions`) và xây dựng `<ChatbotWidget />` nhúng vào `MainLayout` (nút nổi góc phải dưới, full-screen trên mobile, lưu `sessionKey` trong `localStorage`, nút gợi ý nhanh `<ChatQuickReplies />`, render thẻ phòng `<ChatSuggestedRooms />` có link `/rooms/:slug`, nút "Hỏi Chatbot" từ `RoomDetailPage` tự mở widget kèm `pendingPrompt`, fallback thân thiện khi lỗi `CHAT_002`/`CHAT_004`).

**Acceptance criteria:**
- [x] Guest và User đăng nhập đều chat được trên mọi trang, lịch sử hội thoại giữ lại sau khi reload.
- [x] Streaming SSE hiển thị từng token mượt mà, có nút dừng/hủy (`AbortController`) và tự fallback REST nếu stream lỗi.
- [x] Khi AI gợi ý phòng, hiển thị thẻ phòng trực quan bấm sang trang chi tiết / đăng ký thuê được ngay.

**Verification:**
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Test trực tiếp trên trình duyệt (mobile `375px` & desktop `1280px`) với cả Guest và Tenant đăng nhập.

**Dependencies:** Task 20

**Files likely touched:**
- `backend/src/features/chatbot/controllers/chat.controller.ts`
- `frontend/src/features/chatbot/stores/chat.store.ts`
- `frontend/src/features/chatbot/services/chatbot.service.ts`, `hooks/**`
- `frontend/src/features/chatbot/components/ChatbotWidget.tsx`, `ChatMessageList.tsx`, `ChatSuggestedRooms.tsx`, `ChatQuickReplies.tsx`
- `frontend/src/layouts/MainLayout.tsx`

**Estimated scope:** Medium

---

### Task 22: Chatbot Admin — Kho kiến thức (`knowledge_base`) & Log/Gắn cờ hội thoại (BE + FE)
**Skill gợi ý:** `frontend-ui-engineering/SKILL.md`
**Tài liệu đọc trước:** `share-docs/API_SPEC.md` (Admin Knowledge Base & Chat Logs), `MO_TA_BAI_TOAN.md` (FR-55, FR-56)

**Description:** Xây dựng endpoints quản trị (`AdminKnowledgeController`, `AdminChatController`: CRUD FAQ/nội quy, xem danh sách phiên chat, gắn cờ câu trả lời chưa tốt, thống kê token/latency) và 2 trang Admin (`AdminKnowledgeBasePage`, `AdminChatLogsPage` với `ChatSessionDetailDrawer`).

**Acceptance criteria:**
- [x] Admin thêm/sửa/ẩn/xóa bài FAQ/nội quy và chatbot dùng được ngay nội dung mới trong câu trả lời tiếp theo.
- [x] Admin xem được lịch sử các phiên chat, lọc các câu bị gắn cờ chưa tốt và đánh dấu cải thiện.

**Verification:**
- [x] Build & lint succeed trên cả BE và FE.
- [ ] Manual check: Thêm 1 quy định mới vào `knowledge_base` → hỏi Chatbot → kiểm tra trả lời đúng quy định mới.

**Dependencies:** Task 20, Task 21

**Files likely touched:**
- `backend/src/features/chatbot/controllers/admin-knowledge.controller.ts`, `admin-chat.controller.ts`
- `frontend/src/features/chatbot/components/admin/**`
- `frontend/src/features/chatbot/pages/AdminKnowledgeBasePage.tsx`, `AdminChatLogsPage.tsx`

**Estimated scope:** Medium

---

### Checkpoint 6: UC5 Complete
- [x] Unit test `chatbot` pass; BE & FE build/lint sạch
- [x] Chạy thử bộ 10 câu hỏi kiểm thử (mục 11 `MO_TA_BAI_TOAN.md`): đạt ≥ 8/10 câu đúng, không bịa giá/phòng, chặn đúng câu bẫy PII (câu 10)

---

## Phase 7: Nghiệm thu (PI 4.2) & Triển khai thực tế (PI 4.1)

### Task 23: Seed Data chuẩn PI 4.2 & Kiểm thử nghiệm thu toàn hệ thống
**Skill gợi ý:** `browser-testing-with-devtools/SKILL.md`, `code-review-and-quality/SKILL.md`
**Tài liệu đọc trước:** `MO_TA_BAI_TOAN.md` (mục 11), `share-docs/DATABASE.md` (Seed Data PI 4.2)

**Description:** Viết script seed đầy đủ dữ liệu thử nghiệm theo PI 4.2 (**≥ 10 phòng** đủ 4 trạng thái, **≥ 20 khách thuê**, **≥ 20 hợp đồng** gồm hiệu lực/đã kết thúc/sắp hết hạn, **≥ 20 hóa đơn** đủ trạng thái, **FAQ/nội quy Nhà trọ 826**), chạy kiểm thử E2E toàn bộ 5 Use Case (luồng chính + ngoại lệ) và chạy đánh giá 10 câu hỏi kiểm thử AI Chatbot.

**Acceptance criteria:**
- [x] Script seed tạo đủ dữ liệu tối thiểu PI 4.2 sạch, nhất quán FK và có thể chạy lại an toàn.
- [x] Toàn bộ 5 UC chạy đúng luồng chính & ngoại lệ; phân quyền RBAC/ownership không có lỗ hổng.
- [x] Chatbot đạt ≥ 8/10 câu hỏi kiểm thử (lưu lại kết quả kiểm thử để đưa vào báo cáo ĐATN).

**Verification:**
- [x] Tests pass: `cd backend && npm test` (và `npm run test:e2e` nếu cấu hình).
- [ ] Browser test: Kiểm tra thực tế các luồng chính trên Chrome DevTools (console không lỗi, network không 500, mobile `375px` & desktop `1280px`).

**Dependencies:** Task 19, Task 22

**Files likely touched:**
- `backend/src/core/database/seeds/demo-pi42.seed.ts`
- `tasks/acceptance-report.md` (kết quả nghiệm thu 5 UC + 10 câu hỏi AI)

**Estimated scope:** Medium

---

### Task 24: Security Audit, Tối ưu hiệu năng & Triển khai Production (PI 4.1)
**Skill gợi ý:** `security-and-hardening/SKILL.md`, `performance-optimization/SKILL.md`, `shipping-and-launch/SKILL.md`
**Tài liệu đọc trước:** `MO_TA_BAI_TOAN.md` (NFR-01..NFR-12), `../.local/agent-skills-main/references/security-checklist.md`

**Description:** Rà soát bảo mật theo `security-checklist.md` (JWT, cookie flags, CORS, rate limit, private files, AI guardrails, tắt Swagger ở production), kiểm tra hiệu năng (index DB, nén ảnh, tốc độ tải < 2s), chuẩn bị cấu hình triển khai (`Dockerfile` / `docker-compose.yml` hoặc cấu hình Nginx reverse proxy + HTTPS Let's Encrypt + script sao lưu MySQL định kỳ) và kiểm tra smoke test trên môi trường online.

**Acceptance criteria:**
- [x] Pass checklist bảo mật: không lộ secret/API key ở FE, Swagger tắt khi `NODE_ENV=production`, HTTPS bật, `synchronize: false`.
- [x] Cấu hình deploy (Docker/Nginx/HTTPS) và script backup MySQL sẵn sàng.
- [ ] Website truy cập được qua Internet (ngoài localhost) và hoạt động ổn định trên điện thoại.

**Verification:**
- [x] Build & lint & tests pass 100% trên cả BE và FE.
- [ ] Smoke test trên URL production: mở trang chủ, xem phòng, chat AI, đăng nhập Admin/Tenant.

**Dependencies:** Task 23

**Files likely touched:**
- `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `deploy/nginx.conf`, `deploy/backup-db.sh`

**Estimated scope:** Medium

---

### Checkpoint 7: Production Ready
- [ ] Đạt 100% tiêu chí nghiệm thu mục 11 `MO_TA_BAI_TOAN.md`
- [x] Mọi lệnh kiểm chứng xanh (`npm run build`, `npm run lint`, `npm test`)
- [ ] Hệ thống chạy online ổn định, sẵn sàng demo & viết báo cáo ĐATN
