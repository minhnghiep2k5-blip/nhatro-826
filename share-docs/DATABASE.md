# Database Documentation

> Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826.
> Tham chiếu nghiệp vụ: `MO_TA_BAI_TOAN.md` (mục 7 – Business Rules, mục 8 – Data design).

## Overview

- **Database**: MySQL 8.x (InnoDB, charset `utf8mb4`, collation `utf8mb4_unicode_ci`)
- **ORM**: TypeORM (NestJS integration)
- **Architecture**: Feature-based organization
- **Timezone**: Lưu `DATETIME` theo giờ Việt Nam (`+07:00`), cấu hình thống nhất ở TypeORM `timezone: '+07:00'`
- **Ngày lịch**: Cột `DATE` được đọc nguyên chuỗi bằng `dateStrings: ['DATE']` trong Nest và CLI, tránh lệch ngày khi host chạy UTC. Cột `DATETIME` vẫn giữ kiểu thời điểm hiện hành.
- **Money**: `DECIMAL(12,0)` — đơn vị VNĐ, không có phần thập phân

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Tables | snake_case, plural | `users`, `rental_requests` |
| Columns | snake_case | `created_at`, `room_id` |
| Foreign Keys | `[singular_table]_id` | `room_id`, `contract_id` |
| Junction tables | `[table_a]_[table_b]` | `room_amenities`, `contract_tenants` |
| Indexes | `idx_[table]_[column]` | `idx_rooms_status` |
| Unique keys | `uq_[table]_[columns]` | `uq_meter_readings_room_period` |
| Enums | lowercase snake_case string | `available`, `partially_paid` |
| Period (kỳ) | `CHAR(7)` format `YYYY-MM` | `2026-12` |

---

## Entities by Feature

### Auth Feature

**roles**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| name | VARCHAR(50) | NOT NULL, UNIQUE | `admin`, `customer` |
| description | VARCHAR(255) | NULLABLE | |

**users**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| role_id | BIGINT | FK → roles, NOT NULL | |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Đăng nhập |
| phone | VARCHAR(20) | NULLABLE, UNIQUE | |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt |
| full_name | VARCHAR(100) | NOT NULL | |
| avatar_url | VARCHAR(500) | NULLABLE | |
| is_active | BOOLEAN | DEFAULT TRUE | Khóa/mở khóa tài khoản |
| last_login_at | DATETIME | NULLABLE | |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

> "Khách thuê" (tenant) **không phải** là role riêng: một `user` role `customer` là khách thuê khi có `tenants.user_id` liên kết và thuộc một hợp đồng `active`.

**refresh_tokens**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| user_id | BIGINT | FK → users, NOT NULL, ON DELETE CASCADE | Token owner |
| token_hash | VARCHAR(255) | NOT NULL, UNIQUE | Hashed token (never plain) |
| device_name | VARCHAR(100) | NULLABLE | "Chrome on Windows" |
| ip_address | VARCHAR(45) | NULLABLE | IPv4/IPv6 |
| user_agent | VARCHAR(255) | NULLABLE | Browser/app info |
| expires_at | DATETIME | NOT NULL | Expiration time |
| is_revoked | BOOLEAN | DEFAULT FALSE | Soft revoke flag |
| created_at | DATETIME | AUTO | |

**password_reset_tokens**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| user_id | BIGINT | FK → users, NOT NULL, ON DELETE CASCADE | |
| token_hash | VARCHAR(255) | NOT NULL, UNIQUE | |
| expires_at | DATETIME | NOT NULL | Mặc định 15 phút |
| used_at | DATETIME | NULLABLE | Dùng 1 lần |
| created_at | DATETIME | AUTO | |

---

### Room Feature (UC1)

**rooms**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| code | VARCHAR(20) | NOT NULL, UNIQUE | Mã phòng: `P101` |
| name | VARCHAR(100) | NOT NULL | Tên hiển thị |
| slug | VARCHAR(120) | NOT NULL, UNIQUE | URL thân thiện |
| floor | TINYINT | NOT NULL | Tầng |
| area | DECIMAL(5,1) | NOT NULL, CHECK > 0 | Diện tích (m²) |
| price | DECIMAL(12,0) | NOT NULL, CHECK ≥ 0 | Giá thuê/tháng niêm yết |
| deposit | DECIMAL(12,0) | NOT NULL, DEFAULT 0 | Tiền cọc mặc định |
| max_occupants | TINYINT | NOT NULL, DEFAULT 2 | Số người tối đa |
| description | TEXT | NULLABLE | |
| thumbnail_url | VARCHAR(500) | NULLABLE | Ảnh đại diện |
| status | VARCHAR(20) | NOT NULL, DEFAULT `available` | ENUM: available/reserved/occupied/maintenance |
| is_visible | BOOLEAN | DEFAULT TRUE | Ẩn/hiện trang công khai |
| is_active | BOOLEAN | DEFAULT TRUE | Soft delete |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

**room_images**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| room_id | BIGINT | FK → rooms, NOT NULL, ON DELETE CASCADE | |
| image_url | VARCHAR(500) | NOT NULL | |
| sort_order | INT | DEFAULT 0 | |
| created_at | DATETIME | AUTO | |

**amenities** — danh mục tiện ích
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| name | VARCHAR(100) | NOT NULL, UNIQUE | Điều hòa, Nóng lạnh, Gác xép, WC riêng… |
| icon | VARCHAR(50) | NULLABLE | Tên icon FE |
| is_active | BOOLEAN | DEFAULT TRUE | |

**room_amenities** — N:N
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| room_id | BIGINT | PK, FK → rooms, ON DELETE CASCADE | |
| amenity_id | BIGINT | PK, FK → amenities, ON DELETE CASCADE | |

---

### Rental Request Feature (UC2)

