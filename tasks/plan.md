# Implementation Plan: Hệ thống quản lý & tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826

**Source specs:**
- `../MO_TA_BAI_TOAN.md` (5 Use Cases, FR/NFR, BR-01..BR-13, kế hoạch 10 tuần, tiêu chí nghiệm thu PI 4.2)
- `CLAUDE.md`, `backend/CLAUDE.md`, `frontend/CLAUDE.md`
- `share-docs/DATABASE.md` (25 bảng MySQL 8.x, ERD, enums, seed data)
- `share-docs/API_SPEC.md` (~110 endpoints `/api/v1`, error codes, SSE, chatbot tools)
- `backend/docs/BE-ARCHITECTURE.md` & `backend/docs/BE-PROJECT-RULES.md`
- `frontend/docs/FE-ARCHITECTURE.md` & `frontend/docs/FE-PROJECT-RULES.md`

---

## Overview

Xây dựng hoàn chỉnh hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho **Nhà trọ 826 (TP. Thái Nguyên)** gồm Backend (NestJS v11 + TypeORM + MySQL 8.x), Frontend (React 19 + Vite + TypeScript + Tailwind CSS), và AI Chatbot (Function Calling realtime + RAG `knowledge_base` + SSE streaming). Kế hoạch được chia theo **lát cắt dọc (vertical slices)** bám sát đồ thị phụ thuộc, bảo đảm sau mỗi phase hệ thống đều build sạch, pass test và chạy được end-to-end.

---

## Architecture Decisions

1. **Modular Monolith (BE) + Feature-based Modules (FE):**
   - Backend gồm 9 feature modules (`auth`, `room`, `rental-request`, `tenant`, `contract`, `billing`, `chatbot`, `dashboard`, `system`), tách rõ Controller → Service → Repository.
   - Frontend gồm 10 feature modules export duy nhất qua barrel `index.ts`; server state dùng TanStack Query, Zustand chỉ giữ `auth` (in-memory) và `chatbot` widget state, filters/pagination đồng bộ URL `useSearchParams`.
2. **An toàn dữ liệu & tranh chấp (Non-Negotiable):**
   - Snapshot tài chính cho `contracts.monthly_rent` và `invoice_items.*`.
   - Bắt buộc `dataSource.transaction()` + `pessimistic_write` khi lập hợp đồng (lock `rooms`), thanh lý hợp đồng, và ghi/xóa thanh toán (lock `invoices`).
   - Không tạo circular dependency (`contract` không import `BillingModule`; dùng `EventEmitter2` cho thông báo).
3. **Bảo mật & Private Files:**
   - Access token chỉ giữ trên memory; refresh token dùng `httpOnly` cookie (lưu dạng sha256 hash trong DB, hỗ trợ rotation/revoke).
   - Ảnh CCCD và minh chứng thanh toán lưu tại `UPLOAD_PRIVATE_DIR`, chỉ stream qua API có xác thực và hiển thị bằng `<PrivateImage />` (blob + `revokeObjectURL`).
   - Endpoint `/my/*` kiểm tra ownership và trả `404` khi không thuộc sở hữu để tránh lộ ID.
4. **AI Chatbot Grounding & Guardrails:**
   - API key LLM chỉ đặt ở backend `.env`; hỗ trợ hoán đổi `Gemini` / `OpenAI` qua `LlmProvider`.
   - Mọi dữ liệu phòng/giá/dịch vụ lấy realtime qua Function Calling; FAQ/nội quy truy xuất qua MySQL `ngram` FULLTEXT.
   - Tool `my_*` chỉ nhận `userId` từ JWT đã xác thực, tuyệt đối không nhận từ LLM.

---

## Dependency Graph

```mermaid
flowchart TD
    P0["Phase 0: Foundation (BE/FE Setup + DB Migrations)"]
    P1["Phase 1: Auth, Users & System Settings"]
    P2["Phase 2: UC1 - Quản lý phòng cho thuê"]
    P3["Phase 3: UC2 - Quản lý yêu cầu thuê phòng"]
    P4["Phase 4: UC3 - Khách thuê & Hợp đồng"]
    P5["Phase 5: UC4 - Điện nước, Hóa đơn, Thanh toán & Dashboard"]
    P6["Phase 6: UC5 - AI Chatbot tư vấn thuê phòng"]
    P7["Phase 7: Seed PI 4.2, Kiểm thử nghiệm thu & Triển khai PI 4.1"]

    P0 --> P1
    P1 --> P2
    P2 --> P3
    P3 --> P4
    P4 --> P5
    P2 --> P6
    P5 --> P6
    P5 --> P7
    P6 --> P7
```

---

## Task List Summary (Chi tiết từng task xem tại `tasks/todo.md`)

