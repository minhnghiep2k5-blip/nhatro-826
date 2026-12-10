# CHƯƠNG 3. THIẾT KẾ HỆ THỐNG

> **Phạm vi chương theo Mục 7 & Mục 8 Đề cương H01:** Bao phủ trọn vẹn chuẩn năng lực **CLO 2** gồm **PI 2.1** (Sơ đồ lớp thực thể & Thiết kế CSDL 24 bảng — Tuần 4), **PI 2.2** (Kiến trúc hệ thống UML theo hướng dịch vụ SOA & Phương án tích hợp AI — Tuần 4) và **PI 2.3** (Thiết kế giao diện UI/UX Mockup/Wireframe — Tuần 5).

---

## 3.1. Thiết kế Cơ sở dữ liệu và Sơ đồ lớp thực thể *(Tuần 4 — PI 2.1)*

### 3.1.1. Sơ đồ lớp thực thể của hệ thống (UML Entity Class Diagram)

![Hình 3.1: Sơ đồ lớp thực thể (UML Entity Class Diagram) hệ thống Nhà trọ 826](../images/uml_1_class_diagram.png)

Hệ thống được mô hình hóa thành 5 cụm lớp thực thể tương ứng với 5 Use Case chính và các dịch vụ nền tảng:
- **Cụm Xác thực & Hệ thống:** `Role`, `User`, `RefreshToken`, `PasswordResetToken`, `Notification`, `Setting`. Vai trò *"Khách thuê (Tenant)"* được xác định động khi một `User` (`customer`) có bản ghi `Tenant` liên kết và đang tham gia một `Contract` trạng thái `active`.
- **Cụm Phòng & Tiện ích (`UC1`):** `Room`, `RoomImage`, `Amenity`, `RoomAmenity` (lớp liên kết `N–N`). Lớp `Room` quản lý trạng thái phòng (`available`, `reserved`, `occupied`, `maintenance`) và hỗ trợ khóa dòng khi lập hợp đồng.
- **Cụm Yêu cầu thuê, Khách thuê & Hợp đồng (`UC2`, `UC3`):** `RentalRequest`, `Tenant`, `Contract`, `ContractTenant`, `ContractService`. Lớp `Contract` lưu giá thuê/cọc cố định theo hợp đồng, kiểm soát đúng 01 người đại diện và tổng số người không vượt `Room.maxOccupants` (`BR-05`).
- **Cụm Điện nước, Hóa đơn & Thanh toán (`UC4`):** `UtilityPrice`, `Service`, `MeterReading`, `Invoice`, `InvoiceItem`, `Payment`. Lớp `InvoiceItem` lưu bản chụp (**Snapshot**) đơn giá và sản lượng tại thời điểm lập hóa đơn (`BR-10`); `Invoice` sử dụng cột sinh `activeFlag` để đảm bảo mỗi hợp đồng chỉ có tối đa 01 hóa đơn tiền phòng mỗi kỳ (`BR-07`).
- **Cụm AI Chatbot (`UC5`):** `KnowledgeBase`, `ChatSession`, `ChatMessage`. Cho phép `ChatSession` gắn tùy chọn `userId` (hỗ trợ cả Guest lẫn Customer/Tenant).

### 3.1.2. Sơ đồ thực thể kết hợp (ERD) và Thiết kế CSDL MySQL 8.0 (24 bảng)

![Hình 3.2: Sơ đồ thực thể kết hợp ERD 24 bảng MySQL 8.0 của hệ thống Nhà trọ 826](../images/erd_24_bang_mysql.png)

Cơ sở dữ liệu sử dụng **MySQL 8.0** (Engine `InnoDB`, bộ mã `utf8mb4_unicode_ci`, múi giờ `+07:00`, tiền tệ VNĐ dùng `DECIMAL(12,0)`, quản lý thay đổi qua TypeORM Migration `InitSchema1764000000000` với `synchronize: false`). Toàn bộ **24 bảng** được thiết kế chuẩn hóa như sau:

#### A. Nhóm Xác thực, Phân quyền & Thông báo (6 bảng)