**rental_requests**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| user_id | BIGINT | FK → users, NOT NULL | Người gửi |
| room_id | BIGINT | FK → rooms, NOT NULL | |
| full_name | VARCHAR(100) | NOT NULL | Snapshot tại thời điểm gửi |
| phone | VARCHAR(20) | NOT NULL | Snapshot |
| expected_move_in_date | DATE | NOT NULL | Ngày dự kiến vào ở |
| occupants | TINYINT | NOT NULL, CHECK ≥ 1 | Số người ở |
| lease_months | TINYINT | NULLABLE | Thời hạn thuê mong muốn |
| preferred_viewing_at | DATETIME | NULLABLE | Khách đề xuất giờ xem phòng |
| scheduled_viewing_at | DATETIME | NULLABLE | Chủ trọ chốt lịch xem |
| note | TEXT | NULLABLE | Ghi chú của khách |
| status | VARCHAR(20) | NOT NULL, DEFAULT `pending` | ENUM: pending/scheduled/approved/rejected/cancelled/converted |
| reject_reason | VARCHAR(255) | NULLABLE | Bắt buộc khi `rejected` |
| admin_note | TEXT | NULLABLE | Ghi chú nội bộ |
| handled_by | BIGINT | FK → users, NULLABLE | Admin xử lý |
| handled_at | DATETIME | NULLABLE | |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

---

### Tenant & Contract Feature (UC3)

**tenants** — hồ sơ khách thuê (phục vụ hợp đồng & khai báo tạm trú)
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| user_id | BIGINT | FK → users, NULLABLE, UNIQUE | Liên kết tài khoản (có thể chưa có) |
| full_name | VARCHAR(100) | NOT NULL | |
| date_of_birth | DATE | NULLABLE | |
| gender | VARCHAR(10) | NULLABLE | ENUM: male/female/other |
| phone | VARCHAR(20) | NOT NULL | |
| email | VARCHAR(255) | NULLABLE | |
| id_card_number | VARCHAR(20) | NOT NULL, UNIQUE | Số CCCD |
| id_card_issued_date | DATE | NULLABLE | |
| id_card_issued_place | VARCHAR(255) | NULLABLE | |
| id_card_front_url | VARCHAR(500) | NULLABLE | 🔒 Private storage |
| id_card_back_url | VARCHAR(500) | NULLABLE | 🔒 Private storage |
| permanent_address | VARCHAR(255) | NULLABLE | Quê quán / thường trú |
| occupation | VARCHAR(100) | NULLABLE | Nghề nghiệp / trường học |
| vehicle_plate | VARCHAR(20) | NULLABLE | Biển số xe (gửi xe) |
| note | TEXT | NULLABLE | |
| is_active | BOOLEAN | DEFAULT TRUE | Soft delete |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

**contracts**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| code | VARCHAR(30) | NOT NULL, UNIQUE | `HD-2026-0001` |
| room_id | BIGINT | FK → rooms, NOT NULL | |
| rental_request_id | BIGINT | FK → rental_requests, NULLABLE, UNIQUE | Tạo từ yêu cầu thuê |
| start_date | DATE | NOT NULL | |
| end_date | DATE | NOT NULL, CHECK > start_date | |
| monthly_rent | DECIMAL(12,0) | NOT NULL | Giá thuê thỏa thuận (snapshot) |
| deposit | DECIMAL(12,0) | NOT NULL, DEFAULT 0 | Tiền cọc đã nhận |
| billing_day | TINYINT | NOT NULL, DEFAULT 5, CHECK 1–28 | Ngày chốt tiền hằng tháng |
| payment_due_days | TINYINT | NOT NULL, DEFAULT 5 | Số ngày được nợ sau khi phát hành HĐ |
| electric_start_reading | INT | NOT NULL, DEFAULT 0 | Chỉ số điện khi nhận phòng |
| water_start_reading | INT | NOT NULL, DEFAULT 0 | Chỉ số nước khi nhận phòng |
| occupants | TINYINT | NOT NULL, DEFAULT 1 | Số người ở (tính dịch vụ theo người) |
| terms | TEXT | NULLABLE | Điều khoản bổ sung |
| status | VARCHAR(20) | NOT NULL, DEFAULT `active` | ENUM: active/ended/terminated |
| terminated_at | DATE | NULLABLE | Ngày thanh lý thực tế |
| deposit_refund | DECIMAL(12,0) | NULLABLE | Tiền cọc hoàn lại khi thanh lý |
| termination_note | TEXT | NULLABLE | Lý do / khấu trừ |
| parent_contract_id | BIGINT | FK → contracts, NULLABLE | Hợp đồng gốc (nếu là gia hạn) |
| created_by | BIGINT | FK → users, NOT NULL | |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

> "Sắp hết hạn" **không lưu** trong `status`; tính động: `status = 'active' AND end_date <= CURDATE() + INTERVAL 30 DAY`.

**contract_tenants** — người đại diện & người ở cùng
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| contract_id | BIGINT | FK → contracts, NOT NULL, ON DELETE CASCADE | |
| tenant_id | BIGINT | FK → tenants, NOT NULL | |
| is_representative | BOOLEAN | DEFAULT FALSE | Người đứng tên hợp đồng (đúng 1 người/HĐ) |
| joined_at | DATE | NOT NULL | |
| left_at | DATE | NULLABLE | Rời phòng trước khi HĐ kết thúc |

UNIQUE: `uq_contract_tenants_contract_tenant (contract_id, tenant_id)`

---

### Billing Feature (UC4)

**utility_prices** — lịch sử đơn giá điện / nước
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| type | VARCHAR(20) | NOT NULL | ENUM: electric/water |
| pricing_method | VARCHAR(20) | NOT NULL | ENUM: per_unit (điện, kWh) / per_room (nước, 15.000 đ/phòng/tháng); per_person dùng cho lịch sử |
| unit_price | DECIMAL(12,0) | NOT NULL | |
| effective_from | DATE | NOT NULL | Áp dụng từ ngày |
| note | VARCHAR(255) | NULLABLE | |
| created_by | BIGINT | FK → users, NOT NULL | |
| created_at | DATETIME | AUTO | |