### Phase 0: Project Foundation & Infrastructure
- [ ] Task 01: Cài đặt dependencies & thiết lập cấu trúc Backend Core (`config/`, `core/`, `shared/`)
- [ ] Task 02: Cài đặt dependencies & thiết lập cấu trúc Frontend Core (Tailwind, Router v7, Axios, SSE, Shared UI)
- [ ] Task 03: Thiết kế Entities nền tảng, TypeORM DataSource & Initial Database Migrations (25 bảng)

### Checkpoint 0: Foundation
- [ ] BE & FE build sạch (`npm run build`, `npm run lint`), MySQL migrate up/down thành công, Swagger `/api/docs` hoạt động

### Phase 1: Auth, Users & System Foundation
- [ ] Task 04: Auth Backend — Register, Login, Refresh Rotation (`httpOnly` cookie), Logout, Guards & RBAC
- [ ] Task 05: Auth Frontend — AuthStore (memory), `useAuthInit`, Layouts, Route Guards & Login/Register Pages
- [ ] Task 06: Profile, Đổi/Quên mật khẩu & Admin Quản lý người dùng (BE + FE)
- [ ] Task 07: System Module — House Info, Settings, Notifications (`EventEmitter2`) & `<NotificationBell />` (BE + FE)

### Checkpoint 1: Auth & System
- [ ] Luồng Đăng ký → Đăng nhập → F5 giữ phiên → Đổi mật khẩu → Admin khóa/mở khóa user chạy E2E; unit test Auth pass

### Phase 2: UC1 — Quản lý phòng cho thuê
- [ ] Task 08: Room Backend — Entities, Public Catalog/Filter/Detail & Admin CRUD + Amenities + Multi-Image Upload (`sharp`)
- [ ] Task 09: Room Public Frontend — `HomePage`, `RoomListPage` (URL filters), `RoomDetailPage` & `RoomCard`
- [ ] Task 10: Room Admin Frontend — `AdminRoomsPage`, `RoomFormModal`, `RoomImageManager` & `AmenityManager`

### Checkpoint 2: UC1 Complete
- [ ] Admin tạo phòng + upload nhiều ảnh + chọn thumbnail; khách lọc/tìm kiếm và xem chi tiết mượt trên mobile (`375px`) & desktop (`1280px`)

### Phase 3: UC2 — Quản lý yêu cầu thuê phòng
- [ ] Task 11: Rental Request Backend — Gửi yêu cầu (chặn trùng BR-04), Hủy, Hẹn xem, Duyệt, Từ chối & Thông báo
- [ ] Task 12: Rental Request Frontend — Modal đăng ký thuê, `MyRequestsPage` & `AdminRequestsPage`

### Checkpoint 3: UC2 Complete
- [ ] Luồng Khách gửi yêu cầu → Admin hẹn xem/duyệt/từ chối → Thông báo cập nhật đúng; kiểm tra BR-04 chặn gửi trùng

### Phase 4: UC3 — Quản lý khách thuê & hợp đồng
- [ ] Task 13: Tenant Module — Hồ sơ khách thuê, Upload/Stream ảnh CCCD private (`<PrivateImage />`) & Link User (BE + FE)
- [ ] Task 14: Contract Backend — Lập HĐ (`pessimistic_write` lock `rooms`, convert từ request), Gia hạn, Thanh lý & Xuất PDF
- [ ] Task 15: Contract Frontend — `AdminContractsPage` (Form lập/gia hạn/thanh lý, tải PDF) & `MyContractsPage` (`/my/*`)

### Checkpoint 4: UC3 Complete
- [ ] Chuyển yêu cầu duyệt → lập hợp đồng tự động khóa phòng `occupied`, từ chối các yêu cầu mở khác, xuất PDF đúng mẫu nhà trọ 826; ảnh CCCD không truy cập công khai được

### Phase 5: UC4 — Quản lý hóa đơn, thanh toán & Dashboard
- [ ] Task 16: Pricing & Bulk Meter Readings — Cấu hình đơn giá điện/nước/dịch vụ & Nhập chỉ số hàng loạt theo kỳ (BE + FE)
- [ ] Task 17: Invoice Module — Tự sinh hóa đơn tháng/quyết toán (snapshot BR-10), Sửa nháp, Phát hành, Hủy & PDF (BE + FE)
- [ ] Task 18: Payment, VietQR & Tenant Billing — Ghi/xóa thanh toán (`pessimistic_write` lock `invoices`), minh chứng private, VietQR & `/my/invoices` (BE + FE)
- [ ] Task 19: Dashboard & Cron Jobs — KPI, biểu đồ doanh thu/công nợ, cảnh báo HĐ sắp hết hạn & Scheduler jobs (BE + FE)

### Checkpoint 5: UC4 Complete
- [ ] Nhập chỉ số điện → sinh hóa đơn đúng công thức (mục 7.5) → phát hành → thanh toán nhiều lần + VietQR → Dashboard cập nhật chính xác; thay đổi đơn giá không ảnh hưởng hóa đơn cũ