| STT | Tên bảng | Khóa chính, Khóa ngoại & Unique | Cột dữ liệu chính & Ràng buộc |
|---:|---|---|---|
| 1 | `roles` | `PK id`, `UQ name` | `name VARCHAR(50)` (`admin`, `customer`), `description VARCHAR(255)`. |
| 2 | `users` | `PK id`, `FK role_id → roles(id)`, `UQ email`, `UQ phone` | `email`, `phone`, `password_hash` (`bcrypt`), `full_name`, `avatar_url`, `is_active`, `last_login_at`. |
| 3 | `refresh_tokens` | `PK id`, `FK user_id → users(id) CASCADE`, `UQ token_hash` | `token_hash` (`sha256`), `device_name`, `ip_address`, `user_agent`, `expires_at`, `is_revoked`. |
| 4 | `password_reset_tokens` | `PK id`, `FK user_id → users(id) CASCADE`, `UQ token_hash` | `token_hash`, `expires_at DATETIME`, `used_at DATETIME NULL`. |
| 5 | `notifications` | `PK id`, `FK user_id → users(id) CASCADE`, `IDX(user_id,is_read,created_at)` | `type`, `title`, `content`, `link`, `is_read BOOLEAN`. |
| 6 | `settings` | `PK key VARCHAR(100)` | `value TEXT`, `description` (lưu thông tin Nhà trọ 826, VietQR MB Bank, `chatbot_system_prompt`). |

#### B. Nhóm Phòng & Tiện ích (4 bảng — UC1)

| STT | Tên bảng | Khóa chính, Khóa ngoại & Unique | Cột dữ liệu chính & Ràng buộc |
|---:|---|---|---|
| 7 | `rooms` | `PK id`, `UQ code`, `UQ slug`, `IDX(status,is_visible,is_active)` | `code`, `name`, `slug`, `floor`, `area DECIMAL(5,1) CHECK (>0)`, `price DECIMAL(12,0) CHECK (>=0)`, `deposit`, `max_occupants`, `thumbnail_url`, `status`, `is_visible`, `is_active`. |
| 8 | `room_images` | `PK id`, `FK room_id → rooms(id) CASCADE`, `IDX(room_id,sort_order)` | `image_url VARCHAR(500)` (WebP), `sort_order INT`. |
| 9 | `amenities` | `PK id`, `UQ name` | `name VARCHAR(100)`, `icon VARCHAR(50)`, `is_active BOOLEAN`. |
| 10 | `room_amenities` | `PK(room_id, amenity_id)`, `FK room_id`, `FK amenity_id` | Bảng nối `N–N` giữa phòng và tiện ích phục vụ tìm kiếm/lọc đa tiêu chí. |

#### C. Nhóm Yêu cầu thuê, Khách thuê & Hợp đồng (5 bảng — UC2 & UC3)

| STT | Tên bảng | Khóa chính, Khóa ngoại & Unique | Cột dữ liệu chính & Ràng buộc |
|---:|---|---|---|
| 11 | `rental_requests` | `PK id`, `FK user_id`, `FK room_id`, `FK handled_by` | `full_name`, `phone`, `expected_move_in_date`, `occupants CHECK (>=1)`, `lease_months`, `preferred_viewing_at`, `scheduled_viewing_at`, `status`, `reject_reason`, `handled_at`. |
| 12 | `tenants` | `PK id`, `FK,UQ user_id → users(id)`, `UQ id_card_number` | `full_name`, `date_of_birth`, `gender`, `phone`, `email`, `id_card_number`, `id_card_issued_date`, `id_card_issued_place`, `id_card_front_url`, `id_card_back_url` (`private`), `permanent_address`, `occupation`, `vehicle_plate`. |
| 13 | `contracts` | `PK id`, `UQ code`, `FK room_id`, `FK,UQ rental_request_id`, `FK parent_contract_id`, `FK created_by` | `start_date`, `end_date CHECK (>start_date)`, `monthly_rent`, `deposit`, `billing_day CHECK (1..28)`, `payment_due_days`, `electric_start_reading`, `water_start_reading`, `occupants`, `status`, `terminated_at`, `deposit_refund`. |
| 14 | `contract_tenants` | `PK id`, `UQ(contract_id, tenant_id)`, `FK contract_id CASCADE`, `FK tenant_id` | `is_representative BOOLEAN`, `joined_at DATE`, `left_at DATE NULL`. |
| 15 | `contract_services` | `PK id`, `UQ(contract_id, service_id)`, `FK contract_id CASCADE`, `FK service_id` | `quantity INT`, `unit_price DECIMAL(12,0) NULL` (cho phép ghi đè giá riêng theo hợp đồng). |