UNIQUE: `uq_utility_prices_type_effective (type, effective_from)` — giá hiện hành = bản ghi có `effective_from` lớn nhất ≤ ngày lập hóa đơn.

**services** — dịch vụ cố định (wifi, rác, gửi xe, máy giặt…)
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| name | VARCHAR(100) | NOT NULL, UNIQUE | |
| unit_type | VARCHAR(20) | NOT NULL | ENUM: per_room/per_person/per_vehicle/per_unit |
| unit_price | DECIMAL(12,0) | NOT NULL | Giá mặc định |
| description | VARCHAR(255) | NULLABLE | |
| is_active | BOOLEAN | DEFAULT TRUE | |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

**contract_services** — dịch vụ áp dụng cho từng hợp đồng
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| contract_id | BIGINT | FK → contracts, NOT NULL, ON DELETE CASCADE | |
| service_id | BIGINT | FK → services, NOT NULL | |
| quantity | INT | NOT NULL, DEFAULT 1 | Số người / số xe… |
| unit_price | DECIMAL(12,0) | NULLABLE | Giá riêng; NULL = dùng `services.unit_price` |

UNIQUE: `uq_contract_services_contract_service (contract_id, service_id)`

**meter_readings** — chỉ số điện theo phòng – kỳ
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| room_id | BIGINT | FK → rooms, NOT NULL | |
| contract_id | BIGINT | FK → contracts, NOT NULL | Hợp đồng tại thời điểm ghi |
| period | CHAR(7) | NOT NULL | `YYYY-MM` |
| electric_old | INT | NOT NULL | Lấy từ kỳ trước / `contracts.electric_start_reading` |
| electric_new | INT | NOT NULL, CHECK ≥ electric_old | |
| water_old | INT | NOT NULL | |
| water_new | INT | NOT NULL, CHECK ≥ water_old | |
| reading_date | DATE | NOT NULL | |
| recorded_by | BIGINT | FK → users, NOT NULL | |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

UNIQUE: `uq_meter_readings_room_period (room_id, period)`

**invoices**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| code | VARCHAR(30) | NOT NULL, UNIQUE | `HDN-2026-12-P101` |
| contract_id | BIGINT | FK → contracts, NOT NULL | |
| room_id | BIGINT | FK → rooms, NOT NULL | Denormalized để lọc nhanh |
| meter_reading_id | BIGINT | FK → meter_readings, NULLABLE | |
| period | CHAR(7) | NOT NULL | Kỳ hóa đơn `YYYY-MM` |
| type | VARCHAR(20) | NOT NULL, DEFAULT `monthly` | ENUM: monthly/settlement (quyết toán khi thanh lý) |
| subtotal | DECIMAL(12,0) | NOT NULL, DEFAULT 0 | Tổng các dòng dương |
| discount_amount | DECIMAL(12,0) | NOT NULL, DEFAULT 0 | Tổng giảm trừ |
| total_amount | DECIMAL(12,0) | NOT NULL, DEFAULT 0 | = subtotal − discount_amount |
| paid_amount | DECIMAL(12,0) | NOT NULL, DEFAULT 0 | Cập nhật khi ghi `payments` |
| status | VARCHAR(20) | NOT NULL, DEFAULT `draft` | ENUM: draft/unpaid/partially_paid/paid/overdue/cancelled |
| issued_at | DATETIME | NULLABLE | Thời điểm phát hành |
| due_date | DATE | NULLABLE | Hạn thanh toán |
| note | TEXT | NULLABLE | |
| cancel_reason | VARCHAR(255) | NULLABLE | |
| created_by | BIGINT | FK → users, NOT NULL | |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |
| active_flag | TINYINT | GENERATED: `IF(status <> 'cancelled', 1, NULL)` STORED | Phục vụ unique |

UNIQUE: `uq_invoices_contract_period_type (contract_id, period, type, active_flag)` — đảm bảo **1 hóa đơn hợp lệ / hợp đồng / kỳ**, nhưng vẫn cho phép hủy và lập lại (bản ghi `cancelled` có `active_flag = NULL`).

**invoice_items** — *Snapshot data, không phụ thuộc giá hiện tại*
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| invoice_id | BIGINT | FK → invoices, NOT NULL, ON DELETE CASCADE | |
| item_type | VARCHAR(20) | NOT NULL | ENUM: rent/electric/water/service/extra/discount |
| service_id | BIGINT | FK → services, NULLABLE | Khi `item_type = service` |
| description | VARCHAR(255) | NOT NULL | "Tiền điện (1250 → 1340)" |
| old_reading | INT | NULLABLE | Snapshot (điện/nước) |
| new_reading | INT | NULLABLE | Snapshot |
| quantity | DECIMAL(10,2) | NOT NULL, DEFAULT 1 | kWh, số phòng, số người, số ngày/tháng… |
| unit_price | DECIMAL(12,0) | NOT NULL | Snapshot đơn giá |
| amount | DECIMAL(12,0) | NOT NULL | = quantity × unit_price (làm tròn); dòng `discount` lưu số dương |
| sort_order | INT | DEFAULT 0 | |

**payments**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| invoice_id | BIGINT | FK → invoices, NOT NULL | |
| amount | DECIMAL(12,0) | NOT NULL, CHECK > 0 | |
| method | VARCHAR(20) | NOT NULL | ENUM: cash/bank_transfer |
| paid_at | DATETIME | NOT NULL | |
| reference_code | VARCHAR(100) | NULLABLE | Mã giao dịch ngân hàng |
| proof_url | VARCHAR(500) | NULLABLE | Ảnh minh chứng |
| note | VARCHAR(255) | NULLABLE | |
| recorded_by | BIGINT | FK → users, NOT NULL | Admin xác nhận |
| created_at | DATETIME | AUTO | |

---

### AI Chatbot Feature (UC5)

