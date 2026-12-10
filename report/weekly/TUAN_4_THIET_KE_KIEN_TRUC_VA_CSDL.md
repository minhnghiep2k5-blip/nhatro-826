# TUẦN 4: THIẾT KẾ CẤU TRÚC DỮ LIỆU (CSDL / SƠ ĐỒ LỚP), KIẾN TRÚC UML SOA & PHƯƠNG ÁN TÍCH HỢP AI

> **Đề tài:** Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên
> **Sinh viên:** Nguyễn Văn Nghiệp — MSSV: `DTC235180135` — Lớp: `KTPM K22B`
> **Giảng viên hướng dẫn:** PGS.TS Nguyễn Văn Núi — Bộ môn Công nghệ phần mềm
> **Tham chiếu Đề cương H01:** Mục 6 & 7 (`PI 2.1` — Sơ đồ lớp thực thể & CSDL; `PI 2.2` — Kiến trúc UML theo hướng dịch vụ SOA), Mục 9 (`STT 4 — Tuần 4: Thiết kế kiến trúc, csdl và phương án tích hợp AI`)
> **Thời gian thực hiện kế hoạch:** Tuần 4 (03/12/2026 → 09/12/2026)

---

## 1. Thiết kế Sơ đồ lớp thực thể & Cơ sở dữ liệu MySQL 8.0 (`PI 2.1`)

### 1.1. Sơ đồ lớp thực thể (UML Entity Class Diagram)

![Hình 3.1: Sơ đồ lớp thực thể (UML Entity Class Diagram) hệ thống Nhà trọ 826](../images/uml_1_class_diagram.png)

**Giải thích thiết kế lớp thực thể theo 5 phân hệ nghiệp vụ:**
- **Phân hệ Xác thực & Hệ thống (`Role`, `User`, `RefreshToken`, `PasswordResetToken`, `Notification`, `Setting`):** Một `Role` (`admin` hoặc `customer`) quản lý nhiều `User`. Vai trò *"Khách thuê (Tenant)"* được xác định động thông qua quan hệ `User 1 — 0..1 Tenant` và hợp đồng `active` mà không tách thêm role dư thừa.
- **Phân hệ Phòng & Tiện ích (`Room`, `RoomImage`, `Amenity`, `RoomAmenity`):** Lớp `Room` đóng vai trò gốc cho quy trình cho thuê, sở hữu `0..*` ảnh `RoomImage` (có `sortOrder`) và quan hệ nhiều–nhiều với `Amenity` thông qua lớp trung gian `RoomAmenity`.
- **Phân hệ Yêu cầu thuê & Hợp đồng (`RentalRequest`, `Tenant`, `Contract`, `ContractTenant`, `ContractService`):** Một `RentalRequest` đã duyệt có thể chuyển đổi thành `0..1` `Contract`. Lớp `Contract` lưu snapshot `monthlyRent`, `deposit`, `billingDay`, liên kết danh sách người ở (`ContractTenant` gồm đúng 01 người đại diện) và dịch vụ đăng ký (`ContractService`).
- **Phân hệ Điện nước, Hóa đơn & Thanh toán (`UtilityPrice`, `Service`, `MeterReading`, `Invoice`, `InvoiceItem`, `Payment`):** `Invoice` tham chiếu `Contract` và `MeterReading`, chứa `1..*` dòng chi tiết `InvoiceItem` (lưu snapshot đơn giá `unitPrice` tại thời điểm lập) và `0..*` lần thanh toán `Payment` (hỗ trợ trả nhiều đợt).
- **Phân hệ AI Chatbot (`KnowledgeBase`, `ChatSession`, `ChatMessage`):** `ChatSession` gắn tùy chọn `userId` (cho phép Guest dùng `sessionKey`), chứa `0..*` `ChatMessage` lưu nội dung cùng metadata (`functionCalls`, `suggestedRoomIds`, `tokens`, `latencyMs`, `isFlagged`).

---

### 1.2. Sơ đồ thực thể kết hợp ERD (24 bảng MySQL 8.0 InnoDB)

