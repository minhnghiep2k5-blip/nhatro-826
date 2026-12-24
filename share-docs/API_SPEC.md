## Cập nhật tuần 6 ngày 11/12/2026

JWT được đối chiếu tài khoản còn hoạt động và vai trò hiện tại mỗi request; khóa tài khoản làm access token cũ bị từ chối 401. isTenant trong đăng nhập/refresh/me là có hồ sơ khách thuê is_active được liên kết; không yêu cầu hợp đồng active. Quyền đọc hợp đồng/hóa đơn vẫn kiểm từng tài nguyên.

POST /admin/tenants và PATCH /admin/tenants/:id/link-user chỉ liên kết customer còn hoạt động: thiếu tài khoản trả USER_001/404; admin/khóa trả SYS_002/400; đã liên kết hồ sơ khác trả TEN_003/409. PATCH /admin/tenants/:id nhận email=null để xóa email hồ sơ; không thay tài khoản liên kết. Bằng chứng 13 E2E tại backend/test/week6-foundation.e2e-spec.ts.

# API Specification

> Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826.
> Tham chiếu: `DATABASE.md` (schema, enums, business rules), `MO_TA_BAI_TOAN.md` (FR/NFR, Use Case).

## Overview

| Setting | Value |
|---------|-------|
| Base URL | `/api/v1` |
| Versioning | URL path (`/api/v1/`, `/api/v2/`) |
| Content-Type | `application/json` (trừ upload: `multipart/form-data`, PDF: `application/pdf`, stream chat: `text/event-stream`) |
| Encoding | UTF-8 |
| Naming | JSON body/response: **camelCase**; query params: **snake_case** |
| Date format | `DATE` → `"2026-12-01"`; `DATETIME` → ISO 8601 `"2026-12-01T09:30:00+07:00"`; kỳ hóa đơn → `"2026-12"` |
| Money | Số nguyên VNĐ (`3500000`) |
| API Docs | Swagger tại `/api/docs` (chỉ bật ở dev/staging) |

---

## Authentication

### Token Flow

```
┌─────────┐     POST /auth/login      ┌─────────┐
│ Client  │ ──────────────────────────▶│ Server  │
│         │◀────────────────────────── │         │
└─────────┘  access_token (body)       └─────────┘
             refresh_token (httpOnly cookie)
```

| Token | Lifetime | Storage |
|-------|----------|---------|
| Access Token | 15 minutes | Client memory |
| Refresh Token | 7 days | httpOnly, Secure, SameSite=Strict cookie (path `/api/v1/auth`) |

JWT payload: `{ sub: userId, email, role }`.

### Header Format

```
Authorization: Bearer <access_token>
```

### Access Levels

| Level | Ký hiệu | Mô tả |
|-------|---------|-------|
| Public | `No` | Không cần đăng nhập: xem phòng, tiện ích, thông tin nhà trọ, chatbot, register/login |
| Optional | `Opt` | Không bắt buộc; nếu có token thì gắn user (chatbot) |
| Customer | `Yes` | Đăng nhập (role `customer` hoặc `admin`) |
| Tenant | `Tenant` | Customer **có hồ sơ `tenants` liên kết** — chỉ thấy dữ liệu của chính mình (ownership check) |
| Admin | `Admin` | Endpoints dưới `/admin/*`, role `admin` |

### Auth Errors

| Code | Status | Description |
|------|--------|-------------|
| AUTH_001 | 401 | Invalid credentials |
| AUTH_002 | 401 | Token expired |
| AUTH_003 | 401 | Token invalid |
| AUTH_004 | 403 | Insufficient permissions |
| AUTH_005 | 409 | Email already exists |
| AUTH_006 | 409 | Phone already exists |
| AUTH_007 | 403 | Account is locked |
| AUTH_008 | 400 | Reset token invalid or expired |
| AUTH_009 | 400 | Current password incorrect |

---

## Request Conventions

### Pagination

```
GET /rooms?page=2&limit=12
```

| Param | Type | Default | Max |
|-------|------|---------|-----|
| page | number | 1 | - |
| limit | number | 10 | 100 |

### Sorting

```
GET /rooms?sort=price&order=asc
```

| Param | Values | Default |
|-------|--------|---------|
| sort | Tùy endpoint (whitelist), ví dụ `price`, `area`, `created_at` | `created_at` |
| order | `asc` / `desc` | `desc` |

### Filtering

```
GET /rooms?min_price=1500000&max_price=2500000&amenity_ids=1,3&occupants=2
GET /admin/invoices?period=2026-12&status=unpaid,overdue
GET /admin/contracts?status=active&expiring=true
GET /admin/tenants?keyword=nguyen
```

- Nhiều giá trị: phân tách bằng dấu phẩy.
- `keyword`: tìm kiếm gần đúng (LIKE) trên các cột được chỉ định của từng endpoint.

### File Upload

```
Content-Type: multipart/form-data
Field: file (single) | files (multiple, tối đa 10)
Max size: 5MB/file
Types: image/jpeg, image/png, image/webp
```

- Ảnh phòng: resize tối đa 1600px, sinh thumbnail; lưu **public** (`/uploads/rooms/...`).
- Ảnh CCCD, minh chứng thanh toán: lưu **private**, chỉ tải qua endpoint có xác thực.

---

## Response Format

### Success (Single)

```json
{
  "success": true,
  "data": { "id": 1, "code": "P101" },
  "message": "Created successfully"
}
```

### Success (List + Pagination)

```json
{
  "success": true,
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error

```json
{
  "success": false,
  "error": {
    "code": "ROOM_001",
    "message": "Room not found",
    "details": {}
  }
}
```

Validation error (`SYS_002`) trả `details` dạng `{ "field": ["message", ...] }`, message tiếng Việt để FE hiển thị trực tiếp.

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| **Auth** |||
| AUTH_001 → AUTH_009 | | Xem mục Auth Errors |
| **User** |||
| USER_001 | 404 | User not found |
| USER_002 | 400 | Cannot lock yourself |
| **Room** |||
| ROOM_001 | 404 | Room not found |
| ROOM_002 | 409 | Room code already exists |
| ROOM_003 | 400 | Room is not available |
| ROOM_004 | 400 | Invalid status transition |
| ROOM_005 | 400 | Cannot delete room with contracts/invoices |
| ROOM_006 | 404 | Room image not found |
| ROOM_007 | 404 | Amenity not found |
| **Rental Request** |||
| REQ_001 | 404 | Rental request not found |
| REQ_002 | 409 | Already has an open request for this room |
| REQ_003 | 400 | Invalid status transition |
| REQ_004 | 400 | Occupants exceed room capacity |
| REQ_005 | 400 | Reject reason is required |
| **Tenant** |||
| TEN_001 | 404 | Tenant not found |
| TEN_002 | 409 | ID card number already exists |
| TEN_003 | 409 | User already linked to another tenant |
| TEN_004 | 400 | Cannot delete tenant with contracts |
| TEN_005 | 404 | Current user has no tenant profile |
| **Contract** |||
| CON_001 | 404 | Contract not found |
| CON_002 | 409 | Room already has an active contract |
| CON_003 | 400 | End date must be after start date |
| CON_004 | 400 | Exactly one representative required |
| CON_005 | 400 | Contract is not active |
| CON_006 | 400 | Occupants exceed room capacity |
| CON_007 | 400 | Rental request must be approved |
| CON_008 | 400 | Unpaid invoices exist (cannot terminate) |
| **Meter** |||
| MTR_001 | 400 | New reading less than old reading |
| MTR_002 | 409 | Reading already invoiced (locked) |
| MTR_003 | 400 | Room has no active contract in period |
| **Billing / Invoice** |||
| INV_001 | 404 | Invoice not found |
| INV_002 | 409 | Invoice already exists for this period |
| INV_003 | 400 | Missing meter reading for period |
| INV_004 | 400 | Invoice is not editable (not draft) |
| INV_005 | 400 | Invalid status transition |
| INV_006 | 400 | No utility price configured |
| SRV_001 | 404 | Service not found |
| SRV_002 | 409 | Service name already exists |
| **Payment** |||
| PAY_001 | 400 | Amount exceeds remaining balance |
| PAY_002 | 400 | Invoice not payable (draft/cancelled/paid) |
| PAY_003 | 404 | Payment not found |
| **Chatbot** |||
| CHAT_001 | 404 | Chat session not found |
| CHAT_002 | 429 | Too many messages |
| CHAT_003 | 400 | Message too long (> 1000 chars) |
| CHAT_004 | 503 | AI service unavailable |
| KB_001 | 404 | Knowledge base entry not found |
| **File** |||
| FILE_001 | 400 | Invalid file type |
| FILE_002 | 413 | File too large |
| FILE_003 | 404 | File not found |
| **System** |||
| SYS_001 | 500 | Internal server error |
| SYS_002 | 400 | Validation error |
| SYS_003 | 404 | Resource not found |
| SYS_004 | 429 | Too many requests |

---

## Endpoints by Feature

### Auth Feature

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/auth/register` | Register new customer | No |
| POST | `/auth/login` | Login, get tokens | No |
| POST | `/auth/refresh` | Refresh access token (rotate) | No* |
| POST | `/auth/logout` | Logout, revoke current token | Yes |
| POST | `/auth/logout-all` | Revoke all tokens | Yes |
| POST | `/auth/forgot-password` | Send reset link to email | No |
| POST | `/auth/reset-password` | Reset password by token | No |
| GET | `/auth/me` | Current user (+ `isTenant`, `tenantId`) | Yes |
| PATCH | `/auth/me` | Update profile (fullName, phone) | Yes |
| POST | `/auth/me/avatar` | Upload avatar (`file`) | Yes |
| PATCH | `/auth/change-password` | Change password (revoke other sessions) | Yes |
| GET | `/auth/sessions` | List active sessions | Yes |
| DELETE | `/auth/sessions/:id` | Revoke a session | Yes |