**knowledge_base** — ngữ cảnh cho chatbot (RAG)
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| category | VARCHAR(30) | NOT NULL | ENUM: faq/house_rule/pricing/location/procedure/general |
| title | VARCHAR(255) | NOT NULL | Câu hỏi / tiêu đề |
| content | TEXT | NOT NULL | Câu trả lời / nội dung |
| keywords | VARCHAR(500) | NULLABLE | Từ khóa hỗ trợ tìm kiếm |
| is_active | BOOLEAN | DEFAULT TRUE | |
| created_by | BIGINT | FK → users, NULLABLE | |
| created_at | DATETIME | AUTO | |
| updated_at | DATETIME | AUTO | |

FULLTEXT: `ft_knowledge_base (title, content, keywords) WITH PARSER ngram`

**chat_sessions**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| session_key | CHAR(36) | NOT NULL, UNIQUE | UUID lưu ở client (guest) |
| user_id | BIGINT | FK → users, NULLABLE, ON DELETE SET NULL | NULL = khách vãng lai |
| ip_address | VARCHAR(45) | NULLABLE | Rate limit / thống kê |
| started_at | DATETIME | AUTO | |
| last_message_at | DATETIME | NULLABLE | |

**chat_messages**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| session_id | BIGINT | FK → chat_sessions, NOT NULL, ON DELETE CASCADE | |
| role | VARCHAR(20) | NOT NULL | ENUM: user/assistant/tool |
| content | TEXT | NOT NULL | |
| metadata | JSON | NULLABLE | `{ "intent", "function_calls", "suggested_room_ids", "kb_ids" }` |
| prompt_tokens | INT | NULLABLE | |
| completion_tokens | INT | NULLABLE | |
| latency_ms | INT | NULLABLE | |
| is_flagged | BOOLEAN | DEFAULT FALSE | Admin đánh dấu trả lời chưa tốt |
| created_at | DATETIME | AUTO | |

---

### System Feature

**notifications**
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGINT | PK, AUTO_INCREMENT | |
| user_id | BIGINT | FK → users, NOT NULL, ON DELETE CASCADE | Người nhận |
| type | VARCHAR(50) | NOT NULL | `rental_request_created`, `rental_request_updated`, `invoice_issued`, `contract_expiring`… |
| title | VARCHAR(255) | NOT NULL | |
| content | TEXT | NULLABLE | |
| link | VARCHAR(500) | NULLABLE | Đường dẫn FE |
| is_read | BOOLEAN | DEFAULT FALSE | |
| created_at | DATETIME | AUTO | |

**settings** — cấu hình chung dạng key–value
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| key | VARCHAR(100) | PK | |
| value | TEXT | NULLABLE | |
| description | VARCHAR(255) | NULLABLE | |
| updated_at | DATETIME | AUTO | |

Key mẫu: `house_name`, `house_address`, `owner_phone`, `owner_zalo`, `gate_close_time`, `bank_bin`, `bank_account_no`, `bank_account_name` (VietQR), `contract_expiring_days` (30), `chatbot_system_prompt`.

---

## ERD Diagram

```mermaid
erDiagram
    roles ||--o{ users : has
    users ||--o{ refresh_tokens : has
    users ||--o{ password_reset_tokens : has
    users |o--o| tenants : "linked profile"
    users ||--o{ rental_requests : sends
    users ||--o{ notifications : receives
    users |o--o{ chat_sessions : opens

    rooms ||--o{ room_images : has
    rooms ||--o{ room_amenities : has
    amenities ||--o{ room_amenities : in
    rooms ||--o{ rental_requests : receives
    rooms ||--o{ contracts : has
    rooms ||--o{ meter_readings : has
    rooms ||--o{ invoices : billed

    rental_requests |o--o| contracts : "converted to"
    contracts |o--o{ contracts : "renewed from"
    contracts ||--o{ contract_tenants : includes
    tenants ||--o{ contract_tenants : joins
    contracts ||--o{ contract_services : uses
    services ||--o{ contract_services : in
    services |o--o{ invoice_items : billed
    contracts ||--o{ meter_readings : records
    contracts ||--o{ invoices : generates
    meter_readings |o--o| invoices : "used by"
    invoices ||--o{ invoice_items : contains
    invoices ||--o{ payments : "paid by"

    chat_sessions ||--o{ chat_messages : contains
```

---

## Key Relationships

| Relationship | Type | Notes |
|--------------|------|-------|
| roles → users | 1:N | RBAC: `admin`, `customer` |
| users → refresh_tokens | 1:N | Multi-device support |
| users ↔ tenants | 1:0..1 | Hồ sơ khách thuê có thể tạo trước, liên kết tài khoản sau |
| rooms ↔ amenities | N:N | qua `room_amenities` |
| rental_requests → contracts | 1:0..1 | `contracts.rental_request_id` UNIQUE |
| rooms → contracts | 1:N | ⚠️ Tối đa **1** hợp đồng `active` / phòng (enforce ở service, xem Business Rules) |
| contracts ↔ tenants | N:N | qua `contract_tenants`, đúng 1 `is_representative` |
| contracts → contracts | 1:N | Self-ref gia hạn (`parent_contract_id`) |
| contracts → invoices | 1:N | 1 hóa đơn hợp lệ / kỳ / loại (unique + `active_flag`) |
| rooms → meter_readings | 1:N | 1 bản ghi / phòng / kỳ |
| invoices → invoice_items | 1:N | **Snapshot** đơn giá, chỉ số |
| invoices → payments | 1:N | Thanh toán nhiều lần; `paid_amount` = Σ payments |
| chat_sessions → chat_messages | 1:N | Session có thể không có user (guest) |

---

## Status Enums & Transitions