![Hình 3.2: Sơ đồ thực thể kết hợp ERD 24 bảng MySQL 8.0 của hệ thống Nhà trọ 826](../images/erd_24_bang_mysql.png)

### 1.3. Đặc tả chi tiết 24 bảng dữ liệu và mối quan hệ

*(Đối chiếu chuẩn hóa 100% với TypeORM Migration `1764000000000_init_schema.ts` và tài liệu `share-docs/DATABASE.md` — Engine `InnoDB`, bộ mã `utf8mb4_unicode_ci`, múi giờ `+07:00`, tiền tệ `DECIMAL(12,0)`).*

#### Nhóm 1 — Xác thực & Phân quyền (4 bảng)

| STT | Tên bảng | Khóa chính & Khóa ngoại / Unique | Các cột chính & Kiểu dữ liệu | Vai trò nghiệp vụ |
|---:|---|---|---|---|
| 1 | `roles` | `PK id` (`BIGINT`), `UQ name` | `name VARCHAR(50)`, `description VARCHAR(255)` | Định nghĩa 2 vai trò gốc: `admin` và `customer`. |
| 2 | `users` | `PK id`, `FK role_id → roles(id)`, `UQ email`, `UQ phone` | `email`, `phone`, `password_hash`, `full_name`, `avatar_url`, `is_active`, `last_login_at`, `created_at`, `updated_at` | Lưu tài khoản người dùng; mật khẩu băm `bcrypt`; cờ `is_active` dùng khóa/mở khóa tài khoản. |
| 3 | `refresh_tokens` | `PK id`, `FK user_id → users(id) CASCADE`, `UQ token_hash` | `token_hash VARCHAR(255)`, `device_name`, `ip_address`, `user_agent`, `expires_at`, `is_revoked`, `created_at` | Quản lý phiên đăng nhập đa thiết bị, xoay vòng token (Rotation) và thu hồi tức thì. |
| 4 | `password_reset_tokens` | `PK id`, `FK user_id → users(id) CASCADE`, `UQ token_hash` | `token_hash VARCHAR(255)`, `expires_at DATETIME`, `used_at DATETIME`, `created_at` | Lưu mã khôi phục mật khẩu dùng một lần có thời hạn. |

#### Nhóm 2 — Quản lý phòng & Tiện ích (4 bảng — UC1)

| STT | Tên bảng | Khóa chính & Khóa ngoại / Unique | Các cột chính & Kiểu dữ liệu | Vai trò nghiệp vụ |
|---:|---|---|---|---|
| 5 | `rooms` | `PK id`, `UQ code`, `UQ slug`, `IDX(status,is_visible,is_active)` | `code`, `name`, `slug`, `floor TINYINT`, `area DECIMAL(5,1)`, `price DECIMAL(12,0)`, `deposit DECIMAL(12,0)`, `max_occupants TINYINT`, `description`, `thumbnail_url`, `status`, `is_visible`, `is_active` | Lưu danh mục phòng (`available`, `reserved`, `occupied`, `maintenance`); `CHECK (area > 0, price >= 0)`. |
| 6 | `room_images` | `PK id`, `FK room_id → rooms(id) CASCADE`, `IDX(room_id,sort_order)` | `room_id BIGINT`, `image_url VARCHAR(500)`, `sort_order INT`, `created_at` | Lưu danh sách ảnh WebP đã nén và thứ tự hiển thị trong gallery chi tiết phòng. |
| 7 | `amenities` | `PK id`, `UQ name` | `name VARCHAR(100)`, `icon VARCHAR(50)`, `is_active BOOLEAN` | Danh mục tiện ích dùng chung (Điều hòa, Nóng lạnh, Gác xép, WC riêng, Ban công...). |
| 8 | `room_amenities` | `PK(room_id, amenity_id)`, `FK room_id`, `FK amenity_id` | `room_id BIGINT`, `amenity_id BIGINT` | Bảng nối quan hệ `N–N` giữa Phòng và Tiện ích, phục vụ lọc đa tiêu chí. |