*Uses refresh token from httpOnly cookie

**Admin Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/users` | List users (`keyword`, `role`, `is_active`) | Admin |
| GET | `/admin/users/:id` | User detail | Admin |
| PATCH | `/admin/users/:id/status` | Lock / unlock (`isActive`) | Admin |

---

### Room Feature (UC1)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/rooms` | List public rooms (search, filter, sort) | No |
| GET | `/rooms/:slug` | Room detail + images + amenities | No |
| GET | `/amenities` | List active amenities | No |
| GET | `/house-info` | Thông tin nhà trọ public (địa chỉ, SĐT, nội quy, giờ đóng cổng) | No |
| GET | `/pricing` | Đơn giá điện/nước hiện hành + dịch vụ đang áp dụng | No |

`GET /rooms` query: `keyword`, `status` (mặc định `available`; cho phép `all`), `min_price`, `max_price`, `min_area`, `max_area`, `floor`, `occupants` (≥ max_occupants), `amenity_ids` (phòng phải có **tất cả**), `sort` ∈ {`price`, `area`, `created_at`}, `order`, `page`, `limit`. Chỉ trả phòng `is_visible = true AND is_active = true`.

**Admin Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/rooms` | List all rooms (kể cả ẩn), kèm hợp đồng active | Admin |
| GET | `/admin/rooms/:id` | Room detail (admin) | Admin |
| POST | `/admin/rooms` | Create room | Admin |
| PATCH | `/admin/rooms/:id` | Update room | Admin |
| DELETE | `/admin/rooms/:id` | Soft delete (`is_active = false`) | Admin |
| PATCH | `/admin/rooms/:id/status` | Change status (available ↔ reserved/maintenance) | Admin |
| PATCH | `/admin/rooms/:id/visibility` | Show / hide (`isVisible`) | Admin |
| PUT | `/admin/rooms/:id/amenities` | Replace amenities (`amenityIds[]`) | Admin |
| POST | `/admin/rooms/:id/images` | Upload images (`files`) | Admin |
| PATCH | `/admin/rooms/:id/images/order` | Reorder (`imageIds[]`) | Admin |
| PATCH | `/admin/rooms/:id/thumbnail` | Set thumbnail (`imageId`) | Admin |
| DELETE | `/admin/room-images/:id` | Delete image | Admin |
| GET | `/admin/amenities` | List amenities | Admin |
| POST | `/admin/amenities` | Create amenity | Admin |
| PATCH | `/admin/amenities/:id` | Update amenity | Admin |
| DELETE | `/admin/amenities/:id` | Delete (soft) amenity | Admin |

> `occupied` không đổi trực tiếp qua `/status`: chỉ thay đổi khi tạo / thanh lý hợp đồng (ROOM_004).

---

### Rental Request Feature (UC2)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/rental-requests` | Gửi yêu cầu thuê | Yes |
| GET | `/rental-requests` | Danh sách yêu cầu của tôi | Yes |
| GET | `/rental-requests/:id` | Chi tiết (chỉ chủ sở hữu) | Yes |
| PATCH | `/rental-requests/:id/cancel` | Hủy (khi `pending`/`scheduled`) | Yes |

**Admin Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/rental-requests` | List (`status`, `room_id`, `from`, `to`, `keyword`) | Admin |
| GET | `/admin/rental-requests/:id` | Detail | Admin |
| PATCH | `/admin/rental-requests/:id/schedule` | Hẹn xem phòng (`scheduledViewingAt`, `adminNote`) | Admin |
| PATCH | `/admin/rental-requests/:id/approve` | Duyệt (option `markRoomReserved`) | Admin |
| PATCH | `/admin/rental-requests/:id/reject` | Từ chối (`rejectReason` bắt buộc) | Admin |
| GET | `/admin/rental-requests/:id/contract-draft` | Dữ liệu prefill để tạo hợp đồng | Admin |

> Chuyển yêu cầu thành hợp đồng: `POST /admin/contracts` với `rentalRequestId` → request chuyển `converted`.

---

### Tenant & Contract Feature (UC3)

**Tenant (self-service):**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/my/tenant-profile` | Hồ sơ khách thuê của tôi | Tenant |
| GET | `/my/contracts` | Hợp đồng của tôi | Tenant |
| GET | `/my/contracts/:id` | Chi tiết hợp đồng | Tenant |
| GET | `/my/contracts/:id/pdf` | Tải hợp đồng PDF | Tenant |

**Admin Endpoints — Tenants:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/tenants` | List (`keyword`: tên/SĐT/CCCD, `is_renting`) | Admin |
| GET | `/admin/tenants/:id` | Detail + lịch sử hợp đồng | Admin |
| POST | `/admin/tenants` | Create tenant | Admin |
| PATCH | `/admin/tenants/:id` | Update tenant | Admin |
| DELETE | `/admin/tenants/:id` | Soft delete | Admin |
| POST | `/admin/tenants/:id/id-card` | Upload CCCD (`front`, `back`) | Admin |
| GET | `/admin/tenants/:id/id-card/:side` | Xem ảnh CCCD (`front`/`back`, stream private file) | Admin |
| PATCH | `/admin/tenants/:id/link-user` | Liên kết tài khoản (`userId` hoặc `email`) | Admin |
| DELETE | `/admin/tenants/:id/link-user` | Bỏ liên kết | Admin |

**Admin Endpoints — Contracts:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/contracts` | List (`status`, `room_id`, `tenant_id`, `expiring`, `keyword`) | Admin |
| GET | `/admin/contracts/:id` | Detail (tenants, services, invoices) | Admin |
| POST | `/admin/contracts` | Create contract | Admin |
| PATCH | `/admin/contracts/:id` | Update (terms, billingDay, paymentDueDays, occupants) | Admin |
| PUT | `/admin/contracts/:id/tenants` | Cập nhật người ở cùng | Admin |
| PUT | `/admin/contracts/:id/services` | Cập nhật dịch vụ áp dụng | Admin |
| POST | `/admin/contracts/:id/renew` | Gia hạn → tạo HĐ mới, HĐ cũ `ended` | Admin |
| POST | `/admin/contracts/:id/terminate` | Thanh lý (chốt chỉ số, quyết toán cọc) | Admin |
| GET | `/admin/contracts/:id/pdf` | Xuất hợp đồng PDF | Admin |

---