| Entity | Values | Allowed transitions |
|--------|--------|---------------------|
| rooms.status | `available`, `reserved`, `occupied`, `maintenance` | available ↔ reserved, available/reserved → occupied (tạo HĐ), occupied → available (thanh lý), available ↔ maintenance |
| rental_requests.status | `pending`, `scheduled`, `approved`, `rejected`, `cancelled`, `converted` | pending → scheduled → approved → converted; pending/scheduled → rejected (admin) / cancelled (customer); approved → rejected |
| contracts.status | `active`, `ended`, `terminated` | active → ended (hết hạn / gia hạn sang HĐ mới), active → terminated (thanh lý trước hạn) |
| invoices.status | `draft`, `unpaid`, `partially_paid`, `paid`, `overdue`, `cancelled` | draft → unpaid (phát hành); unpaid/overdue → partially_paid → paid; unpaid/partially_paid → overdue (cron); draft/unpaid → cancelled |

---

## Business Rules (DB-level)

| Mã | Rule | Enforce bằng |
|----|------|--------------|
| BR-02 | 1 phòng chỉ có tối đa 1 hợp đồng `active` | Service + transaction `SELECT ... FOR UPDATE` trên `rooms` khi tạo HĐ |
| BR-03 | Không xóa cứng phòng/khách thuê đã có HĐ/hóa đơn | FK `ON DELETE RESTRICT` + soft delete `is_active` |
| BR-04 | 1 khách không có quá 1 yêu cầu mở cho cùng phòng | Service check `status IN ('pending','scheduled','approved')` |
| BR-05 | `end_date > start_date`, `occupants ≤ rooms.max_occupants` | CHECK + service validate |
| BR-07 | 1 hóa đơn hợp lệ / hợp đồng / kỳ | UNIQUE `(contract_id, period, type, active_flag)` |
| BR-08 | Σ payments ≤ total_amount | Service trong transaction, lock `invoices` row |
| BR-10 | Hóa đơn cũ không đổi khi giá thay đổi | Snapshot vào `invoice_items` |
| — | Chỉ số mới ≥ chỉ số cũ | CHECK trên `meter_readings` |
| — | Hóa đơn đã phát hành không sửa dòng | Service: chỉ cho sửa khi `status = 'draft'`; muốn sửa → hủy & lập lại |

### Invoice generation (UC4)

Khi sinh hóa đơn tháng cho hợp đồng `C`, kỳ `P` (trong 1 transaction):

| item_type | quantity | unit_price |
|-----------|----------|------------|
| `rent` | 1 (hoặc `số ngày ở / số ngày trong tháng` nếu tháng lẻ) | `contracts.monthly_rent` |
| `electric` | `electric_new − electric_old` | `utility_prices` (electric) hiệu lực tại ngày lập |
| `water` | 1 phòng mỗi kỳ tháng | `utility_prices` (water, per_room), 15.000 đồng |
| `service` | `contract_services.quantity` | `COALESCE(contract_services.unit_price, services.unit_price)` |
| `extra` | Admin nhập | Admin nhập |
| `discount` | Admin nhập | Admin nhập (giá trị dương, trừ vào tổng) |

```
subtotal        = Σ amount (item_type ≠ discount)
discount_amount = Σ amount (item_type = discount)
total_amount    = subtotal − discount_amount
```

### Payment recording

```
INSERT payments → invoices.paid_amount += amount
status = paid            nếu paid_amount = total_amount
       = partially_paid  nếu 0 < paid_amount < total_amount
```

---

## Conventions

- **Primary Key**: Auto-increment BIGINT (`id`); riêng `room_amenities` dùng composite PK, `settings` dùng `key`
- **Soft Delete**: `is_active` (users, rooms, tenants, services, amenities, knowledge_base), `is_revoked` (tokens), `status = 'cancelled'` (invoices)
- **Timestamps**: `created_at`, `updated_at` (TypeORM auto-managed)
- **Enums**: Stored as `VARCHAR` strings, định nghĩa TypeScript enum ở `common/enums`
- **Ngày lịch**: Cột `DATE` được đọc nguyên chuỗi bằng `dateStrings: ['DATE']` trong Nest và CLI, tránh lệch ngày khi host chạy UTC. Cột `DATETIME` vẫn giữ kiểu thời điểm hiện hành.
- **Money**: `DECIMAL(12,0)` VNĐ — map sang `number` qua transformer, không dùng `FLOAT`
- **Snapshot**: dữ liệu tài chính (`contracts.monthly_rent`, `invoice_items.*`) và thông tin liên hệ (`rental_requests.full_name/phone`) lưu bản sao, không join ngược
- **Token Storage**: Always hashed (`token_hash`), never plain text
- **Sensitive files**: ảnh CCCD lưu thư mục private, chỉ trả qua API có xác thực (admin hoặc chính chủ)
- **FK delete policy**: mặc định `RESTRICT`; `CASCADE` chỉ cho bảng con thuần túy (images, items, junction, messages, tokens)

---

## Indexes

```sql
-- Auth
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);

-- Rooms (trang tìm kiếm & chatbot searchRooms)
CREATE INDEX idx_rooms_status_visible ON rooms(status, is_visible, is_active);
CREATE INDEX idx_rooms_price ON rooms(price);
CREATE INDEX idx_rooms_area ON rooms(area);
CREATE INDEX idx_room_images_room_id ON room_images(room_id, sort_order);
CREATE INDEX idx_room_amenities_amenity_id ON room_amenities(amenity_id);

-- Rental requests
CREATE INDEX idx_rental_requests_user_id ON rental_requests(user_id);
CREATE INDEX idx_rental_requests_room_status ON rental_requests(room_id, status);
CREATE INDEX idx_rental_requests_status_created ON rental_requests(status, created_at);

-- Tenants & contracts
CREATE INDEX idx_tenants_phone ON tenants(phone);
CREATE INDEX idx_contracts_room_status ON contracts(room_id, status);
CREATE INDEX idx_contracts_status_end_date ON contracts(status, end_date);   -- cảnh báo sắp hết hạn
CREATE INDEX idx_contract_tenants_tenant_id ON contract_tenants(tenant_id);

-- Billing
CREATE INDEX idx_utility_prices_type_effective ON utility_prices(type, effective_from);
CREATE INDEX idx_meter_readings_period ON meter_readings(period);
CREATE INDEX idx_invoices_period_status ON invoices(period, status);
CREATE INDEX idx_invoices_status_due_date ON invoices(status, due_date);     -- công nợ / cron overdue
CREATE INDEX idx_invoices_room_id ON invoices(room_id);
CREATE INDEX idx_payments_invoice_id ON payments(invoice_id);
CREATE INDEX idx_payments_paid_at ON payments(paid_at);                      -- báo cáo doanh thu

-- Chatbot
CREATE FULLTEXT INDEX ft_knowledge_base ON knowledge_base(title, content, keywords) WITH PARSER ngram;
CREATE INDEX idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX idx_chat_messages_session_created ON chat_messages(session_id, created_at);
CREATE INDEX idx_chat_messages_flagged ON chat_messages(is_flagged);

-- System
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read, created_at);
```