#### Nhóm 3 — Yêu cầu thuê, Khách thuê & Hợp đồng (5 bảng — UC2 & UC3)

| STT | Tên bảng | Khóa chính & Khóa ngoại / Unique | Các cột chính & Kiểu dữ liệu | Vai trò nghiệp vụ |
|---:|---|---|---|---|
| 9 | `rental_requests` | `PK id`, `FK user_id`, `FK room_id`, `FK handled_by` | `full_name`, `phone`, `expected_move_in_date`, `occupants`, `lease_months`, `preferred_viewing_at`, `scheduled_viewing_at`, `note`, `status`, `reject_reason`, `admin_note`, `handled_at` | Lưu vòng đời yêu cầu thuê (`pending → scheduled → approved → converted` hoặc `rejected`/`cancelled`). |
| 10 | `tenants` | `PK id`, `FK,UQ user_id → users(id)`, `UQ id_card_number` | `full_name`, `date_of_birth`, `gender`, `phone`, `email`, `id_card_number`, `id_card_issued_date`, `id_card_issued_place`, `id_card_front_url`, `id_card_back_url`, `permanent_address`, `occupation`, `vehicle_plate`, `is_active` | Hồ sơ khách thuê phục vụ khai báo tạm trú; đường dẫn CCCD 2 mặt trỏ vào thư mục `private`. |
| 11 | `contracts` | `PK id`, `UQ code`, `FK room_id`, `FK,UQ rental_request_id`, `FK parent_contract_id`, `FK created_by` | `start_date`, `end_date` (`CHECK end_date > start_date`), `monthly_rent`, `deposit`, `billing_day` (`1..28`), `payment_due_days`, `electric_start_reading`, `water_start_reading`, `occupants`, `terms`, `status`, `terminated_at`, `deposit_refund`, `termination_note` | Lưu hợp đồng thuê phòng (`active`, `ended`, `terminated`); `monthly_rent` là snapshot cố định theo hợp đồng. |
| 12 | `contract_tenants` | `PK id`, `UQ(contract_id, tenant_id)`, `FK contract_id CASCADE`, `FK tenant_id` | `contract_id`, `tenant_id`, `is_representative BOOLEAN`, `joined_at DATE`, `left_at DATE` | Quản lý người đại diện ký hợp đồng và danh sách người ở cùng phòng. |
| 13 | `contract_services` | `PK id`, `UQ(contract_id, service_id)`, `FK contract_id CASCADE`, `FK service_id` | `contract_id`, `service_id`, `quantity INT`, `unit_price DECIMAL(12,0) NULL` | Lưu các dịch vụ cố định gắn cho hợp đồng (cho phép ghi đè giá riêng nếu có). |

#### Nhóm 4 — Điện nước, Hóa đơn & Thanh toán (6 bảng — UC4)