### Billing Feature (UC4)

**Tenant (self-service):**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/my/invoices` | Hóa đơn của tôi (`status`, `period`) — không trả `draft`/`cancelled` | Tenant |
| GET | `/my/invoices/:id` | Chi tiết + items + payments + VietQR | Tenant |
| GET | `/my/invoices/:id/pdf` | Tải hóa đơn PDF | Tenant |
| GET | `/my/meter-readings` | Lịch sử chỉ số điện phòng tôi | Tenant |

**Admin Endpoints — Price config:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/utility-prices` | Lịch sử đơn giá (`type`) | Admin |
| GET | `/admin/utility-prices/current` | Đơn giá điện/nước hiện hành | Admin |
| POST | `/admin/utility-prices` | Thêm đơn giá mới (`type`, `pricingMethod`, `unitPrice`, `effectiveFrom`) | Admin |
| GET | `/admin/services` | List services | Admin |
| POST | `/admin/services` | Create service | Admin |
| PATCH | `/admin/services/:id` | Update service | Admin |
| DELETE | `/admin/services/:id` | Soft delete | Admin |

**Admin Endpoints — Meter readings:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/meter-readings` | Bảng nhập theo kỳ (`period` bắt buộc): mọi phòng có HĐ active + chỉ số cũ | Admin |
| PUT | `/admin/meter-readings/bulk` | Lưu hàng loạt (upsert theo room + period) | Admin |
| PATCH | `/admin/meter-readings/:id` | Sửa 1 bản ghi (khi chưa có hóa đơn phát hành) | Admin |

**Admin Endpoints — Invoices & Payments:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/admin/invoices/generate` | Sinh hóa đơn nháp theo kỳ (tất cả / `contractIds[]`) | Admin |
| GET | `/admin/invoices` | List (`period`, `status`, `room_id`, `contract_id`, `keyword`) | Admin |
| GET | `/admin/invoices/:id` | Detail (items, payments) | Admin |
| PATCH | `/admin/invoices/:id` | Sửa hóa đơn nháp (items extra/discount, note, dueDate) | Admin |
| POST | `/admin/invoices/:id/issue` | Phát hành (`draft` → `unpaid`), gửi notification | Admin |
| POST | `/admin/invoices/issue-bulk` | Phát hành nhiều (`invoiceIds[]`) | Admin |
| POST | `/admin/invoices/:id/cancel` | Hủy (`cancelReason`) | Admin |
| GET | `/admin/invoices/:id/pdf` | Xuất PDF | Admin |
| POST | `/admin/invoices/:id/payments` | Ghi nhận thanh toán (JSON hoặc multipart kèm `proof`) | Admin |
| GET | `/admin/payments` | List payments (`from`, `to`, `method`) | Admin |
| GET | `/admin/payments/:id/proof` | Xem ảnh minh chứng (private) | Admin |
| DELETE | `/admin/payments/:id` | Xóa thanh toán nhập nhầm (tính lại `paidAmount`, status) | Admin |

**Admin Endpoints — Dashboard & Reports:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/dashboard/summary` | Số phòng theo status, tỷ lệ lấp đầy, doanh thu tháng, công nợ, HĐ sắp hết hạn, yêu cầu mới | Admin |
| GET | `/admin/reports/revenue` | Doanh thu theo tháng (`year`) — tính theo `payments.paid_at` | Admin |
| GET | `/admin/reports/debts` | Danh sách công nợ (hóa đơn `unpaid`/`partially_paid`/`overdue`) | Admin |

---

### AI Chatbot Feature (UC5)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/chat/sessions` | Tạo session (trả `sessionKey`) | Opt |
| GET | `/chat/sessions/:sessionKey/messages` | Lịch sử hội thoại | Opt* |
| POST | `/chat/messages` | Gửi câu hỏi, nhận trả lời (JSON) | Opt |
| POST | `/chat/messages/stream` | Gửi câu hỏi, nhận trả lời dạng SSE | Opt |
| GET | `/chat/suggestions` | Câu hỏi gợi ý nhanh | No |

*Session của user đã đăng nhập chỉ chủ sở hữu đọc được; session guest xác thực bằng `sessionKey`.

**Admin Endpoints:**

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/admin/knowledge-base` | List (`category`, `keyword`, `is_active`) | Admin |
| POST | `/admin/knowledge-base` | Create entry | Admin |
| PATCH | `/admin/knowledge-base/:id` | Update entry | Admin |
| DELETE | `/admin/knowledge-base/:id` | Soft delete | Admin |
| GET | `/admin/chat/sessions` | List sessions (`from`, `to`, `has_flagged`) | Admin |
| GET | `/admin/chat/sessions/:id` | Messages of session (kèm metadata) | Admin |
| PATCH | `/admin/chat/messages/:id/flag` | Đánh dấu / bỏ đánh dấu (`isFlagged`) | Admin |
| GET | `/admin/chat/stats` | Số câu hỏi, tỉ lệ flagged, tokens, latency trung bình | Admin |

---

### Notification & System Feature

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/notifications` | Thông báo của tôi (`is_read`) | Yes |
| GET | `/notifications/unread-count` | Số chưa đọc | Yes |
| PATCH | `/notifications/:id/read` | Đánh dấu đã đọc | Yes |
| PATCH | `/notifications/read-all` | Đọc tất cả | Yes |
| GET | `/admin/settings` | Toàn bộ settings | Admin |
| PUT | `/admin/settings` | Cập nhật nhiều key (`{ key: value }`) | Admin |
| GET | `/health` | Health check | No |

---

## Endpoint Details

### POST /auth/register

```json
// Request
{
  "email": "user@example.com",
  "password": "Secure@123",
  "fullName": "Nguyen Van A",
  "phone": "0901234567"
}

// Response 201
{
  "success": true,
  "data": {
    "id": 21,
    "email": "user@example.com",
    "fullName": "Nguyen Van A",
    "phone": "0901234567",
    "role": "customer"
  },
  "message": "Registration successful"
}
```

Validation: email hợp lệ; password ≥ 8 ký tự, có chữ và số; phone theo regex VN `^(0|\+84)\d{9}$`.

| Error | Status | Condition |
|-------|--------|-----------|
| AUTH_005 | 409 | Email exists |
| AUTH_006 | 409 | Phone exists |
| SYS_002 | 400 | Invalid input |

---

### POST /auth/login

```json
// Request
{
  "email": "user@example.com",
  "password": "Secure@123"
}

// Response 200
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "user": {
      "id": 21,
      "email": "user@example.com",
      "fullName": "Nguyen Van A",
      "role": "customer",
      "avatarUrl": null,
      "isTenant": true,
      "tenantId": 7
    }
  }
}
// + Set-Cookie: refreshToken=xxx; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth
```

| Error | Status | Condition |
|-------|--------|-----------|
| AUTH_001 | 401 | Sai email/mật khẩu |
| AUTH_007 | 403 | Tài khoản bị khóa |
| SYS_004 | 429 | > 5 lần/phút |

---

### GET /rooms

```
GET /rooms?min_price=1500000&max_price=2500000&occupants=2&amenity_ids=1,3&sort=price&order=asc&page=1&limit=12
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": 3,
      "code": "P201",
      "name": "Phòng 201 - Có gác xép",
      "slug": "phong-201-co-gac-xep",
      "floor": 2,
      "area": 22.5,
      "price": 2000000,
      "deposit": 2000000,
      "maxOccupants": 3,
      "status": "available",
      "thumbnailUrl": "/uploads/rooms/p201/thumb.webp",
      "amenities": [
        { "id": 1, "name": "Điều hòa", "icon": "snowflake" },
        { "id": 3, "name": "Gác xép", "icon": "stairs" }
      ]
    }
  ],
  "meta": { "page": 1, "limit": 12, "total": 4, "totalPages": 1 }
}
```

---

### GET /rooms/:slug