---

## Migration Rules

- **Format**: `[timestamp]_[description].ts` (e.g., `1699999999999_create_rooms_table.ts`)
- **Reversible**: Always implement both `up()` and `down()` methods
- **No data loss**: Rollback must preserve data integrity
- **Order**: roles → users → tokens → amenities → rooms → room_* → rental_requests → tenants → contracts → contract_* → utility_prices/services → meter_readings → invoices → invoice_items → payments → knowledge_base → chat_* → notifications → settings
- **Never** dùng `synchronize: true` ở môi trường production

---

## Seed Data (PI 4.2)

| Bảng | Số lượng | Ghi chú |
|------|----------|---------|
| roles | 2 | admin, customer |
| users | 1 admin + ≥ 20 customer | Mật khẩu mặc định ghi trong README |
| amenities | ~10 | Điều hòa, nóng lạnh, gác xép, WC riêng, ban công, tủ lạnh, máy giặt, wifi… |
| rooms | 10 | Đủ 4 trạng thái, giá 1.2–3 triệu |
| services | 4–5 | Wifi, rác, gửi xe, máy giặt chung |
| utility_prices | 2+ | Điện 3.500đ/kWh, nước 15.000đ/phòng/tháng |
| tenants | 20 | |
| contracts | 20 | Gồm active, ended, terminated, sắp hết hạn |
| meter_readings | theo kỳ | 2–3 tháng gần nhất cho phòng đang thuê |
| invoices | ≥ 20 | Đủ trạng thái draft/unpaid/partially_paid/paid/overdue |
| payments | tương ứng | |
| rental_requests | ~10 | Đủ trạng thái |
| knowledge_base | ≥ 15 | FAQ, nội quy, giá DV, vị trí, thủ tục |
| settings | đủ key | Thông tin nhà trọ 826, tài khoản ngân hàng |

---

## TypeORM Notes

```typescript
// Example: invoices entity
@Entity('invoices')
@Unique('uq_invoices_contract_period_type', ['contract', 'period', 'type', 'activeFlag'])
export class Invoice {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @ManyToOne(() => Contract, (contract) => contract.invoices, { nullable: false })
  @JoinColumn({ name: 'contract_id' })
  contract: Contract;

  @Column({ type: 'char', length: 7 })
  period: string; // 'YYYY-MM'

  @Column({ type: 'varchar', length: 20, default: InvoiceStatus.DRAFT })
  status: InvoiceStatus;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 0, default: 0, transformer: decimalTransformer })
  totalAmount: number;

  @Column({
    name: 'active_flag',
    type: 'tinyint',
    nullable: true,
    asExpression: "IF(status <> 'cancelled', 1, NULL)",
    generatedType: 'STORED',
    insert: false,
    update: false,
  })
  activeFlag: number | null;

  @OneToMany(() => InvoiceItem, (item) => item.invoice, { cascade: ['insert'] })
  items: InvoiceItem[];

  @OneToMany(() => Payment, (payment) => payment.invoice)
  payments: Payment[];
}

// common/transformers/decimal.transformer.ts
export const decimalTransformer = {
  to: (value: number) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};
```

**Best Practices**:
- Dùng `dataSource.transaction()` cho: tạo hợp đồng (insert contract + contract_tenants + contract_services + update room status), thanh lý, sinh hóa đơn, ghi thanh toán
- Lock pessimistic (`lock: { mode: 'pessimistic_write' }`) trên `rooms` khi tạo HĐ và trên `invoices` khi ghi thanh toán
- Enable cascade cho `invoice → invoice_items`, `room → room_images`
- Use eager loading sparingly (performance impact); dùng QueryBuilder cho trang tìm kiếm phòng
- Cron jobs (`@nestjs/schedule`): hằng ngày cập nhật `invoices.status = 'overdue'`, tạo notification HĐ sắp hết hạn, dọn `refresh_tokens` hết hạn/thu hồi

---

## Refresh Token Use Cases

| Action | Implementation |
|--------|----------------|
| Login | Create new `refresh_tokens` record |
| Refresh | Find by `token_hash`, validate `expires_at` & `is_revoked`, rotate (revoke cũ, tạo mới) |
| Logout | Set `is_revoked = true` for current token |
| Logout all | Set `is_revoked = true` WHERE `user_id = ?` |
| View sessions | List WHERE `is_revoked = false AND expires_at > NOW()` |
| Đổi / reset mật khẩu | Revoke toàn bộ token của user |

| Đổi / reset mật khẩu | Revoke toàn bộ token của user |
## Thiết kế dữ liệu tuần 4 ngày 11/12/2026

Nguồn hiện hành: report/weekly/TUAN_4_THIET_KE_KIEN_TRUC_VA_CSDL.md, TK-01..06. Từ điển metadata đầy đủ tại share-docs/DATABASE_DICTIONARY_WEEK4.md. CSDL vẫn có 24 bảng nghiệp vụ; bốn bảng và các trạng thái/cột mới trong thiết kế đích chưa được migration.

