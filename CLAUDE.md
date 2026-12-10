> Khi làm từng tuần H01: đọc tasks/theo-doi-cap-nhat-theo-tuan.md và report/weekly/PHONG_VAN_MO_PHONG_VA_GIA_DINH.md trước. Xử lý các TD đến hạn từ tuần trước, ghi bằng chứng hoặc mốc kiểm tra lại vào báo cáo tuần và HANDOFF. Không coi giả định mô phỏng là xác nhận thực địa, không coi yêu cầu đã viết là chức năng đã nghiệm thu.

# Project: Hệ thống quản lý & tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826

> **Mục đích file này:** Điểm khởi đầu cho mọi phiên làm việc mới. Đọc file này trước tiên để nắm ngữ cảnh dự án, biết cần đọc tài liệu nào và kích hoạt đúng skill trong `.local/agent-skills-main/` trước khi phân tích, thiết kế hay viết code.

---

## 1. Project Overview

- **Đề tài ĐATN:** Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho **Nhà trọ 826, phường Phan Đình Phùng, TP. Thái Nguyên** (10 tuần).
- **5 Use Case chính:**
  1. **UC1:** Quản lý phòng cho thuê (Public catalog/filter + Admin CRUD, ảnh, tiện ích).
  2. **UC2:** Quản lý yêu cầu thuê phòng (Khách gửi/theo dõi/hủy; Chủ trọ hẹn xem/duyệt/từ chối/chuyển thành hợp đồng).
  3. **UC3:** Quản lý khách thuê & hợp đồng (Hồ sơ CCCD, người ở cùng, lập/gia hạn/thanh lý, in PDF).
  4. **UC4:** Quản lý hóa đơn & thanh toán (Đơn giá, nhập điện nước hàng loạt, sinh hóa đơn tháng/quyết toán, VietQR, thanh toán nhiều lần, báo cáo).
  5. **UC5:** AI Chatbot tư vấn thuê phòng (Widget nổi toàn site, Function Calling realtime từ DB + RAG `knowledge_base`, SSE streaming, guardrails chống bịa & chống lộ PII).
- **Phân quyền:** 2 role trong DB (`admin`, `customer`). "Khách thuê" (`tenant`) là khả năng theo hồ sơ liên kết; TenantGuard hiện kiểm hồ sơ is_active, từng tài nguyên kiểm quyền tham gia hợp đồng để giữ lịch sử. Không phải role DB riêng.

---

## 2. Tech Stack

- **Frontend:** React 19 + Vite, TypeScript (strict), React Router v7 (`react-router`), TanStack Query, Zustand, React Hook Form + Zod, Tailwind CSS, Axios + Fetch SSE.
- **Backend:** NestJS v11, TypeScript, TypeORM, MySQL 8.x (`utf8mb4`, InnoDB, `ngram` FULLTEXT), JWT (Access memory + Refresh `httpOnly` cookie), `EventEmitter2`, `@nestjs/schedule`, Swagger.
- **AI Chatbot:** LLM Provider abstraction (`Gemini` / `OpenAI` qua `.env`), Function Calling + RAG.

---

## 3. Workspace Structure

```text
fullstack-docs/                    # Repository và thư mục gốc dự án
├── backend/                      # NestJS, migrations, seeds, tests
├── frontend/                     # React, Vite, UI
├── share-docs/                   # MO_TA_BAI_TOAN.md, DATABASE.md, API_SPEC.md
├── report/
│   ├── chapters/                 # Bốn chương nguồn Markdown
│   ├── weekly/                   # Nội dung từng tuần và mockup
│   ├── deliverables/             # Word và slide
│   ├── images/                   # Sơ đồ và ảnh giao diện
│   ├── scripts/                  # Công cụ xuất báo cáo
│   └── sources/                  # Kế hoạch; PDF/Excel gốc chỉ lưu cục bộ
├── tasks/                        # Kế hoạch và bằng chứng kiểm thử
├── deploy/                       # Triển khai
├── .local/agent-skills-main/      # Công cụ riêng trên máy, không commit
├── docker-compose.yml
├── README.md
└── CLAUDE.md
```

Bộ skill cục bộ chỉ dùng khi có trên máy, không phải phụ thuộc để chạy dự án sau khi clone.

---

## 4. Document Reading Guide (Đọc đúng tài liệu theo công việc)

> **Nguyên tắc:** Không đọc tràn lan toàn bộ repo. Chỉ đọc đúng các file ứng với nhiệm vụ hiện tại.