#### D. Nhóm Điện nước, Hóa đơn & Thanh toán (6 bảng — UC4)

| STT | Tên bảng | Khóa chính, Khóa ngoại & Unique | Cột dữ liệu chính & Ràng buộc |
|---:|---|---|---|
| 16 | `utility_prices` | `PK id`, `UQ(type, effective_from)`, `FK created_by` | `type` (`electric` \| `water`), `pricing_method` (điện `per_unit`, nước `per_room`), `unit_price DECIMAL(12,0)`, `effective_from DATE`. |
| 17 | `services` | `PK id`, `UQ name` | `name`, `unit_type` (`per_room` \| `per_person` \| `per_vehicle`), `unit_price DECIMAL(12,0)`, `is_active`. |
| 18 | `meter_readings` | `PK id`, `UQ(room_id, period)`, `FK room_id`, `FK contract_id`, `FK recorded_by` | `period CHAR(7)`, `electric_old`, `electric_new CHECK (>=old)`, `water_old`, `water_new CHECK (>=old)`, `reading_date`. |
| 19 | `invoices` | `PK id`, `UQ code`, `UQ(contract_id, period, type, active_flag)`, `FK contract_id`, `FK room_id`, `FK meter_reading_id` | `period`, `type`, `subtotal`, `discount_amount`, `total_amount`, `paid_amount`, `status`, `due_date`, `cancel_reason`, `active_flag TINYINT GENERATED STORED`. |
| 20 | `invoice_items` | `PK id`, `FK invoice_id CASCADE`, `FK service_id` | `item_type`, `description`, `old_reading`, `new_reading`, `quantity DECIMAL(10,2)`, `unit_price`, `amount` (**Snapshot đơn giá `BR-10`**). |
| 21 | `payments` | `PK id`, `FK invoice_id`, `FK recorded_by` | `amount DECIMAL(12,0) CHECK (>0)`, `method` (`cash` \| `bank_transfer`), `paid_at`, `reference_code`, `proof_url` (`private`). |

#### E. Nhóm AI Chatbot & Kho kiến thức (3 bảng — UC5)

| STT | Tên bảng | Khóa chính, Khóa ngoại & Unique | Cột dữ liệu chính & Ràng buộc |
|---:|---|---|---|
| 22 | `knowledge_base` | `PK id`, `FK created_by SET NULL`, `FULLTEXT(title,content,keywords) WITH PARSER ngram` | `category`, `title`, `content`, `keywords`, `is_active` (nguồn RAG cho AI Chatbot). |
| 23 | `chat_sessions` | `PK id`, `UQ session_key CHAR(36)`, `FK user_id SET NULL` | `session_key`, `ip_address`, `started_at`, `last_message_at`. |
| 24 | `chat_messages` | `PK id`, `FK session_id CASCADE`, `IDX(is_flagged)` | `role` (`user`/`assistant`/`tool`), `content`, `metadata JSON`, `prompt_tokens`, `completion_tokens`, `latency_ms`, `is_flagged`. |

---

## 3.2. Thiết kế Kiến trúc hệ thống UML theo hướng dịch vụ (SOA) & Tích hợp AI *(Tuần 4 — PI 2.2)*

### 3.2.1. Sơ đồ Kiến trúc hệ thống UML theo hướng dịch vụ (SOA)

![Hình 3.3: Sơ đồ Kiến trúc hệ thống UML theo hướng dịch vụ (SOA) Nhà trọ 826](../images/uml_2_kien_truc_soa.png)