Ngày kết thúc hợp đồng tính bao gồm, gia hạn bắt đầu ngày kế tiếp; kế hoạch gia hạn chưa kích hoạt không kết thúc hợp đồng cũ. Quyết toán theo ngày giao kỳ và chỉ số bàn giao. Nước 15.000 đồng/phòng/tháng, khi đổi khách phân bổ theo ngày có khách, tổng không vượt/lệch 15.000; chốt sau cuối kỳ, khoản chờ chốt được ghi rõ. Giá điện cuối đoạn tiêu thụ là quy ước mô phỏng, cần snapshot.

Đã triển khai tuần 4: cancel invoice dùng transaction và pessimistic_write như thu tiền, chỉ draft/unpaid với paidAmount=0; lý do sau trim không rỗng, nếu rỗng SYS_002 (400), nếu đã thu/trạng thái sai INV_005 (400). Chưa triển khai settlement-preview, settlements hoặc room-month-charges/finalize; không gọi các API thiết kế này từ UI thật.


## Schema tuần 7 đợt 1

Migration 1796992000000_reservation_ownership thêm rental_requests.open_flag (generated STORED: 1 cho pending/scheduled/approved, NULL cho trạng thái khác), UNIQUE uq_request_open(user_id, room_id, open_flag). rooms thêm reserved_request_id BIGINT NULL, reservation_note VARCHAR(500) NULL và FK fk_room_reserved_request → rental_requests.id, ON DELETE RESTRICT. Cả hai bảng vẫn giữ tên/khóa chính cũ; không thêm bảng, tổng vẫn 24 bảng nghiệp vụ + 2 kỹ thuật.

Migration từ chối nếu đã có yêu cầu mở trùng; không xóa dữ liệu để vượt ràng buộc. Phòng giữ chỗ cũ không tự suy ra owner. Quỹ nước, meter_events và financial_events trong thiết kế đích chưa được migration này tạo. Metadata tuần 4/6 là ảnh chụp lịch sử; schema tuần 7 chỉ đã áp dụng trên DB thử riêng, chưa áp dụng hosting. Preflight và trình tự nâng cấp: deploy/WEEK7_UPGRADE.md.


## Schema tuần 7 đợt 2

Migration 1796993000000_planned_renewal: contracts.electric_start_reading INT NULL DEFAULT 0; active_room_id BIGINT generated IF(status='active',room_id,NULL), UNIQUE uq_contract_active_room; UNIQUE uq_contract_successor(parent_contract_id). Trạng thái planned đã triển khai. Chỉ số NULL nghĩa chưa có bàn giao, không phải 0.

meter_events: id BIGINT PK tự tăng; room_id BIGINT NOT NULL FK rooms; contract_id BIGINT nullable FK contracts; reading_at DATETIME NOT NULL; reading_value DECIMAL(12,2) NOT NULL CHECK >=0; event_type VARCHAR(20) NOT NULL; recorded_by BIGINT NOT NULL FK users; created_at DATETIME NOT NULL. UNIQUE(room_id,reading_at), INDEX(contract_id,reading_at); ba FK ON DELETE RESTRICT. API kích hoạt hiện chỉ nhận số nguyên kWh để khớp công tơ/contract hiện có. Entity đặt tại contract/entities vì luồng kích hoạt đang ghi; Billing có thể đọc mốc khi tích hợp tính điện tiếp theo, không thêm import BillingModule vào ContractModule.

Tổng hiện tại trên DB thử: 25 bảng nghiệp vụ + 2 kỹ thuật. room_month_charges, room_month_allocations, financial_events và closing/deposit_received vẫn thiết kế chưa triển khai. Không backfill mốc giả từ các dữ liệu thiếu. down chặn khi có planned/chỉ số NULL/meter_events để giữ dữ liệu nghiệp vụ. Chưa áp dụng hosting.


## Schema tuần 7 đợt 3

Migration 1797070000000_room_month_water thêm hai bảng, hiện 27 bảng nghiệp vụ + 2 kỹ thuật trên schema thử riêng.

room_month_charges: id BIGINT PK tự tăng; room_id BIGINT FK rooms; period CHAR(7); total_amount DECIMAL(12,0) CHECK >=0; status VARCHAR(20) default finalized; version CHAR(64) hash nội dung xem trước; finalized_at DATETIME nullable; created_by BIGINT FK users. UNIQUE(room_id,period). Bản xem trước draft chỉ tính toán, không ghi DB; finalize ghi total_amount=15000 khi có ngày ở.

room_month_allocations: id BIGINT PK tự tăng; charge_id FK room_month_charges; contract_id FK contracts; occupied_days INT CHECK >0; amount DECIMAL(12,0) CHECK >=0; segment_start/segment_end DATE; electric_old/electric_new INT CHECK new>=old và old>=0; invoice_item_id nullable UNIQUE FK invoice_items. UNIQUE(charge_id,contract_id). Tất cả FK ON DELETE RESTRICT. Tổng allocation=15000 kiểm ở service trước ghi, không dùng CHECK liên bảng.

Snapshot đoạn sử dụng và chỉ số điện bổ sung để hóa đơn lập lại không lấy mốc mới. Hủy hóa đơn giải phóng invoice_item_id trong cùng transaction; invoice_items đã hủy giữ nguyên. Khóa phòng trước chốt/sinh hóa đơn; chặn sửa ngày ở/mốc điện trong kỳ chốt. down từ chối nếu đã có quỹ để tránh xóa dữ liệu tài chính. Chưa có financial_events/charge_key/closing/deposit_received; không coi đây là quyết toán cọc hoàn chỉnh.


## Schema tuần 7 đợt 4 — 12/12/2026

Migration DepositSettlement1797071000000 thêm một bảng: hiện 28 bảng nghiệp vụ + 2 kỹ thuật trên schema thử, chưa hosting.