| STT | Tên bảng | Khóa chính & Khóa ngoại / Unique | Các cột chính & Kiểu dữ liệu | Vai trò nghiệp vụ |
|---:|---|---|---|---|
| 14 | `utility_prices` | `PK id`, `UQ(type, effective_from)`, `FK created_by` | `type` (`electric` \| `water`), `pricing_method` (điện `per_unit`, nước `per_room`), `unit_price DECIMAL(12,0)`, `effective_from DATE`, `note` | Lưu lịch sử thay đổi đơn giá điện/nước theo mốc ngày hiệu lực. |
| 15 | `services` | `PK id`, `UQ name` | `name VARCHAR(100)`, `unit_type` (`per_room` \| `per_person` \| `per_vehicle`), `unit_price DECIMAL(12,0)`, `description`, `is_active` | Danh mục dịch vụ cố định (Wifi, Rác thải, Gửi xe máy, Máy giặt chung). |
| 16 | `meter_readings` | `PK id`, `UQ(room_id, period)`, `FK room_id`, `FK contract_id`, `FK recorded_by` | `period CHAR(7)` (`YYYY-MM`), `electric_old`, `electric_new`, `water_old`, `water_new`, `reading_date` | Lưu chỉ số điện hằng tháng kèm `CHECK (electric_new >= electric_old AND water_new >= water_old)`. |
| 17 | `invoices` | `PK id`, `UQ code`, `UQ(contract_id, period, type, active_flag)`, `FK contract_id`, `FK room_id`, `FK meter_reading_id` | `period`, `type` (`monthly` \| `settlement`), `subtotal`, `discount_amount`, `total_amount`, `paid_amount`, `status`, `issued_at`, `due_date`, `cancel_reason`, `active_flag TINYINT GENERATED STORED` | Quản lý hóa đơn; cột sinh `active_flag` (`1` nếu chưa hủy, `NULL` nếu `cancelled`) cho phép lập lại hóa đơn sau khi hủy mà vẫn chặn trùng kỳ `BR-07`. |
| 18 | `invoice_items` | `PK id`, `FK invoice_id CASCADE`, `FK service_id` | `item_type` (`rent`/`electric`/`water`/`service`/`extra`/`discount`), `description`, `old_reading`, `new_reading`, `quantity DECIMAL(10,2)`, `unit_price DECIMAL(12,0)`, `amount DECIMAL(12,0)`, `sort_order` | Lưu **Snapshot** toàn bộ dòng tính tiền (`BR-10`), đảm bảo đổi bảng giá mới không làm biến động hóa đơn cũ. |
| 19 | `payments` | `PK id`, `FK invoice_id`, `FK recorded_by` | `amount DECIMAL(12,0) CHECK (> 0)`, `method` (`cash` \| `bank_transfer`), `paid_at DATETIME`, `reference_code`, `proof_url` (`private`), `note` | Lưu từng đợt thanh toán thực thu của hóa đơn (`BR-08`), phục vụ đối soát doanh thu theo `paid_at`. |

#### Nhóm 5 — AI Chatbot & Hệ thống (5 bảng — UC5 & System)

| STT | Tên bảng | Khóa chính & Khóa ngoại / Unique | Các cột chính & Kiểu dữ liệu | Vai trò nghiệp vụ |
|---:|---|---|---|---|
| 20 | `knowledge_base` | `PK id`, `FK created_by SET NULL`, `FULLTEXT ft_knowledge_base (title,content,keywords) WITH PARSER ngram` | `category VARCHAR(30)`, `title VARCHAR(255)`, `content TEXT`, `keywords VARCHAR(500)`, `is_active` | Kho tri thức FAQ, nội quy, vị trí gần ICTU, thủ tục thuê phục vụ truy xuất RAG tiếng Việt. |
| 21 | `chat_sessions` | `PK id`, `UQ session_key CHAR(36)`, `FK user_id SET NULL` | `session_key`, `user_id`, `ip_address`, `started_at`, `last_message_at` | Lưu phiên hội thoại theo UUID trình duyệt (Guest) hoặc tài khoản (Customer/Tenant). |
| 22 | `chat_messages` | `PK id`, `FK session_id CASCADE`, `IDX(is_flagged)` | `role` (`user`/`assistant`/`tool`), `content TEXT`, `metadata JSON`, `prompt_tokens`, `completion_tokens`, `latency_ms`, `is_flagged` | Lưu log hội thoại, chi phí token, độ trễ và cờ đánh dấu câu trả lời cần cải thiện. |
| 23 | `notifications` | `PK id`, `FK user_id CASCADE`, `IDX(user_id,is_read,created_at)` | `type`, `title`, `content`, `link`, `is_read`, `created_at` | Lưu thông báo trong hệ thống phát sinh từ các sự kiện nghiệp vụ (`EventEmitter2`). |
| 24 | `settings` | `PK key VARCHAR(100)` | `key`, `value TEXT`, `description`, `updated_at` | Lưu cấu hình động Nhà trọ 826 (tên, địa chỉ, SĐT, giờ đóng cổng, VietQR MB Bank, `chatbot_system_prompt`). |

---

## 2. Thiết kế Kiến trúc hệ thống UML theo hướng dịch vụ (SOA) & Phương án tích hợp AI (`PI 2.2`)

### 2.1. Sơ đồ Kiến trúc hệ thống UML hướng dịch vụ (SOA)