```json
// Response 200
{
  "success": true,
  "data": {
    "id": 3,
    "code": "P201",
    "name": "Phòng 201 - Có gác xép",
    "slug": "phong-201-co-gac-xep",
    "floor": 2,
    "area": 22.5,
    "price": 2000000,
    "deposit": 2000000,
    "maxOccupants": 3,
    "status": "available",
    "description": "Phòng thoáng, cửa sổ hướng Nam...",
    "images": [
      { "id": 10, "imageUrl": "/uploads/rooms/p201/1.webp", "sortOrder": 0 }
    ],
    "amenities": [ { "id": 1, "name": "Điều hòa", "icon": "snowflake" } ],
    "pricing": {
      "electric": { "pricingMethod": "per_unit", "unitPrice": 3500 },
      "water": { "pricingMethod": "per_room", "unitPrice": 15000 },
      "services": [
        { "id": 1, "name": "Wifi", "unitType": "per_room", "unitPrice": 100000 },
        { "id": 2, "name": "Gửi xe", "unitType": "per_vehicle", "unitPrice": 50000 }
      ]
    },
    "canRequest": true
  }
}
```

`canRequest = status === 'available'`. Phòng ẩn/đã xóa → `ROOM_001`.

---

### POST /rental-requests

```json
// Request
{
  "roomId": 3,
  "fullName": "Nguyen Van A",
  "phone": "0901234567",
  "expectedMoveInDate": "2026-12-15",
  "occupants": 2,
  "leaseMonths": 6,
  "preferredViewingAt": "2026-12-01T17:30:00+07:00",
  "note": "Sinh viên ICTU, cần chỗ để 2 xe máy"
}

// Response 201
{
  "success": true,
  "data": {
    "id": 45,
    "status": "pending",
    "room": { "id": 3, "code": "P201", "name": "Phòng 201 - Có gác xép" },
    "expectedMoveInDate": "2026-12-15",
    "occupants": 2,
    "createdAt": "2026-11-25T10:20:00+07:00"
  },
  "message": "Đã gửi yêu cầu thuê, chủ trọ sẽ liên hệ sớm"
}
```

**Business Logic:**
1. Room tồn tại, visible và `status = available`
2. `occupants ≤ room.maxOccupants`; `expectedMoveInDate ≥ today`
3. User chưa có request mở (`pending/scheduled/approved`) cho phòng này (BR-04)
4. Tạo request `pending`; tạo `notifications` cho mọi admin (`rental_request_created`)

| Error | Status | Condition |
|-------|--------|-----------|
| ROOM_001 | 404 | Room not found |
| ROOM_003 | 400 | Room not available |
| REQ_002 | 409 | Duplicate open request |
| REQ_004 | 400 | Over capacity |

---

### PATCH /admin/rental-requests/:id/reject

```json
// Request
{ "rejectReason": "Phòng đã có người đặt cọc trước" }

// Response 200
{
  "success": true,
  "data": { "id": 45, "status": "rejected", "rejectReason": "Phòng đã có người đặt cọc trước", "handledAt": "2026-11-26T08:00:00+07:00" }
}
```

Cho phép từ `pending`, `scheduled`, `approved`. Gửi notification `rental_request_updated` cho khách.

| Error | Status | Condition |
|-------|--------|-----------|
| REQ_001 | 404 | Not found |
| REQ_003 | 400 | Đã `converted`/`cancelled`/`rejected` |
| REQ_005 | 400 | Thiếu lý do |

---

### POST /admin/contracts

```json
// Request
{
  "roomId": 3,
  "rentalRequestId": 45,
  "startDate": "2026-12-15",
  "endDate": "2027-06-14",
  "monthlyRent": 2000000,
  "deposit": 2000000,
  "billingDay": 5,
  "paymentDueDays": 5,
  "occupants": 2,
  "electricStartReading": 1250,
  "waterStartReading": 340,
  "terms": "Không nuôi thú cưng...",
  "tenants": [
    { "tenantId": 7, "isRepresentative": true },
    { "tenant": { "fullName": "Tran Van B", "phone": "0912345678", "idCardNumber": "019203001234" }, "isRepresentative": false }
  ],
  "services": [
    { "serviceId": 1, "quantity": 1 },
    { "serviceId": 2, "quantity": 2, "unitPrice": 40000 }
  ]
}

// Response 201
{
  "success": true,
  "data": {
    "id": 21,
    "code": "HD-2026-0021",
    "status": "active",
    "room": { "id": 3, "code": "P201", "status": "occupied" },
    "startDate": "2026-12-15",
    "endDate": "2027-06-14",
    "monthlyRent": 2000000,
    "deposit": 2000000,
    "tenants": [
      { "id": 7, "fullName": "Nguyen Van A", "isRepresentative": true },
      { "id": 22, "fullName": "Tran Van B", "isRepresentative": false }
    ]
  }
}
```

**Business Logic (1 transaction):**
1. Lock `rooms` row (`pessimistic_write`); room `available` hoặc `reserved`; không có HĐ `active` (BR-02)
2. Nếu có `rentalRequestId`: request phải `approved` → set `converted`; các request mở khác của phòng → `rejected` (lý do "Phòng đã có người thuê")
3. Validate ngày, `occupants ≤ maxOccupants`, đúng 1 representative
4. Tạo tenant mới inline (nếu có), insert `contracts`, `contract_tenants`, `contract_services`
5. Update `rooms.status = occupied`
6. Notification cho user liên kết với tenant đại diện

| Error | Status | Condition |
|-------|--------|-----------|
| ROOM_003 | 400 | Room not available |
| CON_002 | 409 | Room has active contract |
| CON_003 | 400 | Invalid dates |
| CON_004 | 400 | Representative count ≠ 1 |
| CON_006 | 400 | Over capacity |
| CON_007 | 400 | Request not approved |
| TEN_002 | 409 | CCCD trùng (tenant inline) |

---

### POST /admin/contracts/:id/terminate

```json
// Request
{
  "terminatedAt": "2027-03-10",
  "electricEndReading": 1720,
  "waterEndReading": 395,
  "depositRefund": 1500000,
  "terminationNote": "Trả phòng trước hạn, khấu trừ 500.000đ sửa cửa",
  "createSettlementInvoice": true
}

// Response 200
{
  "success": true,
  "data": {
    "contract": { "id": 21, "status": "terminated", "terminatedAt": "2027-03-10", "depositRefund": 1500000 },
    "room": { "id": 3, "status": "available" },
    "settlementInvoice": { "id": 130, "code": "HDN-2027-03-P201-QT", "type": "settlement", "status": "draft", "totalAmount": 820000 }
  }
}
```

**Business Logic (1 transaction):** HĐ phải `active` → ghi `meter_readings` kỳ cuối → (tùy chọn) sinh hóa đơn `settlement` (tiền phòng theo ngày + điện nước + DV) → `status = terminated` (nếu `terminatedAt ≥ endDate` thì `ended`) → `rooms.status = available`.

| Error | Status | Condition |
|-------|--------|-----------|
| CON_005 | 400 | Contract not active |
| MTR_001 | 400 | End reading < last reading |

---

### GET /admin/meter-readings?period=2026-12

```json
// Response 200
{
  "success": true,
  "data": {
    "period": "2026-12",
    "electricPrice": 3500,
    "waterPrice": 15000,
    "rows": [
      {
        "roomId": 3,
        "roomCode": "P201",
        "contractId": 21,
        "readingId": null,
        "electricOld": 1250,
        "electricNew": null,
        "waterOld": 340,
        "waterNew": null,
        "invoiced": false
      }
    ]
  }
}
```

Phí nước cố định 15.000 đồng/phòng/tháng. Các trường chỉ số nước phục vụ tra cứu lịch sử và có thể bỏ qua khi ghi chỉ số điện.

`electricOld/waterOld` = chỉ số mới của kỳ liền trước, nếu chưa có thì lấy `contracts.*_start_reading`.

### PUT /admin/meter-readings/bulk

```json
// Request
{
  "period": "2026-12",
  "readingDate": "2027-01-05",
  "items": [
    { "roomId": 3, "electricOld": 1250, "electricNew": 1340 },
    { "roomId": 4, "electricOld": 940, "electricNew": 980 }
  ]
}

// Response 200
{
  "success": true,
  "data": { "saved": 2, "errors": [] },
  "message": "Đã lưu chỉ số 2 phòng"
}
```

