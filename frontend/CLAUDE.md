# Frontend: Hệ thống quản lý & tư vấn thuê phòng trọ — Nhà trọ 826

> **Điểm khởi đầu cho mọi phiên làm việc Frontend.** Đọc file này trước khi tạo page, component, hook, form hay tích hợp API.

---

## 1. Tech Stack

- **Core:** React 19 + Vite, TypeScript (strict)
- **Routing:** React Router v7 (`import ... from 'react-router'`, KHÔNG dùng `react-router-dom`)
- **Data & State:** TanStack Query (server state), Zustand (CHỈ `auth` memory & `chatbot` widget), URL `useSearchParams` (filters/pagination)
- **Forms & Styling:** React Hook Form + Zod, Tailwind CSS (mobile-first ≥ 360px → desktop)
- **HTTP & Stream:** Axios (`shared/lib/axios.ts`, auto-refresh queue + blob) + Fetch SSE (`shared/lib/sse.ts` cho Chatbot)

---

## 2. Reading Guide (Đọc gì trước khi code)

| Loại công việc | Tài liệu cần đọc |
|----------------|------------------|
| Mọi tác vụ Frontend (bắt buộc) | `docs/FE-ARCHITECTURE.md` + `docs/FE-PROJECT-RULES.md` |
| Tích hợp API, kiểu DTO, mã lỗi, SSE, VietQR | `../share-docs/API_SPEC.md` |
| Kiểm tra màn hình, luồng người dùng, tiêu chí UI | `../share-docs/MO_TA_BAI_TOAN.md` (mục 3, 5, 10) |
| Sửa một feature đã có | `src/features/<feature>/CONTEXT.md` (nếu đã tạo) |

---

## 3. Agent Skills cho Frontend (`../.local/agent-skills-main/`)

| Tình huống | Skill cần đọc trước khi làm |
|------------|-----------------------------|
| Chia task theo màn hình / Use Case | `skills/planning-and-task-breakdown/SKILL.md` |
| Thiết kế & xây dựng UI, layout responsive, accessibility | `skills/frontend-ui-engineering/SKILL.md` + `references/accessibility-checklist.md` |
| Code tính năng mới (service → hook → component → page) | `skills/incremental-implementation/SKILL.md` + `skills/test-driven-development/SKILL.md` |
| Kiểm thử giao diện thực tế, soi console/network | `skills/browser-testing-with-devtools/SKILL.md` |
| Gỡ lỗi UI / state / SSE / refresh token | `skills/debugging-and-error-recovery/SKILL.md` |
| Tối ưu tốc độ tải trang, Core Web Vitals, bundle | `skills/performance-optimization/SKILL.md` + `references/performance-checklist.md` |
| Review & đơn giản hóa component | `skills/code-review-and-quality/SKILL.md` + `skills/code-simplification/SKILL.md` |
| Commit / tạo nhánh | `skills/git-workflow-and-versioning/SKILL.md` |

---

## 4. Quick Reference

### 10 Feature Modules (`src/features/`)
`auth` · `room` (UC1) · `rental-request` (UC2) · `tenant` (UC3) · `contract` (UC3) · `billing` (UC4) · `chatbot` (UC5) · `dashboard` · `notification` · `setting`

### Layouts & Guards
- `MainLayout` (gồm sẵn `<ChatbotWidget />` nổi) · `AuthLayout` · `AdminLayout` (sidebar responsive)
- `ProtectedRoute` (đã đăng nhập) · `TenantRoute` (`user.isTenant === true` cho `/my/*`) · `AdminRoute` (`role === 'admin'`)

### Quy tắc bắt buộc (tóm tắt từ `FE-PROJECT-RULES.md`)
- **Public exports:** Chỉ import từ feature khác qua barrel `index.ts`; tuyệt đối không import file nội bộ.
- **API & State:** Không gọi `axios` trong component / `useEffect`; không lưu server data vào Zustand; luôn dùng `queryKeys` factory.
- **Auth & Security:** `accessToken` chỉ giữ trong memory (không `localStorage`); không đặt API key LLM ở `VITE_*`.
- **Private Files & PDF:** Ảnh CCCD & minh chứng thanh toán phải dùng `<PrivateImage />` (blob + `revokeObjectURL`); PDF dùng `useBlobDownload`.
- **Chatbot SSE:** Dùng `streamSse` với `AbortController`, xử lý đủ 3 event (`token`, `rooms`, `done`) và fallback thân thiện khi lỗi `CHAT_002`/`CHAT_004`.
- **UI Consistency:** Route dùng `ROUTES.*`, tiền dùng `formatVnd()`, ngày `formatDate()`, trạng thái lấy từ `STATUS_BADGES`, component ≤ 200 dòng.

### Lệnh kiểm chứng trước khi báo xong
```bash
npm run build      # TypeScript check (tsc -b) + Vite build
npm run lint       # ESLint
```
Kiểm tra responsive trên cả mobile (`375px`) và desktop (`1280px`).