![Hình 3.3: Sơ đồ Kiến trúc hệ thống UML theo hướng dịch vụ (SOA) Nhà trọ 826](../images/uml_2_kien_truc_soa.png)

**Phân tích 4 tầng kiến trúc theo đúng chuẩn Đề cương H01 (`Mục 7 — PI 2.2`):**
1. **Tầng Giao diện Web (`Client Layer` — React 19 + Vite + TypeScript):**
   - Triển khai tách biệt theo kiến trúc Feature-based (10 mô-đun giao diện), sử dụng **TanStack Query** cho dữ liệu máy chủ, **Zustand** cho phiên đăng nhập trên RAM và trạng thái Widget Chatbot, **React Router v7** phân chia 3 cổng giao diện: Công khai (`/`, `/rooms`), Khách thuê (`/my/*` với `TenantRoute`), Quản trị Chủ trọ (`/admin/*` với `AdminRoute`).
   - Hỗ trợ hiển thị Responsive từ Mobile (`≥ 360px`) tới Desktop (`≥ 1280px`), giao tiếp với Backend qua **Axios Interceptor** (tự động xoay vòng Refresh Token khi gặp `401`), **Fetch ReadableStream** (SSE cho AI Chatbot) và `<PrivateImage />` tải ảnh CCCD/minh chứng dạng Blob có xác thực.
2. **Tầng Dịch vụ Web API (`Web API & Service Orchestration Layer` — NestJS v11):**
   - Thiết kế theo mô hình **Modular Monolith hướng dịch vụ (SOA)**: gồm **9 Service Modules độc lập** (`auth`, `room`, `rental-request`, `tenant`, `contract`, `billing`, `dashboard`, `system`, `chatbot`) kết nối qua **Pipeline bảo mật tập trung** (`Helmet + CORS + CookieParser → ThrottlerGuard → JwtAuthGuard/OptionalJwtAuthGuard/RolesGuard/TenantGuard → ValidationPipe → TransformInterceptor/HttpExceptionFilter`).
   - Đồ thị phụ thuộc module là **DAG không chu trình (No Cycles)**: giao tiếp thông báo chéo module được tách lỏng qua **`EventEmitter2`**, kết hợp hạ tầng dùng chung (`StorageService` nén WebP bằng `sharp`, `PdfService`, `MailService`, `SchedulerModule` với 4 Cron Jobs hằng ngày/hằng tuần). Nhờ cấu trúc tách dịch vụ rõ ràng, mô-đun `chatbot` hoặc `billing` có thể tách thành microservice độc lập trong tương lai mà không phải viết lại nghiệp vụ.
3. **Tầng Dữ liệu & Lưu trữ (`Data & Storage Layer` — Aiven MySQL 8.0 + File Storage):**
   - CSDL MySQL 8.0 kết nối SSL quản lý bằng TypeORM Migration (`synchronize: false`); các giao dịch tranh chấp cao (`POST /admin/contracts`, `POST /admin/invoices/:id/payments`) chạy trong SQL Transaction kèm khóa bi quan `pessimistic_write`.
   - Tách biệt 2 vùng lưu trữ tệp: vùng **Public** (`/uploads/rooms/*.webp`) cho ảnh phòng và vùng **Private** (`UPLOAD_PRIVATE_DIR`) cho ảnh CCCD 2 mặt và ảnh minh chứng thanh toán.
4. **Thành phần Tích hợp AI & Dịch vụ ngoài (`AI & External Services`):**
   - Giao tiếp qua `LlmProvider` Interface giúp hoán đổi linh hoạt **Google Gemini** và **OpenAI** qua biến môi trường `.env` (`LLM_PROVIDER`, `LLM_API_KEY`), cùng dịch vụ tạo mã **VietQR NAPAS 247** (`MB Bank BIN 970422`) và **SMTP Mailer**.

---

### 2.2. Phương án tích hợp AI Chatbot (Function Calling + RAG + Guardrails)

![Hình 3.4: Sơ đồ Tuần tự (UML Sequence) xử lý tư vấn AI Chatbot, Guardrails và Function Calling](../images/uml_3_sequence_ai_chatbot.png)