Hệ thống được thiết kế theo mô hình phân tầng kết hợp kiến trúc dịch vụ **Modular Monolith (SOA)** gồm 4 thành phần chính:
1. **Giao diện Web (`Client Layer` — React 19 + Vite + TypeScript + Tailwind CSS v4):** Phân tách 10 mô-đun giao diện theo nghiệp vụ, quản lý trạng thái server bằng TanStack Query, trạng thái xác thực RAM bằng Zustand, định tuyến phân quyền (`ProtectedRoute`, `TenantRoute`, `AdminRoute`), hỗ trợ hiển thị mượt mà từ Mobile (`≥ 360px`) tới Desktop (`≥ 1280px`).
2. **Web API & Service Orchestration (`NestJS v11`):**
   - Toàn bộ request đi qua chuỗi bảo vệ chuẩn hóa: `Helmet + CORS + CookieParser → ThrottlerGuard → Guards (JWT/OptionalJWT/Roles/Tenant) → ValidationPipe → Controller → Service → TransformInterceptor / HttpExceptionFilter`.
   - Chia thành **9 dịch vụ nghiệp vụ độc lập** (`auth`, `room`, `rental-request`, `tenant`, `contract`, `billing`, `dashboard`, `system`, `chatbot`) theo đồ thị phụ thuộc không chu trình (DAG), giao tiếp bất đồng bộ qua `EventEmitter2` và vận hành các tác vụ định kỳ qua `Cron Scheduler` (quét hóa đơn quá hạn lúc `00:05`, nhắc hợp đồng sắp hết hạn lúc `08:00`, dọn token hết hạn hằng tuần).
3. **Cơ sở dữ liệu & Lưu trữ (`MySQL 8.0 + File Storage`):** Kết nối Aiven MySQL SSL; các nghiệp vụ tranh chấp cao (`POST /admin/contracts`, `POST /admin/invoices/:id/payments`) chạy trong SQL Transaction + khóa bi quan `pessimistic_write`; phân tách thư mục ảnh công khai (`/uploads/rooms/*.webp`) và thư mục bảo mật (`UPLOAD_PRIVATE_DIR` cho ảnh CCCD và minh chứng thanh toán, tải qua `<PrivateImage />` dùng Axios Blob).
4. **Thành phần Tích hợp AI & Dịch vụ ngoài:** Đóng gói qua `LlmProvider` Interface hỗ trợ chuyển đổi linh hoạt Google Gemini / OpenAI qua `.env`, tích hợp sinh mã chuyển khoản **VietQR NAPAS 247** (`MB Bank 970422`) và gửi email khôi phục mật khẩu qua **SMTP**.

### 3.2.2. Thiết kế luồng xử lý và tích hợp AI Chatbot (Function Calling + RAG + Guardrails)

![Hình 3.4: Sơ đồ Tuần tự (UML Sequence) xử lý tư vấn AI Chatbot, Guardrails và Function Calling](../images/uml_3_sequence_ai_chatbot.png)

- **Cơ chế Anti-Hallucination (`BR-11`, `BR-12`):** AI không tự suy đoán giá hay tình trạng phòng; mọi thông số được `ChatOrchestratorService` trích xuất thời gian thực qua 7 công cụ trong `ToolRegistryService` (`search_rooms`, `get_room_detail`, `get_pricing`, `search_knowledge` dùng `ngram` FULLTEXT, `get_house_info`, `get_my_latest_invoice`, `get_my_contract`).
- **Bảo mật & Guardrails (`BR-13`, `NFR-05`):** Lớp kiểm soát đầu vào chặn câu hỏi dò tìm PII của người khác (SĐT, CCCD, hóa đơn phòng khác); riêng 2 tool `get_my_*` chỉ nhận `userId` giải mã từ JWT phía server.
- **Trải nghiệm thời gian thực & Dự phòng:** Sử dụng **Server-Sent Events (SSE)** stream từng token câu trả lời kèm thẻ phòng gợi ý (`suggestedRooms`); khi dịch vụ LLM gặp lỗi hoặc vượt timeout `15 giây`, hệ thống tự động kích hoạt chế độ **Fallback DB Grounded** hoặc trả hướng dẫn liên hệ Chủ trọ (`0912345678`).

---

## 3.3. Thiết kế giao diện UI/UX *(Tuần 5 — PI 2.3)*

### 3.3.1. Tìm phòng và gửi yêu cầu thuê

Khách có thể bắt đầu từ danh sách hoặc đặt câu hỏi cho trợ lý. Cả hai đường đi đều dẫn đến cùng trang chi tiết phòng. Trên điện thoại, menu phía khách mở theo vai trò. Người đã đăng nhập có thể quay lại yêu cầu đã gửi. Người đang thuê còn có lối vào hợp đồng, hóa đơn và chỉ số điện.