- contracts.deposit_received DECIMAL(12,0) NOT NULL DEFAULT 0 CHECK >=0: tổng cọc đã ghi nhận, không suy từ deposit. Trạng thái mới closing giữ nghĩa vụ tài chính sau trả phòng; terminated sau quyết toán mới. deposit_refund là tổng hoàn đã ghi khi chốt. Hồ sơ terminated cũ không chứng minh đã có sổ mới.
- invoice_items.charge_key VARCHAR(150) NULL lưu nguồn khoản; active_charge_key cùng kiểu, UNIQUE uq_active_charge_key. Khoản mới theo contract/period/type/service hoặc water:allocationId. Hủy chỉ xóa active_charge_key và liên kết allocation, không xóa charge_key/items; dữ liệu cũ để NULL.
- financial_events: id BIGINT PK; contract_id NOT NULL FK; invoice_id/payment_id nullable FK (payment_id UNIQUE); event_kind VARCHAR(32); amount DECIMAL(12,0) CHECK >=0; balance_before/balance_after DECIMAL(12,0), after CHECK >=0; idempotency_key VARCHAR(64); request_hash CHAR(64); reference VARCHAR(100) NULL; note VARCHAR(500); actor_id FK users; response_json JSON; created_at DATETIME. UNIQUE(contract_id,idempotency_key). Tất cả FK ON DELETE RESTRICT. Loại sự kiện: deposit_received, checkout (amount=0), deposit_applied, settlement_confirmed (amount=tiền hoàn).

Số dư cọc đọc từ sự kiện = nhận − bù nợ − hoàn. Payment method mới deposit chỉ ghi qua nghiệp vụ bù nợ, không nhận qua endpoint thu tiền thường. Chưa có bút toán reversal; không xóa/sửa sổ cọc qua API. down từ chối khi đã có sự kiện, cọc thực nhận, closing hoặc charge_key. Không backfill tiền/khóa khoản lịch sử. Cần nâng cả bốn migration tuần 7 trước triển khai.


## Schema tuần 7 đợt 5

PaymentReversal1797150000000 thêm payments.reversed_at DATETIME NULL và reversal_reason VARCHAR(500) NULL. Không đổi số tiền gốc hoặc xóa phiếu/minh chứng; dữ liệu cũ NULL. down chặn nếu có reversed_at. Không thêm bảng, giữ 28 nghiệp vụ + 2 kỹ thuật.

financial_events thêm loại payment_reversed: amount là khoản thu gốc, balance_before/after là paidAmount hóa đơn trước/sau (khác nhóm cọc); liên kết payment_id UNIQUE/invoice_id, actor_id, note, idempotency_key và request_hash. Tổng cọc chỉ tính deposit_received/deposit_applied/settlement_confirmed, không cộng/trừ payment_reversed. Reporting payments phải lọc reversed_at IS NULL; sửa ghi nhầm làm giảm doanh thu tháng paid_at gốc. Chưa hỗ trợ đảo bù cọc hoặc hoàn tiền đã quyết toán.


## Schema tuần 7 đợt 6

InvoiceReplacement1797151000000 thêm invoices.replaces_invoice_id BIGINT NULL UNIQUE (uq_invoice_replacement), FK fk_invoice_replacement tới invoices.id ON DELETE RESTRICT. Khi sinh monthly mới, tham chiếu bản monthly hủy gần nhất cùng contract/period dưới khóa; một predecessor có tối đa một successor trực tiếp. Không backfill lịch sử. down chặn nếu có liên kết; giữ 28 bảng nghiệp vụ + 2 kỹ thuật. Các khóa khoản/phân bổ và active_flag vẫn giữ nguyên để chống nhiều khoản hoạt động.


## Schema tuần 7 đợt 7

DepositReversal1797152000000 thêm financial_events.reverses_event_id BIGINT NULL, UNIQUE uq_financial_reversal và FK fk_financial_reversal tự tham chiếu ON DELETE RESTRICT. Mỗi giao dịch gốc tối đa một lần đảo; không backfill lịch sử, down chặn khi có liên kết. Không thêm bảng.

Loại deposit_receipt_reversed trừ cọc nhận hợp lệ; deposit_application_reversed trừ bù nợ hợp lệ và cộng cọc còn giữ. balance_before/after của hai loại là số dư cọc trước/sau. Sự kiện đảo bù dùng invoice_id, reverses_event_id tới sự kiện gốc; payment_id để NULL vì Payment gốc đã liên kết UNIQUE với deposit_applied. Payment gốc được đánh dấu reversed_at/reversal_reason, không xóa. contracts.deposit_received bằng nhận hợp lệ sau đảo. Khóa phòng/hợp đồng/hóa đơn/phiếu và idempotency bảo vệ cập nhật đồng thời.

Bổ sung 18/12/2026: financial_events.event_kind nhận room_month_corrected để lưu nhật ký điều chỉnh điện bàn giao trong room_month_allocations. amount=0, balance_before=balance_after; response_json lưu chargeId, boundaryDate, before/after và version mới. Không phải giao dịch cọc. Không thêm bảng/migration. Các snapshot invoice_items cũ giữ nguyên.

## Bổ sung schema thu tiền chống gửi lặp — 23/12/2026

Migration PaymentIdempotency1798040000000 thêm payments.idempotency_key VARCHAR(36) NULL và request_hash CHAR(64) NULL; unique uq_payments_invoice_idempotency(invoice_id,idempotency_key). Dữ liệu cũ giữ NULL, không sửa tiền và không backfill. Hash chỉ đối chiếu nội dung yêu cầu, không chứa thông tin đăng nhập. Nâng schema trước backend. Down từ chối khi đã có phiếu có khóa để giữ lịch sử chống gửi lặp. Nếu quay lại backend cũ, không xóa hai cột; backend cũ không bảo vệ retry nên phải dừng thao tác ghi thu trong lúc xử lý.