**Chi tiết thiết kế phương án AI Chatbot chống sai lệch và bảo mật (đáp ứng `BR-11..BR-13` & `NFR-05`):**
1. **Kiến trúc Hybrid Grounding (Function Calling Realtime + RAG `ngram`):**
   - Hệ thống không cho mô hình ngôn ngữ lớn (LLM) trả lời dựa trên trí nhớ tĩnh. Thay vào đó, `ToolRegistryService` cung cấp **7 công cụ truy vấn dữ liệu thực**:
     - *5 công cụ Public:* `search_rooms` (lọc phòng `available` & `is_visible`), `get_room_detail` (thông số + tiện ích theo mã phòng), `get_pricing` (đơn giá điện/nước & dịch vụ hiện hành), `search_knowledge` (truy vấn top 3 bài `knowledge_base` bằng `FULLTEXT WITH PARSER ngram`), `get_house_info` (địa chỉ, SĐT/Zalo, giờ đóng cổng từ `settings`).
     - *2 công cụ Tenant-only:* `get_my_latest_invoice`, `get_my_contract` — **bắt buộc trích xuất `userId` từ JWT phía Backend**, tuyệt đối không nhận `userId` từ tham số LLM sinh ra.
2. **Cơ chế Bảo vệ đa lớp (Guardrails):**
   - *Bảo mật khóa & Chống spam:* `LLM_API_KEY` chỉ lưu ở Backend `.env`; `ThrottlerGuard` giới hạn `10 tin/phút/session` và `100 tin/ngày/IP`, giới hạn độ dài `≤ 1.000` ký tự.
   - *Lọc đầu vào & Chống lộ PII (`BR-13`):* Phát hiện các truy vấn đòi SĐT, CCCD, thông tin cá nhân hoặc hóa đơn của người ở phòng khác (ví dụ câu bẫy số 10) để từ chối an toàn và hướng dẫn liên hệ Chủ trọ.
   - *Chống bịa đặt (`BR-11`, `BR-12`):* `PromptBuilderService` ép LLM chỉ được sử dụng số liệu từ Tool Result; không tự ý xác nhận đặt phòng/nhận cọc mà luôn dẫn thẻ phòng gợi ý (`suggestedRooms`) tới trang chi tiết/đăng ký thuê.
3. **Streaming SSE & Cơ chế dự phòng (Fallback DB Grounded):**
   - Phản hồi từng token theo thời gian thực qua `POST /chat/messages/stream` (`event: token` → `event: rooms` → `event: done`). Nếu LLM API bị gián đoạn hoặc quá thời gian chờ `15 giây`, hệ thống chuyển sang bộ định tuyến truy vấn DB/KB nội bộ hoặc trả câu fallback kèm thông tin liên hệ Chủ trọ (`0912345678`).

---

## 3. Checklist nghiệm thu Tuần 4 theo Đề cương H01

- [x] **PI 2.1 (Mục 6 & 7 H01):** Hoàn thiện Sơ đồ lớp thực thể (`uml_1_class_diagram.png`), Sơ đồ ERD 24 bảng MySQL (`erd_24_bang_mysql.png`) và bảng đặc tả đầy đủ 24 bảng, quan hệ, chỉ mục và ràng buộc nghiệp vụ khớp 100% với migration thực tế.
- [x] **PI 2.2 (Mục 6 & 7 H01):** Hoàn thiện Sơ đồ kiến trúc UML theo hướng dịch vụ SOA (`uml_2_kien_truc_soa.png`) bao gồm đủ 4 thành phần (Web Client, Web API, CSDL, Thành phần tích hợp AI).
- [x] **Mục 9 H01 (STT 4 — Tuần 4):** Hoàn thiện đầy đủ phương án tích hợp AI Chatbot kèm Sơ đồ Tuần tự (`uml_3_sequence_ai_chatbot.png`), tích hợp trực tiếp vào Mục `3.1` & `3.2` của **Chương 3** và xuất bản ra file `.docx`.