### Phase 6: UC5 — AI Chatbot tư vấn thuê phòng
- [ ] Task 20: Chatbot Core Backend — `LlmProvider` (Gemini/OpenAI), `PromptBuilder` (Guardrails), Function Calling Tools & Knowledge Base RAG (`ngram`)
- [ ] Task 21: Chatbot Streaming & Widget Frontend — SSE Endpoint + `<ChatbotWidget />`, `<ChatSuggestedRooms />` & Quick Replies
- [ ] Task 22: Chatbot Admin — Quản lý Kho kiến thức (`AdminKnowledgeBasePage`) & Nhật ký/Gắn cờ hội thoại (`AdminChatLogsPage`)

### Checkpoint 6: UC5 Complete
- [ ] Chatbot chạy mượt trên mọi trang (guest & logged-in), stream SSE ổn định, trả lời đúng ≥ 8/10 câu hỏi kiểm thử, không bịa giá/phòng, chặn câu bẫy PII (BR-11..BR-13)

### Phase 7: Nghiệm thu (PI 4.2) & Triển khai thực tế (PI 4.1)
- [ ] Task 23: Seed Data chuẩn PI 4.2 (10 phòng, 20 khách, 20 HĐ, 20 hóa đơn, FAQ) & Kiểm thử nghiệm thu toàn hệ thống
- [ ] Task 24: Security Audit, Responsive/Performance Review & Triển khai Production (Docker/Nginx/HTTPS/Backup)

### Checkpoint 7: Production Ready
- [ ] Đạt toàn bộ tiêu chí nghiệm thu mục 11 `MO_TA_BAI_TOAN.md`, website truy cập được qua Internet (HTTPS), tất cả test/build/lint xanh

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Tranh chấp dữ liệu khi lập HĐ hoặc ghi nhận thanh toán đồng thời | High | Bắt buộc `dataSource.transaction()` + `pessimistic_write` trên `rooms` và `invoices`; viết integration test kiểm chứng |
| Chatbot bịa thông tin phòng/giá hoặc lộ PII của khách khác | High | Chỉ lấy dữ liệu qua Function Calling realtime; tool `my_*` lấy `userId` từ JWT; kiểm thử bằng bộ 10 câu hỏi (gồm câu bẫy) |
| Rò rỉ ảnh CCCD / minh chứng thanh toán qua static URL | High | Lưu tại `UPLOAD_PRIVATE_DIR` ngoài static serve; stream qua API check quyền + `<PrivateImage />` blob trên FE |
| Sai lệch công thức tính hóa đơn hoặc sửa đơn giá làm hỏng hóa đơn cũ | High | Lưu snapshot đơn giá vào `invoice_items` (BR-10); viết unit test kỹ cho mọi trường hợp (tháng lẻ ngày BR-09, trả nhiều lần BR-08) |
| LLM API timeout hoặc vượt rate limit (free tier) | Medium | Cấu hình timeout, `@nestjs/throttler`, fallback REST khi SSE lỗi và hiển thị thông báo thân thiện kèm SĐT/Zalo chủ trọ |

---

## Parallelization Opportunities

- **Chạy song song an toàn:** Trong cùng một phase (sau khi chốt API contract theo `share-docs/API_SPEC.md`), có thể tách 2 luồng BE và FE song song (ví dụ Task 09 & Task 10; Task 17 & Task 18 FE; hoặc Phase 6 Chatbot có thể bắt đầu ngay sau Phase 2 cho các tool public trước khi gắn tool `my_invoices` từ Phase 5).
- **Bắt buộc tuần tự:** Phase 0 (DB Migrations) → Phase 1 (Auth) → Phase 2 (Room) → Phase 3 (Rental Request) → Phase 4 (Contract) → Phase 5 (Billing).

---

## Open Questions (Xác nhận trước khi code phần nghiệp vụ liên quan)

1. **LLM Provider mặc định:** Dùng **Gemini API** (free tier) hay **OpenAI** làm mặc định cho môi trường dev/demo?
2. **Tính tiền nước & tháng lẻ ngày (BR-09):** Xác nhận cách tính mặc định (nước cố định 15.000 đồng/phòng/tháng; tiền thuê tháng đầu/cuối tính theo ngày thực tế) theo quy định thực tế của Nhà trọ 826.
3. **Email SMTP:** Giai đoạn dev có dùng mock/console log cho tính năng Quên mật khẩu trước khi gắn SMTP thật khi deploy không?
4. **Hạ tầng triển khai (Task 24):** Dự kiến deploy lên VPS (Docker + Nginx + Let's Encrypt) hay PaaS (Render/Railway + Vercel + Managed MySQL)?