Lỗi từng dòng trả trong `errors` (`{ roomId, code, message }`), các dòng hợp lệ vẫn được lưu. Dòng đã có hóa đơn phát hành → `MTR_002`.

---

### POST /admin/invoices/generate

```json
// Request
{
  "period": "2026-12",
  "contractIds": [],          // rỗng = tất cả HĐ active trong kỳ
  "issueDate": "2027-01-05"
}

// Response 201
{
  "success": true,
  "data": {
    "created": 9,
    "skipped": [
      { "contractId": 18, "roomCode": "P105", "code": "INV_003", "reason": "Chưa nhập chỉ số điện" },
      { "contractId": 12, "roomCode": "P102", "code": "INV_002", "reason": "Đã có hóa đơn kỳ này" }
    ],
    "invoices": [
      { "id": 120, "code": "HDN-2026-12-P201", "roomCode": "P201", "totalAmount": 2480000, "status": "draft" }
    ]
  }
}
```

**Business Logic (mỗi hóa đơn 1 transaction):**
1. Lấy `meter_readings` (room, period) — bắt buộc
2. Lấy `utility_prices` hiệu lực tại `issueDate` (INV_006 nếu thiếu)
3. Sinh `invoice_items` theo bảng *Invoice generation* trong `DATABASE.md` (rent – tính theo ngày nếu tháng lẻ, electric, water, services)
4. Tính `subtotal`, `discountAmount`, `totalAmount`; `status = draft`; `dueDate = issueDate + paymentDueDays`

---

### GET /my/invoices/:id

```json
// Response 200
{
  "success": true,
  "data": {
    "id": 120,
    "code": "HDN-2026-12-P201",
    "period": "2026-12",
    "type": "monthly",
    "status": "partially_paid",
    "room": { "id": 3, "code": "P201" },
    "issuedAt": "2027-01-05T09:00:00+07:00",
    "dueDate": "2027-01-10",
    "items": [
      { "itemType": "rent", "description": "Tiền phòng tháng 12/2026", "quantity": 1, "unitPrice": 2000000, "amount": 2000000 },
      { "itemType": "electric", "description": "Tiền điện", "oldReading": 1250, "newReading": 1340, "quantity": 90, "unitPrice": 3500, "amount": 315000 },
      { "itemType": "water", "description": "Tiền nước (1 phòng/tháng)", "oldReading": null, "newReading": null, "quantity": 1, "unitPrice": 15000, "amount": 15000 },
      { "itemType": "service", "description": "Wifi", "quantity": 1, "unitPrice": 100000, "amount": 100000 },
      { "itemType": "service", "description": "Gửi xe", "quantity": 2, "unitPrice": 40000, "amount": 80000 },
      { "itemType": "discount", "description": "Giảm trừ theo thỏa thuận", "quantity": 1, "unitPrice": 30000, "amount": 30000 }
    ],
    "subtotal": 2510000,
    "discountAmount": 30000,
    "totalAmount": 2480000,
    "paidAmount": 1000000,
    "remainingAmount": 1480000,
    "payments": [
      { "id": 77, "amount": 1000000, "method": "cash", "paidAt": "2027-01-06T18:00:00+07:00" }
    ],
    "vietQr": {
      "bankBin": "970436",
      "accountNo": "0123456789",
      "accountName": "NGUYEN VAN X",
      "amount": 1480000,
      "content": "HDN202612P201",
      "qrImageUrl": "https://img.vietqr.io/image/970436-0123456789-compact2.png?amount=1480000&addInfo=HDN202612P201"
    }
  }
}
```

Ownership: tenant hiện tại phải thuộc `contract_tenants` của hóa đơn, nếu không → `INV_001` (404, không lộ sự tồn tại). `vietQr = null` khi hóa đơn đã `paid` hoặc chưa cấu hình ngân hàng.

---

### POST /admin/invoices/:id/payments

```json
// Request (JSON hoặc multipart với field `proof`)
{
  "amount": 1480000,
  "method": "bank_transfer",
  "paidAt": "2027-01-08T20:15:00+07:00",
  "referenceCode": "FT27008123456",
  "note": "CK Vietcombank"
}

// Response 201
{
  "success": true,
  "data": {
    "payment": { "id": 78, "amount": 1480000, "method": "bank_transfer", "paidAt": "2027-01-08T20:15:00+07:00" },
    "invoice": { "id": 120, "totalAmount": 2480000, "paidAmount": 2480000, "remainingAmount": 0, "status": "paid" }
  }
}
```

**Business Logic (1 transaction, lock invoice row):**
1. Invoice `status ∈ {unpaid, partially_paid, overdue}` (PAY_002)
2. `amount ≤ totalAmount − paidAmount` (PAY_001, BR-08)
3. Insert `payments`; `paidAmount += amount`; cập nhật status (`paid` / `partially_paid`)
4. Notification `payment_recorded` cho tenant

---

### POST /chat/messages

```json
// Request
{
  "sessionKey": "0f8b6c1e-6a4b-4a51-9f8e-2a7c3d1e5b90",
  "message": "Có phòng nào dưới 2 triệu cho 2 người, có gác xép không?"
}

// Response 200
{
  "success": true,
  "data": {
    "messageId": 512,
    "reply": "Hiện nhà trọ 826 còn 2 phòng phù hợp với bạn: P201 (2.000.000đ/tháng, 22.5m², có gác xép, tối đa 3 người) và P204 (1.800.000đ/tháng, 20m², có gác xép). Điện 3.500đ/kWh, nước 15.000đ/phòng/tháng. Bạn có thể bấm vào phòng để xem chi tiết và gửi yêu cầu thuê nhé!",
    "suggestedRooms": [
      { "id": 3, "code": "P201", "name": "Phòng 201 - Có gác xép", "slug": "phong-201-co-gac-xep", "price": 2000000, "area": 22.5, "thumbnailUrl": "/uploads/rooms/p201/thumb.webp" },
      { "id": 6, "code": "P204", "name": "Phòng 204", "slug": "phong-204", "price": 1800000, "area": 20, "thumbnailUrl": "/uploads/rooms/p204/thumb.webp" }
    ],
    "quickReplies": ["Xem phòng P201", "Tiền cọc bao nhiêu?", "Thủ tục thuê phòng"],
    "createdAt": "2026-11-25T10:30:05+07:00"
  }
}
```

**Business Logic:**
1. Validate `message` (1–1000 ký tự); tìm/tạo session theo `sessionKey` (gắn `user_id` nếu có token)
2. Rate limit: 10 tin/phút/session, 100 tin/ngày/IP (CHAT_002)
3. Lấy N tin nhắn gần nhất (mặc định 10) làm history
4. Gọi LLM với **system prompt** (phạm vi nhà trọ 826, chỉ dùng dữ liệu được cung cấp, tiếng Việt, không tiết lộ dữ liệu cá nhân) + **tools** (bảng dưới)
5. Thực thi function call ở backend (query DB realtime) → trả kết quả cho LLM → nhận câu trả lời cuối
6. Lưu `chat_messages` (user + assistant, `metadata` gồm `functionCalls`, `suggestedRoomIds`, `kbIds`, tokens, latency)
7. LLM lỗi/timeout (15s) → `CHAT_004`, FE hiển thị câu fallback + SĐT chủ trọ

**Chatbot tools (function calling):**

| Tool | Parameters | Data source | Access |
|------|------------|-------------|--------|
| `search_rooms` | `minPrice?`, `maxPrice?`, `occupants?`, `amenities?[]`, `floor?`, `minArea?` | `rooms` (`available`, visible) + `room_amenities` | Public |
| `get_room_detail` | `roomCode` | `rooms`, `amenities` | Public |
| `get_pricing` | – | `utility_prices`, `services` | Public |
| `search_knowledge` | `query` | `knowledge_base` (FULLTEXT ngram, top 3) | Public |
| `get_house_info` | – | `settings` (địa chỉ, SĐT, giờ đóng cổng) | Public |
| `get_my_latest_invoice` | – | `invoices` của tenant hiện tại | Tenant only (từ JWT, **không** nhận userId từ LLM) |
| `get_my_contract` | – | `contracts` của tenant hiện tại | Tenant only |

