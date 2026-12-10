# Backend: Hệ thống quản lý & tư vấn thuê phòng trọ — Nhà trọ 826

> **Điểm khởi đầu cho mọi phiên làm việc Backend.** Đọc file này trước khi tạo module, entity, migration, service, controller hay test.

---

## 1. Tech Stack & Runtime

- **Language:** TypeScript 5.x
- **Framework:** NestJS v11 (`@nestjs/platform-express`)
- **ORM / DB:** TypeORM + MySQL 8.x (`utf8mb4`, InnoDB, timezone `+07:00`)
- **Auth & Security:** JWT Access (15m) + Refresh (7d `httpOnly` cookie, sha256 hash), `helmet`, CORS, `@nestjs/throttler`
- **Infra:** `EventEmitter2`, `@nestjs/schedule` (cron jobs), `sharp` (resize ảnh), PDF generator, LLM API (`Gemini` / `OpenAI`)
- **API Prefix:** `/api/v1` | **Swagger:** `/api/docs` (dev/staging only)

---

## 2. Reading Guide (Đọc gì trước khi code)

| Loại công việc | Tài liệu cần đọc |
|----------------|------------------|
| Mọi tác vụ Backend (bắt buộc) | `docs/BE-ARCHITECTURE.md` + `docs/BE-PROJECT-RULES.md` |
| Tạo / sửa Entity, Migration, Seed, Query | `../share-docs/DATABASE.md` |
| Tạo / sửa Controller, DTO, Error Code, Guard | `../share-docs/API_SPEC.md` |
| Kiểm tra Business Rules (BR-01..BR-13) | `../share-docs/MO_TA_BAI_TOAN.md` |
| Sửa một feature đã có | `src/features/<feature>/CONTEXT.md` (nếu đã tạo) |

---

## 3. Agent Skills cho Backend (`../.local/agent-skills-main/`)

| Tình huống | Skill cần đọc trước khi làm |
|------------|-----------------------------|
| Chia task triển khai module / Use Case | `skills/planning-and-task-breakdown/SKILL.md` |
| Thiết kế DTO, endpoint, contract API | `skills/api-and-interface-design/SKILL.md` |
| Code feature mới (Entity → Repo → Service → Controller) | `skills/incremental-implementation/SKILL.md` + `skills/test-driven-development/SKILL.md` |
| Sửa lỗi / test fail / bug transaction | `skills/debugging-and-error-recovery/SKILL.md` |
| Làm Auth, phân quyền, Private file (CCCD), AI Guardrails | `skills/security-and-hardening/SKILL.md` + `references/security-checklist.md` |
| Review & dọn code trước khi commit | `skills/code-review-and-quality/SKILL.md` + `skills/code-simplification/SKILL.md` |
| Commit / tạo nhánh | `skills/git-workflow-and-versioning/SKILL.md` |
| Triển khai production & cấu hình log/cron | `skills/observability-and-instrumentation/SKILL.md` + `skills/shipping-and-launch/SKILL.md` |

---

## 4. Quick Reference

### 9 Feature Modules (`src/features/`)
| Feature | Tables sở hữu | Error Prefix |
|---------|---------------|--------------|
| `auth` | `roles`, `users`, `refresh_tokens`, `password_reset_tokens` | `AUTH_`, `USER_` |
| `room` | `rooms`, `room_images`, `amenities`, `room_amenities` | `ROOM_` |
| `rental-request` | `rental_requests` | `REQ_` |
| `tenant` | `tenants` | `TEN_` |
| `contract` | `contracts`, `contract_tenants`, `contract_services` | `CON_` |
| `billing` | `utility_prices`, `services`, `meter_readings`, `invoices`, `invoice_items`, `payments` | `MTR_`, `INV_`, `SRV_`, `PAY_` |
| `chatbot` | `knowledge_base`, `chat_sessions`, `chat_messages` | `CHAT_`, `KB_` |
| `dashboard` | *(read-only aggregation)* | — |
| `system` | `notifications`, `settings` | `FILE_`, `SYS_` |

### Quy tắc bắt buộc (tóm tắt từ `BE-PROJECT-RULES.md`)
- **Exception:** Luôn dùng `AppException(ERROR_CODES.XXX_NNN, status, message)`. Ownership check cho `/my/*` trả `404` để không lộ ID.
- **Layering:** Controller không chứa business logic; Service không viết `createQueryBuilder`/SQL trực tiếp (đặt ở Repository).
- **Transactions:** Bắt buộc `dataSource.transaction()` + `pessimistic_write` khi tạo HĐ (lock `rooms`), thanh lý HĐ, ghi/xóa thanh toán (lock `invoices`).
- **No Circular Deps:** `contract` không import `BillingModule`; dùng `EventEmitter2` cho notifications.
- **Money & DB:** Tiền VNĐ dùng `DECIMAL(12,0)` + `decimalTransformer`; không dùng `synchronize: true` ở production; mọi migration phải có `up()` và `down()`.
- **Private files & AI:** Ảnh CCCD / minh chứng lưu `UPLOAD_PRIVATE_DIR`; tool AI `my_*` lấy `userId` từ JWT, không nhận từ LLM.

### Lệnh kiểm chứng trước khi báo xong
```bash
npm run build      # Kiểm tra TypeScript compile
npm run lint       # Kiểm tra ESLint
npm test           # Chạy Jest unit tests
```