![Hình 3.5. Chọn ngân sách và số người ở trong danh sách phòng](../images/ui_1_danh_sach.png)

Trang chi tiết đặt giá thuê, tiền cọc và sức chứa cạnh nút đăng ký. Bảng chi phí ghi đơn vị tính của điện, nước và từng dịch vụ. Giờ đóng cổng lấy từ cấu hình công khai của nhà trọ. Khách có thể hỏi trợ lý về nội quy trước khi gửi yêu cầu.

![Hình 3.6. Chi tiết phòng và các khoản chi phí](../images/ui_2_chi_tiet.png)

Khách đăng nhập trước khi gửi yêu cầu. Sau khi máy chủ xác nhận thành công, giao diện hiển thị mã phòng, trạng thái **Chờ xử lý** và liên kết **Xem yêu cầu của tôi**. Tại đây khách theo dõi lịch hẹn do chủ trọ cập nhật.

![Hình 3.7. Form đăng ký thuê và thông tin phòng được chọn](../images/ui_3_dang_ky.png)

### 3.3.2. Hợp đồng và hóa đơn

Chủ trọ tra cứu hợp đồng theo phòng, đối chiếu thời hạn, tiền cọc và giá thuê trước khi thực hiện thao tác nghiệp vụ. Khách thuê xem hợp đồng của mình trong khu vực cá nhân. Mockup dùng phòng P101 đang có hợp đồng để minh họa nghiệp vụ sau khi nhận phòng.

![Hình 3.8. Quản lý thông tin hợp đồng của phòng P101](../images/ui_4_hop_dong.png)

Màn hình hóa đơn thể hiện kỳ thu, trạng thái, từng khoản và số dư cần trả. Trong ví dụ tháng 12/2026, tiền phòng 1.800.000 đồng, tiền điện 140.000 đồng, tiền nước 15.000 đồng/phòng/tháng và wifi 100.000 đồng tạo thành hóa đơn 2.055.000 đồng. Trong website, khách có thể mở thông tin VietQR khi hóa đơn có dữ liệu chuyển khoản.

![Hình 3.9. Chi tiết hóa đơn với số liệu minh họa](../images/ui_5_hoa_don.png)

### 3.3.3. Tư vấn AI và chuyển sang phòng được chọn

Với hai phòng minh họa giá 1.900.000 và 2.000.000 đồng đều đủ chỗ cho hai người, điều kiện **dưới 2 triệu** chỉ chọn phòng thứ nhất. Điều kiện **tối đa 2 triệu** chọn cả hai. Khách bấm thẻ gợi ý để mở chi tiết. Khung chat thu lại, nội dung trao đổi vẫn còn khi mở lại trong cùng phiên giao diện. Việc gửi yêu cầu thuê là thao tác riêng của khách.

![Hình 3.10. Chatbot tư vấn ngân sách và thẻ chuyển đến chi tiết phòng](../images/ui_6_chatbot.png)

Bộ thiết kế tương tác nằm trong tệp `TUAN_5_MOCKUP.html` cùng thư mục với báo cáo. Thanh chọn sáu màn hình phục vụ việc đối chiếu PI 2.3. Mẫu sử dụng dữ liệu minh họa cục bộ.


### Điều chỉnh UI theo phản hồi bổ sung ngày 10/12/2026

Website dùng tông xanh đậm và nền sáng, thống nhất thanh điều hướng, form và trạng thái. Trang chủ có tìm nhanh theo ngân sách thuê và số người. Danh sách có bộ lọc tầng, diện tích, tiện ích và trạng thái. Chi tiết phòng hiển thị bảng đơn giá và bộ ước tính chi phí tháng với lượng điện, số lượng dịch vụ do khách nhập.

Chatbot hiển thị câu trả lời và thẻ phòng từ cùng nguồn API. Nút dừng hủy lần nhận trả lời. Câu hỏi về giữ phòng hoặc ngày nhận tương lai được hướng dẫn xác nhận với chủ trọ. Khu quản trị nhóm tác vụ cho thuê, thu tiền, trợ lý AI và hệ thống. Hộp thoại dùng cơ chế dialog của trình duyệt để giữ focus và hỗ trợ bàn phím.