| Công việc | Tài liệu BẮT BUỘC đọc trước |
|-----------|-----------------------------|
| Hiểu nghiệp vụ, quy trình, FR/NFR, Business Rules | `share-docs/MO_TA_BAI_TOAN.md` |
| Thiết kế / sửa DB, viết Entity, Migration, Seed | `share-docs/DATABASE.md` |
| Thiết kế / gọi API, xử lý mã lỗi, phân quyền | `share-docs/API_SPEC.md` |
| Làm việc trên Backend (tạo module, service, test) | `backend/CLAUDE.md` → `backend/docs/BE-ARCHITECTURE.md` + `backend/docs/BE-PROJECT-RULES.md` + `share-docs/DATABASE.md` + `share-docs/API_SPEC.md` |
| Làm việc trên Frontend (tạo page, hook, form, UI) | `frontend/CLAUDE.md` → `frontend/docs/FE-ARCHITECTURE.md` + `frontend/docs/FE-PROJECT-RULES.md` + `share-docs/API_SPEC.md` |
| Làm tính năng AI Chatbot (UC5) | `share-docs/MO_TA_BAI_TOAN.md` (mục 3.5, 5.6, 7.6) + `share-docs/API_SPEC.md` (mục AI Chatbot) + `backend/docs/BE-ARCHITECTURE.md` (chatbot) + `frontend/docs/FE-ARCHITECTURE.md` (chatbot) |
| Viết báo cáo ĐATN / kiểm thử nghiệm thu (PI 4.2) | `share-docs/MO_TA_BAI_TOAN.md` (mục 11, 12) + `share-docs/DATABASE.md` (Seed Data) |

---

## 5. Agent Skills Guide (`.local/agent-skills-main/`)

Trước khi bắt đầu công việc không tầm thường, **đọc `SKILL.md` tương ứng** và làm theo đúng các bước & cổng kiểm chứng (verification gate) trong skill:

| Giai đoạn / Công việc | Skill cần đọc (`.local/agent-skills-main/skills/...`) | Checklist / Persona kèm theo |
|-----------------------|---------------------------------------------------|------------------------------|
| Bắt đầu phiên / chưa rõ chọn skill nào | `using-agent-skills/SKILL.md` | `references/definition-of-done.md` |
| Làm rõ yêu cầu còn mơ hồ | `interview-me/SKILL.md` hoặc `spec-driven-development/SKILL.md` | — |
| Chia nhỏ task theo tuần / theo Use Case | `planning-and-task-breakdown/SKILL.md` | — |
| Thiết kế hoặc chỉnh sửa API | `api-and-interface-design/SKILL.md` | — |
| Code tính năng mới (từng lát cắt dọc) | `incremental-implementation/SKILL.md` + `test-driven-development/SKILL.md` | `references/testing-patterns.md` |
| Xây dựng giao diện Frontend | `frontend-ui-engineering/SKILL.md` | `references/accessibility-checklist.md` |
| Kiểm tra trên trình duyệt thực tế | `browser-testing-with-devtools/SKILL.md` | — |
| Gỡ lỗi / test fail / build hỏng | `debugging-and-error-recovery/SKILL.md` | — |
| Review code trước khi gộp | `code-review-and-quality/SKILL.md` | `agents/code-reviewer.md` |
| Đơn giản hóa code phức tạp | `code-simplification/SKILL.md` | — |
| Rà soát bảo mật (Auth, CCCD, AI guardrails) | `security-and-hardening/SKILL.md` | `agents/security-auditor.md`, `references/security-checklist.md` |
| Tối ưu hiệu năng (API / Web Vitals) | `performance-optimization/SKILL.md` | `agents/web-performance-auditor.md`, `references/performance-checklist.md` |
| Commit / Branch / PR | `git-workflow-and-versioning/SKILL.md` | — |
| Triển khai thực tế (PI 4.1) | `shipping-and-launch/SKILL.md` | `references/observability-checklist.md` |

---

## 6. Non-Negotiable Project Rules

1. **Snapshot dữ liệu tài chính:** `contracts.monthly_rent` và `invoice_items.*` phải lưu snapshot; thay đổi bảng giá không bao giờ làm thay đổi hóa đơn cũ.
2. **An toàn tranh chấp:** Tạo hợp đồng (lock `rooms`), thanh lý hợp đồng, ghi nhận thanh toán (lock `invoices`) bắt buộc chạy trong transaction + `pessimistic_write`.
3. **Bảo mật dữ liệu nhạy cảm:** Ảnh CCCD & minh chứng thanh toán lưu ở thư mục **private**, chỉ truy cập qua API có xác thực (`<PrivateImage />` blob trên FE). Access token chỉ lưu ở memory, refresh token dùng `httpOnly` cookie.
4. **AI Chatbot Guardrails:** API key LLM chỉ đặt ở backend `.env`; mọi số liệu phòng/giá lấy realtime qua Function Calling; tool `/my/*` chỉ lấy `userId` từ JWT (tuyệt đối không nhận từ LLM).
5. **Quy ước dữ liệu:** JSON body/response dùng `camelCase`, query params dùng `snake_case`, tiền VNĐ dùng `DECIMAL(12,0)` (số nguyên), kỳ hóa đơn dạng `YYYY-MM`.
6. **Quy tắc vận hành phiên làm việc:**
   - Nêu rõ giả định trước khi code phần phức tạp; dừng lại hỏi nếu phát hiện mâu thuẫn giữa các tài liệu.
   - Giữ đúng phạm vi yêu cầu, không sửa lan sang phần không liên quan.
   - Không kết luận "xong" khi chưa có bằng chứng kiểm chứng (`build`, `lint`, `test` hoặc kết quả chạy thực tế).