> Guardrail: tool không bao giờ trả thông tin cá nhân của người khác; câu hỏi ngoài phạm vi → trả lời "Mình chưa có thông tin về vấn đề này, bạn liên hệ chủ trọ qua SĐT …".

### POST /chat/messages/stream

Request giống `/chat/messages`. Response `text/event-stream`:

```
event: token
data: {"text": "Hiện nhà trọ 826 còn "}

event: token
data: {"text": "2 phòng phù hợp..."}

event: rooms
data: {"suggestedRooms": [ ... ]}

event: done
data: {"messageId": 512}
```

---

### GET /admin/dashboard/summary

```json
// Response 200
{
  "success": true,
  "data": {
    "rooms": { "total": 10, "available": 3, "reserved": 1, "occupied": 5, "maintenance": 1, "occupancyRate": 0.5 },
    "currentMonth": { "period": "2026-11", "revenue": 18500000, "invoicedAmount": 24300000 },
    "debts": { "count": 4, "totalRemaining": 5800000, "overdueCount": 2 },
    "contractsExpiringSoon": 2,
    "pendingRentalRequests": 3,
    "flaggedChatMessages": 1
  }
}
```

`occupancyRate = occupied / (total − maintenance)`.

---

## Scheduled Jobs (Backend)

| Job | Schedule | Action |
|-----|----------|--------|
| Mark overdue invoices | Hằng ngày 00:05 | `unpaid/partially_paid` & `due_date < today` → `overdue`, notification tenant |
| Contract expiring reminder | Hằng ngày 08:00 | HĐ `active` còn ≤ `contract_expiring_days` → notification admin + tenant (1 lần/mốc 30, 7 ngày) |
| Auto-end contracts | Hằng ngày 00:10 | Chỉ **notify** admin HĐ đã quá `end_date` chưa xử lý (không tự đổi trạng thái phòng) |
| Clean tokens | Hằng tuần | Xóa `refresh_tokens` / `password_reset_tokens` hết hạn hoặc đã thu hồi > 30 ngày |

---

## NestJS Implementation Notes

```typescript
// Swagger decorators
@ApiTags('admin-contracts')
@ApiBearerAuth()
@ApiOperation({ summary: 'Create contract (optionally from approved rental request)' })
@ApiResponse({ status: 201, type: ContractResponseDto })

// Controller (admin)
@Controller('admin/contracts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminContractsController {
  @Post()
  async create(
    @CurrentUser() user: JwtUser,
    @Body() dto: CreateContractDto,
  ): Promise<ContractResponseDto> {
    return this.createContractService.execute(user.id, dto);
  }
}

// Tenant self-service: guard tự resolve tenantId từ JWT, không nhận tenantId từ client
@Controller('my/invoices')
@UseGuards(JwtAuthGuard, TenantGuard)
export class MyInvoicesController {
  @Get(':id')
  findOne(@CurrentTenant() tenant: Tenant, @Param('id', ParseIntPipe) id: number) {
    return this.invoiceQueryService.findOneForTenant(tenant.id, id); // 404 nếu không sở hữu
  }
}

// Optional auth cho chatbot
@Post('messages')
@UseGuards(OptionalJwtAuthGuard)
@Throttle({ default: { limit: 10, ttl: 60000 } })
async sendMessage(@CurrentUser() user: JwtUser | null, @Body() dto: SendChatMessageDto) {}

// Rate limiting (auth endpoints)
@Throttle({ default: { limit: 5, ttl: 60000 } })
@Post('login')
async login(@Body() dto: LoginDto) {}
```

**Conventions:**
- Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`
- Global `ResponseInterceptor` bọc `{ success, data, meta?, message? }`; global `HttpExceptionFilter` map sang `{ success: false, error: { code, message, details } }`
- Custom `AppException(code, status, message)` — mã lỗi tập trung tại `common/constants/error-codes.ts`
- Nghiệp vụ nhiều bước (tạo HĐ, thanh lý, sinh hóa đơn, ghi thanh toán) đặt trong use-case service, dùng `DataSource.transaction()`
- LLM provider trừu tượng qua interface `LlmProvider` (Gemini / OpenAI), API key đọc từ `.env`, không bao giờ trả về client
- CORS chỉ cho phép domain FE; `helmet()`; cookie refresh `secure` ở production

## Bổ sung kiểm chứng tuần 3 ngày 10/12/2026

PATCH /admin/rental-requests/:id/approve đọc lại phòng active trước khi lưu: phòng đã xóa trả ROOM_001 (404), occupied/maintenance trả ROOM_003 (400). available/reserved được duyệt; không tự tạo hợp đồng. Các nhánh lỗi này không lưu trạng thái approved hoặc phát thông báo. Chưa đảm bảo tính nguyên tử duyệt và giữ chỗ dưới thao tác đồng thời, theo TD-11.

POST /admin/invoices/generate trả generated/skipped cho từng hợp đồng; trùng kỳ hoặc thiếu chỉ số nằm trong skipped. Chat SSE hiện chia câu trả lời đã tổng hợp; throttle controller 10/60 giây, chưa xác nhận quota theo session hoặc 100/ngày. Đặc tả hiện hành và các sai khác triển khai nằm trong report/weekly/TUAN_3_DAC_TA_USE_CASE.md.

## Hợp đồng API tuần 4 ngày 11/12/2026

Nguồn hiện hành: report/weekly/TUAN_4_THIET_KE_KIEN_TRUC_VA_CSDL.md, TK-01..06. Từ điển metadata đầy đủ tại share-docs/DATABASE_DICTIONARY_WEEK4.md. CSDL vẫn có 24 bảng nghiệp vụ; bốn bảng và các trạng thái/cột mới trong thiết kế đích chưa được migration.

Ngày kết thúc hợp đồng tính bao gồm, gia hạn bắt đầu ngày kế tiếp; kế hoạch gia hạn chưa kích hoạt không kết thúc hợp đồng cũ. Quyết toán theo ngày giao kỳ và chỉ số bàn giao. Nước 15.000 đồng/phòng/tháng, khi đổi khách phân bổ theo ngày có khách, tổng không vượt/lệch 15.000; chốt sau cuối kỳ, khoản chờ chốt được ghi rõ. Giá điện cuối đoạn tiêu thụ là quy ước mô phỏng, cần snapshot.

Đã triển khai tuần 4: cancel invoice dùng transaction và pessimistic_write như thu tiền, chỉ draft/unpaid với paidAmount=0; lý do sau trim không rỗng, nếu rỗng SYS_002 (400), nếu đã thu/trạng thái sai INV_005 (400). Chưa triển khai settlement-preview, settlements hoặc room-month-charges/finalize; không gọi các API thiết kế này từ UI thật.


## Bổ sung triển khai tuần 7 đợt 1

- PATCH /admin/rooms/:id/status: khi chuyển sang reserved thủ công, reason bắt buộc sau trim, tối đa 500 ký tự. Phòng do yêu cầu giữ chỗ phải xử lý qua yêu cầu đó, không chiếm/giải phóng trực tiếp.
- POST yêu cầu thuê: ngày dự kiến không trước ngày Việt Nam hiện tại, một yêu cầu mở cho mỗi khách/phòng. Gửi/duyệt cạnh tranh dùng khóa và unique DB.
- Tạo hợp đồng từ yêu cầu: phải approved, cùng phòng và hồ sơ đại diện liên kết đúng tài khoản gửi. reserved_request_id phải khớp nếu phòng đang giữ chỗ.
- Sinh hóa đơn theo kỳ: chấp nhận hợp đồng có giao ngày với kỳ, lấy giá tại ngày cuối phần sử dụng. Thiếu chỉ số đúng hợp đồng hoặc nhiều hợp đồng cùng phòng/kỳ thì trả lý do trong skipped; chưa hỗ trợ phân bổ nước/bàn giao điện.
- Ghi chỉ số bị chặn nếu kỳ/phòng đã có hóa đơn chưa hủy. Sinh hóa đơn lặp đồng thời chỉ tạo một bản chưa hủy cho hợp đồng/kỳ.
- remainingAmount của hóa đơn cancelled bằng 0; totalAmount và khoản mục giữ giá trị lịch sử. Không ghi nhận thu tiền trên hóa đơn hủy.

Các bổ sung này đã kiểm cục bộ, chưa triển khai hosting. Chi tiết và giới hạn: report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md.


## Gia hạn tuần 7 đợt 2

POST /admin/contracts/:id/renew giữ request cũ, response status=planned, startDate=endDate cũ + 1 ngày, electricStartReading=null. Không tự chuyển cũ ended. newEndDate phải sau startDate mới. Một successor cho mỗi hợp đồng; trùng trả 409.

POST /admin/contracts/:id/activate (admin): body {electricReading: số nguyên không âm}. Đến ngày bắt đầu và chưa quá ngày kết thúc mới được kích hoạt. Chỉ số phải không giảm so với các mốc trước và không vượt mốc sau đã ghi. Thiếu/sai chỉ số 400; trạng thái/ngày chưa hợp lệ hoặc kích hoạt lặp 409. Transaction lưu meter_events handover ở 00:00:00 ngày bắt đầu kế tiếp (giờ nghiệp vụ Việt Nam), chuyển cũ ended và mới active. Giá trị là chỉ số được quản trị xác nhận tại mốc đó, không tự suy ra từ ngày nhập. Không tự thu/chuyển cọc hoặc thanh toán hóa đơn khi kích hoạt.

DTO electricStartReading có thể null trên planned. Các API /my/contracts và hóa đơn lịch sử tiếp tục kiểm tư cách tham gia. Chưa có endpoint hủy/sửa planned. Chưa deploy hosting; xem báo cáo tuần 7 đợt 2.


## Điện bàn giao và nước theo phòng tuần 7 đợt 3

Các endpoint sau chỉ admin, đã kiểm cục bộ, chưa deploy:

- POST /admin/meter-events: {contractId, boundaryDate: YYYY-MM-DD, readingValue: số nguyên 0..2147483647}. boundaryDate là mốc đầu ngày Việt Nam; UI nhập ngày cuối đoạn rồi cộng một ngày. Không ở tương lai/ngoài đoạn sử dụng. Kiểm không giảm trước/sau, mốc cùng ngày phải cùng giá trị. Mốc đã có và cùng giá trị trả lại, không sửa. Mốc sau khi kỳ chốt bị chặn. Lưu event_type monthly; handover từ kích hoạt gia hạn vẫn giữ loại handover.
- POST /admin/room-month-charges/preview: {roomId, period}. Chỉ đọc. Response {id|null,roomId:number,roomCode,period,version,totalAmount,status,ready,issues,allocations}; mỗi allocation gồm contractId, occupiedDays, amount, segmentStart, segmentEnd, electricOld/electricNew nullable. Bản chốt có id; version là hash của nội dung phân bổ, không phải bí mật.
- POST /admin/room-month-charges/finalize: {roomId,period,expectedVersion}. Đối chiếu version và kiểm tháng kết thúc, không chồng ngày, đủ chỉ số và chưa có hóa đơn cần đối chiếu. Sai version/thiếu điều kiện 409; cùng version đã chốt trả cùng kết quả. Ghi quỹ 15.000 và phân bổ trong transaction khóa phòng, không thu tiền.
- POST /admin/invoices/generate: nhiều hợp đồng cùng phòng/kỳ cần allocation đã chốt; dùng mốc điện và nước snapshot, meterReadingId có thể null. Cùng khoản đã liên kết hóa đơn chưa hủy thì skipped. Hủy hóa đơn giải phóng liên kết allocation, giữ items; sinh lại nhận liên kết mới.

Luồng hóa đơn một hợp đồng cũ vẫn tồn tại. Không tự sửa/hủy hóa đơn đã có để áp dụng phân bổ mới. Chưa có endpoint điều chỉnh quỹ đã chốt; quyết toán cọc/closing/financial_events còn chưa triển khai.


## Cọc và quyết toán tuần 7 đợt 4 — 12/12/2026

Tất cả endpoint dưới đây chỉ ADMIN; POST thành công 201, sai DTO 400, không quyền 403, không tìm thấy hợp đồng 404, xung đột nghiệp vụ 409. Đã kiểm cục bộ, chưa hosting. Các thao tác ghi cọc/trả phòng/bù nợ/quyết toán đều cần idempotencyKey UUID và note 3–500 ký tự. Cùng khóa/cùng nội dung trả lại kết quả cũ; khác nội dung 409.

| Endpoint sau /api/v1 | Body bổ sung | Kết quả/chặn chính |
|---|---|---|
| POST /admin/contracts/:id/deposits | amount nguyên dương, method cash/bank_transfer, reference 1–100 ký tự | Nhận thực, không vượt cọc thỏa thuận |
| POST /admin/contracts/:id/checkout | checkoutDate YYYY-MM-DD, electricReading nguyên không âm | active → closing, phòng available; chặn planned, ngày/chỉ số sai và dữ liệu tài chính đã chốt bị ảnh hưởng |
| POST /admin/contracts/:id/settlement-preview | {} | Chỉ đọc: agreedDeposit, depositReceived/Applied/Refunded/Balance, totalDebt, ready, issues, missingPeriods, invoices, events, version |
| POST /admin/contracts/:id/settlement-invoices | {} | Sinh hóa đơn tháng còn thiếu, trả results + preview; không sinh thêm hóa đơn quyết toán trùng khoản; closing phải có nước chốt |
| POST /admin/contracts/:id/deposit-applications | invoiceId, amount nguyên dương, reference | Bù nợ bằng cọc thật, tạo Payment deposit + sự kiện; không vượt cọc còn giữ/nợ |
| POST /admin/contracts/:id/settlements | expectedVersion SHA256, refundReference khi còn cọc hoàn | Hết nợ, đủ hóa đơn đã phát hành, đủ điều kiện kỳ, version đúng; ghi hoàn, terminated; không sửa phòng khách mới |

POST /admin/contracts/:id/terminate đã ngừng, trả 409 hướng dẫn luồng mới. POST payments thường với method=deposit trả 400. DELETE payment từ cọc hoặc thuộc hợp đồng đã terminated trả 409; chờ nghiệp vụ reversal có nhật ký. Nhận/hoàn chỉ ghi chứng từ đã thực hiện, không có chuyển khoản tự động. Khi tháng chưa kết thúc, preview.ready=false; không hoàn sớm toàn bộ cọc. Hợp đồng cũ mặc định cọc thực nhận 0 cho tới khi có chứng từ được nhập, không suy từ giá thỏa thuận. Hóa đơn lịch sử cần đối chiếu được giữ nguyên.


## Hoàn tác khoản thu — tuần 7 đợt 5

POST /api/v1/admin/payments/:id/reverse: ADMIN, body {idempotencyKey: UUID, note: chuỗi trim 3–500}. Thành công 201 {id (sự kiện),paymentId,invoiceId,paidAmount,remainingAmount,status}. Trả 400 khi sai DTO, 403 không quyền, 404 thiếu khoản thu; 409 nếu đã hoàn tác, từ cọc, hợp đồng terminated hoặc dữ liệu không khớp. Cùng key/nội dung trả kết quả cũ, khác nội dung 409. DELETE /admin/payments/:id ngừng xóa, luôn 409 sau kiểm quyền.

Chi tiết hóa đơn bổ sung payments[].reversedAt, reversalReason, canReverse. Danh sách vẫn giữ khoản bị hoàn tác; paidAmount/remainingAmount chỉ phản ánh thu hợp lệ. Sổ hợp đồng có event kind payment_reversed, không đổi số dư cọc. Dashboard/revenue loại reversedAt khác null theo tháng paidAt ban đầu. Hoàn tác sửa sổ, không thực hiện ngân hàng. Chưa triển khai hosting.


## Liên kết hóa đơn thay thế — tuần 7 đợt 6

POST /admin/invoices/generate giữ DTO; khi lập lại monthly đã hủy, tự lưu replacesInvoiceId tới bản hủy mới nhất cùng hợp đồng/kỳ. Không chấp nhận ID thay thế do client chỉ định. GET /admin/invoices/:id thêm replacesInvoiceId:number|null, replacesInvoice:{id,code}|null và replacementInvoice:{id,code}|null. Quan hệ trực tiếp để đi qua chuỗi; bản cũ vẫn giữ tổng gốc/lý do và remainingAmount=0. Quyền /my/invoices không đổi, vẫn 404 cho nháp/hủy và ngoài hợp đồng. Dữ liệu lịch sử chưa liên kết để null; không coi null là khẳng định chưa từng lập lại.


## Hoàn tác cọc — tuần 7 đợt 7

POST /admin/contracts/:id/deposit-events/:eventId/reverse (ADMIN) nhận {idempotencyKey UUID,note 3–500}. Chỉ đảo toàn bộ deposit_received/deposit_applied trước quyết toán; cọc còn giữ phải đủ để đảo nhận. Thành công 201 {id,contractId,reversesEventId,invoiceId|null,depositBalance}. Lỗi DTO 400, không quyền 403, sai giao dịch/hợp đồng 404; không đủ điều kiện/đã đảo/nội dung khác cùng key 409. Cùng key/nội dung trả kết quả cũ. Không nhận amount tùy ý, không đảo checkout/hoàn cọc đã chốt.

Settlement preview events thêm canReverse, reversesEventId, reversedByEventId. depositReceived/depositApplied là số hợp lệ sau đảo; nhật ký giữ nguyên giao dịch gốc. Đảo bù làm Payment deposit reversedAt, khôi phục nợ và cọc cùng transaction; endpoint reverse-payment thông thường vẫn chặn deposit. Không sửa tiền thực tế ngoài hệ thống.

Quên mật khẩu nay dùng SMTP thực khi đủ cấu hình; phản hồi chung không xác nhận giao thư. Thiếu cấu hình/lỗi gửi không lộ email/token trong log; chưa kiểm hộp thư thật.

### Metadata chatbot — cập nhật 15/12/2026

Bản ghi assistant mới thêm responseSource: llm/database-local/database-fallback/privacy-guard/insufficient-information; providerAttempted và providerFailed là boolean. Giữ functionCalls/suggestedRoomIds/kbIds. Trường này hỗ trợ đối chiếu nguồn câu trả lời, không chứng nhận độ đúng; bản ghi cũ có thể thiếu, không suy fallback từ token null. Không đưa exception hoặc khóa provider vào metadata. API public không đổi.

### Chuyển cọc sang gia hạn — 15/12/2026

POST /admin/contracts/:id/deposit-transfers (admin): {targetContractId, amount, expectedVersion, note, idempotencyKey}. amount nguyên dương, note 3–500 ký tự, idempotencyKey UUID, expectedVersion SHA256 từ preview nguồn. Chỉ ended → active là successor trực tiếp cùng phòng/người đại diện/ngày kế tiếp. Preview nguồn phải ready (đủ kỳ, không nợ/nháp); không vượt dư nguồn hoặc cọc thỏa thuận còn nhận ở đích. 201 trả id nguồn, targetEventId và số dư nguồn mới; replay cùng mã/nội dung trả cùng kết quả; 409 khi sai trạng thái, stale version, vượt số dư hoặc mã trùng khác nội dung. Khách thường 403. Không tạo payment hoặc đổi trạng thái hợp đồng/phòng.

Preview thêm depositTransferredIn, depositTransferredOut, renewalTarget ({id,code}|null). depositReceived gồm nhận tiền và chuyển vào trừ đảo nhận và đảo chuyển vào; depositBalance trừ chuyển đi và cộng đảo chuyển đi. Hai sự kiện deposit_transfer_in/out ghi nguyên tử; target lưu sourceContractId trong response_json, source lưu targetContractId/targetEventId. POST /admin/contracts/:id/deposit-events/:eventId/reverse hỗ trợ deposit_transfer_out tại hợp đồng nguồn, body {idempotencyKey, note}. Ghi nguyên tử deposit_transfer_out_reversed và deposit_transfer_in_reversed, mỗi bút toán liên kết reversesEventId. Nguồn phải ended, đích active/closing/ended, cùng liên kết gia hạn và đủ số dư; không đảo riêng transfer_in. Thiếu quyền 403; đã đảo, đã quyết toán, thiếu số dư hoặc mã lặp khác payload 409; retry cùng mã/payload trả kết quả cũ.

### Điều chỉnh điện bàn giao trong kỳ đã chốt

POST /admin/room-month-charges/correct-handover (admin), body {roomId, period, expectedVersion, outgoingContractId, readingValue, note, idempotencyKey}. note 3–500 ký tự sau trim, readingValue nguyên 0..2147483647, idempotencyKey UUID. Chỉ giữa hai hợp đồng nối tiếp trong cùng kỳ finalized, không có hợp đồng terminated hoặc hóa đơn chưa cancelled. Giữ nguyên mốc đầu/cuối, ngày ở, nước; đọc lại version trước sửa. 403 thiếu quyền, 400 sai DTO, 409 không đủ điều kiện/mã lặp khác nội dung. Retry cùng mã/nội dung trả kết quả đã lưu. Kết quả gồm id, chargeId, roomId, period, version, boundaryDate, readingBefore/After, before/after. Preview thêm corrections: id,note,createdAt,boundaryDate,readingBefore/After.

Sổ financial_events bổ sung room_month_corrected, số tiền 0 và số dư cọc không đổi; không đảo qua API đảo cọc. Nhật ký ghi before/after; điều chỉnh tiếp phải dùng mã mới/version mới. Không thay snapshot hóa đơn cũ, phải lập hóa đơn thay thế. Không sửa mốc nguồn hoặc khoản đã thu/đã quyết toán qua API này.

### Thu thường chống gửi lặp — 23/12/2026

POST /admin/invoices/:id/payments bổ sung idempotencyKey UUID tùy chọn để tương thích client cũ. Web mới luôn gửi mã và giữ trong sessionStorage theo tài khoản/hóa đơn trước khi POST. Cùng hóa đơn, mã và nội dung trả phiếu cũ với replayed=true; cùng mã khác số tiền/phương thức/ngày/tham chiếu/ghi chú/người ghi/ảnh trả 409 PAY_004. Khóa invoice trong transaction READ COMMITTED; unique(invoice_id,idempotency_key). Không upload lại ảnh hoặc phát payment.recorded lần nữa khi replay. Kết quả trả trạng thái hóa đơn hiện tại và payment.reversedAt; replay sau hoàn tác/hủy không ghi thu mới. Hai mã khác nhau là hai lần thu, vẫn phải trong giới hạn nợ. Client cũ thiếu mã chưa được bảo vệ khỏi retry từng phần.

Web giữ nguyên nội dung và cho xác nhận lại sau lỗi mạng/tải lại trong cùng tab. Không tự retry POST. Lỗi xác thực không xóa mã vì yêu cầu trước có thể đã ghi thành công. Đóng tab/mở tab khác không có bảo đảm giữ intent; không suy ra chống mọi khoản thu trùng ngoài cùng mã.

## Phân loại công nợ dashboard — 24/12/2026

GET /admin/reports/debts giữ đầy đủ hóa đơn có trạng thái unpaid/partially_paid/overdue; thêm needsReview và reviewReasons. Các lý do: không có dòng chi tiết, tổng dòng không khớp subtotal hoặc tổng sau giảm giá, paidAmount không khớp tổng phiếu chưa hoàn tác, trạng thái chưa thu nhưng số dư không dương. Đây là kiểm dữ liệu nội bộ, không xác nhận giao dịch ngân hàng hoặc phân loại thật/mô phỏng.

GET /admin/dashboard/summary giữ debts.count/totalRemaining/overdueCount theo ghi sổ để tương thích; thêm readyCount/readyAmount và reviewCount/reviewAmount. Hai nhóm phân hoạch toàn bộ danh sách, không xóa hoặc thay trạng thái hóa đơn. Web dùng nhóm đủ dữ liệu ở KPI và luôn chỉ rõ hồ sơ chờ kiểm tra; số dư ghi sổ vẫn xem được. Lỗi tải danh sách không hiển thị như không còn nợ.
