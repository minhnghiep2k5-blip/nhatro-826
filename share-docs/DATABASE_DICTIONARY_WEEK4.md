# Từ điển CSDL hiện hành tuần 4

Trích metadata MySQL cục bộ ngày 11/12/2026. Chỉ có cấu trúc, không chứa hồ sơ khách, mật khẩu hoặc token. 24 bảng nghiệp vụ; migrations và typeorm_metadata là bảng kỹ thuật. Đây là hiện trạng, không bao gồm các bảng đề xuất trong thiết kế tuần 4.

## amenities

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| name | varchar(100) | NO | UNI  |
| icon | varchar(50) | YES |   |
| is_active | tinyint(1) | NO |   |

Chỉ mục: name (name) UNIQUE; PRIMARY (id) UNIQUE.


## chat_messages

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| session_id | bigint | NO | MUL  |
| role | varchar(20) | NO |   |
| content | text | NO |   |
| metadata | json | YES |   |
| prompt_tokens | int | YES |   |
| completion_tokens | int | YES |   |
| latency_ms | int | YES |   |
| is_flagged | tinyint(1) | NO | MUL  |
| created_at | datetime | NO |  DEFAULT_GENERATED |

Chỉ mục: idx_chat_messages_flagged (is_flagged); idx_chat_messages_session_created (session_id,created_at); PRIMARY (id) UNIQUE.

- session_id → chat_sessions.id (fk_chat_messages_session_id).

## chat_sessions

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| session_key | char(36) | NO | UNI  |
| user_id | bigint | YES | MUL  |
| ip_address | varchar(45) | YES |   |
| started_at | datetime | NO |  DEFAULT_GENERATED |
| last_message_at | datetime | YES |   |

Chỉ mục: idx_chat_sessions_user_id (user_id); PRIMARY (id) UNIQUE; session_key (session_key) UNIQUE.

- user_id → users.id (fk_chat_sessions_user_id).

## contract_services

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| contract_id | bigint | NO | MUL  |
| service_id | bigint | NO | MUL  |
| quantity | int | NO |   |
| unit_price | decimal(12,0) | YES |   |

Chỉ mục: fk_contract_services_service_id (service_id); PRIMARY (id) UNIQUE; uq_contract_services_contract_service (contract_id,service_id) UNIQUE.

- contract_id → contracts.id (fk_contract_services_contract_id).
- service_id → services.id (fk_contract_services_service_id).

## contract_tenants

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| contract_id | bigint | NO | MUL  |
| tenant_id | bigint | NO | MUL  |
| is_representative | tinyint(1) | NO |   |
| joined_at | date | NO |   |
| left_at | date | YES |   |

Chỉ mục: idx_contract_tenants_tenant_id (tenant_id); PRIMARY (id) UNIQUE; uq_contract_tenants_contract_tenant (contract_id,tenant_id) UNIQUE.

- contract_id → contracts.id (fk_contract_tenants_contract_id).
- tenant_id → tenants.id (fk_contract_tenants_tenant_id).

## contracts

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| code | varchar(30) | NO | UNI  |
| room_id | bigint | NO | MUL  |
| rental_request_id | bigint | YES | UNI  |
| start_date | date | NO |   |
| end_date | date | NO |   |
| monthly_rent | decimal(12,0) | NO |   |
| deposit | decimal(12,0) | NO |   |
| billing_day | tinyint | NO |   |
| payment_due_days | tinyint | NO |   |
| electric_start_reading | int | NO |   |
| water_start_reading | int | NO |   |
| occupants | tinyint | NO |   |
| terms | text | YES |   |
| status | varchar(20) | NO | MUL  |
| terminated_at | date | YES |   |
| deposit_refund | decimal(12,0) | YES |   |
| termination_note | text | YES |   |
| parent_contract_id | bigint | YES | MUL  |
| created_by | bigint | NO | MUL  |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: code (code) UNIQUE; fk_contracts_created_by (created_by); fk_contracts_parent_contract_id (parent_contract_id); idx_contracts_room_status (room_id,status); idx_contracts_status_end_date (status,end_date); PRIMARY (id) UNIQUE; rental_request_id (rental_request_id) UNIQUE.

- created_by → users.id (fk_contracts_created_by).
- parent_contract_id → contracts.id (fk_contracts_parent_contract_id).
- rental_request_id → rental_requests.id (fk_contracts_rental_request_id).
- room_id → rooms.id (fk_contracts_room_id).

## invoice_items

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| invoice_id | bigint | NO | MUL  |
| item_type | varchar(20) | NO |   |
| service_id | bigint | YES | MUL  |
| description | varchar(255) | NO |   |
| old_reading | int | YES |   |
| new_reading | int | YES |   |
| quantity | decimal(10,2) | NO |   |
| unit_price | decimal(12,0) | NO |   |
| amount | decimal(12,0) | NO |   |
| sort_order | int | NO |   |

Chỉ mục: fk_invoice_items_invoice_id (invoice_id); fk_invoice_items_service_id (service_id); PRIMARY (id) UNIQUE.

- invoice_id → invoices.id (fk_invoice_items_invoice_id).
- service_id → services.id (fk_invoice_items_service_id).

## invoices

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| code | varchar(30) | NO | UNI  |
| contract_id | bigint | NO | MUL  |
| room_id | bigint | NO | MUL  |
| meter_reading_id | bigint | YES | MUL  |
| period | char(7) | NO | MUL  |
| type | varchar(20) | NO |   |
| subtotal | decimal(12,0) | NO |   |
| discount_amount | decimal(12,0) | NO |   |
| total_amount | decimal(12,0) | NO |   |
| paid_amount | decimal(12,0) | NO |   |
| status | varchar(20) | NO | MUL  |
| issued_at | datetime | YES |   |
| due_date | date | YES |   |
| note | text | YES |   |
| cancel_reason | varchar(255) | YES |   |
| created_by | bigint | NO | MUL  |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |
| active_flag | tinyint | YES |  STORED GENERATED |

Chỉ mục: code (code) UNIQUE; fk_invoices_created_by (created_by); fk_invoices_meter_reading_id (meter_reading_id); idx_invoices_period_status (period,status); idx_invoices_room_id (room_id); idx_invoices_status_due_date (status,due_date); PRIMARY (id) UNIQUE; uq_invoices_contract_period_type (contract_id,period,type,active_flag) UNIQUE.

- contract_id → contracts.id (fk_invoices_contract_id).
- created_by → users.id (fk_invoices_created_by).
- meter_reading_id → meter_readings.id (fk_invoices_meter_reading_id).
- room_id → rooms.id (fk_invoices_room_id).

## knowledge_base

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| category | varchar(30) | NO |   |
| title | varchar(255) | NO | MUL  |
| content | text | NO |   |
| keywords | varchar(500) | YES |   |
| is_active | tinyint(1) | NO |   |
| created_by | bigint | YES | MUL  |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: fk_knowledge_base_created_by (created_by); ft_knowledge_base (title,content,keywords); PRIMARY (id) UNIQUE.

- created_by → users.id (fk_knowledge_base_created_by).

## meter_readings

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| room_id | bigint | NO | MUL  |
| contract_id | bigint | NO | MUL  |
| period | char(7) | NO | MUL  |
| electric_old | int | NO |   |
| electric_new | int | NO |   |
| water_old | int | NO |   |
| water_new | int | NO |   |
| reading_date | date | NO |   |
| recorded_by | bigint | NO | MUL  |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: fk_meter_readings_contract_id (contract_id); fk_meter_readings_recorded_by (recorded_by); idx_meter_readings_period (period); PRIMARY (id) UNIQUE; uq_meter_readings_room_period (room_id,period) UNIQUE.

- contract_id → contracts.id (fk_meter_readings_contract_id).
- recorded_by → users.id (fk_meter_readings_recorded_by).
- room_id → rooms.id (fk_meter_readings_room_id).

## notifications

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| user_id | bigint | NO | MUL  |
| type | varchar(50) | NO |   |
| title | varchar(255) | NO |   |
| content | text | YES |   |
| link | varchar(500) | YES |   |
| is_read | tinyint(1) | NO |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |

Chỉ mục: idx_notifications_user_read (user_id,is_read,created_at); PRIMARY (id) UNIQUE.

- user_id → users.id (fk_notifications_user_id).

## password_reset_tokens

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| user_id | bigint | NO | MUL  |
| token_hash | varchar(255) | NO | UNI  |
| expires_at | datetime | NO |   |
| used_at | datetime | YES |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |

Chỉ mục: fk_password_reset_tokens_user_id (user_id); PRIMARY (id) UNIQUE; token_hash (token_hash) UNIQUE.

- user_id → users.id (fk_password_reset_tokens_user_id).

## payments

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| invoice_id | bigint | NO | MUL  |
| amount | decimal(12,0) | NO |   |
| method | varchar(20) | NO |   |
| paid_at | datetime | NO | MUL  |
| reference_code | varchar(100) | YES |   |
| proof_url | varchar(500) | YES |   |
| note | varchar(255) | YES |   |
| recorded_by | bigint | NO | MUL  |
| created_at | datetime | NO |  DEFAULT_GENERATED |

Chỉ mục: fk_payments_recorded_by (recorded_by); idx_payments_invoice_id (invoice_id); idx_payments_paid_at (paid_at); PRIMARY (id) UNIQUE.

- invoice_id → invoices.id (fk_payments_invoice_id).
- recorded_by → users.id (fk_payments_recorded_by).

## refresh_tokens

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| user_id | bigint | NO | MUL  |
| token_hash | varchar(255) | NO | UNI  |
| device_name | varchar(100) | YES |   |
| ip_address | varchar(45) | YES |   |
| user_agent | varchar(255) | YES |   |
| expires_at | datetime | NO | MUL  |
| is_revoked | tinyint(1) | NO |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |

Chỉ mục: idx_refresh_tokens_expires_at (expires_at); idx_refresh_tokens_user_id (user_id); PRIMARY (id) UNIQUE; token_hash (token_hash) UNIQUE.

- user_id → users.id (fk_refresh_tokens_user_id).

## rental_requests

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| user_id | bigint | NO | MUL  |
| room_id | bigint | NO | MUL  |
| full_name | varchar(100) | NO |   |
| phone | varchar(20) | NO |   |
| expected_move_in_date | date | NO |   |
| occupants | tinyint | NO |   |
| lease_months | tinyint | YES |   |
| preferred_viewing_at | datetime | YES |   |
| scheduled_viewing_at | datetime | YES |   |
| note | text | YES |   |
| status | varchar(20) | NO | MUL  |
| reject_reason | varchar(255) | YES |   |
| admin_note | text | YES |   |
| handled_by | bigint | YES | MUL  |
| handled_at | datetime | YES |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: fk_rental_requests_handled_by (handled_by); idx_rental_requests_room_status (room_id,status); idx_rental_requests_status_created (status,created_at); idx_rental_requests_user_id (user_id); PRIMARY (id) UNIQUE.

- handled_by → users.id (fk_rental_requests_handled_by).
- room_id → rooms.id (fk_rental_requests_room_id).
- user_id → users.id (fk_rental_requests_user_id).

## roles

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| name | varchar(50) | NO | UNI  |
| description | varchar(255) | YES |   |

Chỉ mục: name (name) UNIQUE; PRIMARY (id) UNIQUE.


## room_amenities

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| room_id | bigint | NO | PRI  |
| amenity_id | bigint | NO | PRI  |

Chỉ mục: idx_room_amenities_amenity_id (amenity_id); PRIMARY (room_id,amenity_id) UNIQUE.

- amenity_id → amenities.id (fk_room_amenities_amenity_id).
- room_id → rooms.id (fk_room_amenities_room_id).

## room_images

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| room_id | bigint | NO | MUL  |
| image_url | varchar(500) | NO |   |
| sort_order | int | NO |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |

Chỉ mục: idx_room_images_room_id (room_id,sort_order); PRIMARY (id) UNIQUE.

- room_id → rooms.id (fk_room_images_room_id).

## rooms

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| code | varchar(20) | NO | UNI  |
| name | varchar(100) | NO |   |
| slug | varchar(120) | NO | UNI  |
| floor | tinyint | NO |   |
| area | decimal(5,1) | NO | MUL  |
| price | decimal(12,0) | NO | MUL  |
| deposit | decimal(12,0) | NO |   |
| max_occupants | tinyint | NO |   |
| description | text | YES |   |
| thumbnail_url | varchar(500) | YES |   |
| status | varchar(20) | NO | MUL  |
| is_visible | tinyint(1) | NO |   |
| is_active | tinyint(1) | NO |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: code (code) UNIQUE; idx_rooms_area (area); idx_rooms_price (price); idx_rooms_status_visible (status,is_visible,is_active); PRIMARY (id) UNIQUE; slug (slug) UNIQUE.


## services

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| name | varchar(100) | NO | UNI  |
| unit_type | varchar(20) | NO |   |
| unit_price | decimal(12,0) | NO |   |
| description | varchar(255) | YES |   |
| is_active | tinyint(1) | NO |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: name (name) UNIQUE; PRIMARY (id) UNIQUE.


## settings

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| key | varchar(100) | NO | PRI  |
| value | text | YES |   |
| description | varchar(255) | YES |   |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: PRIMARY (key) UNIQUE.


## tenants

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| user_id | bigint | YES | UNI  |
| full_name | varchar(100) | NO |   |
| date_of_birth | date | YES |   |
| gender | varchar(10) | YES |   |
| phone | varchar(20) | NO | MUL  |
| email | varchar(255) | YES |   |
| id_card_number | varchar(20) | NO | UNI  |
| id_card_issued_date | date | YES |   |
| id_card_issued_place | varchar(255) | YES |   |
| id_card_front_url | varchar(500) | YES |   |
| id_card_back_url | varchar(500) | YES |   |
| permanent_address | varchar(255) | YES |   |
| occupation | varchar(100) | YES |   |
| vehicle_plate | varchar(20) | YES |   |
| note | text | YES |   |
| is_active | tinyint(1) | NO |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: id_card_number (id_card_number) UNIQUE; idx_tenants_phone (phone); PRIMARY (id) UNIQUE; user_id (user_id) UNIQUE.

- user_id → users.id (fk_tenants_user_id).

## users

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| role_id | bigint | NO | MUL  |
| email | varchar(255) | NO | UNI  |
| phone | varchar(20) | YES | UNI  |
| password_hash | varchar(255) | NO |   |
| full_name | varchar(100) | NO |   |
| avatar_url | varchar(500) | YES |   |
| is_active | tinyint(1) | NO |   |
| last_login_at | datetime | YES |   |
| created_at | datetime | NO |  DEFAULT_GENERATED |
| updated_at | datetime | NO |  DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

Chỉ mục: email (email) UNIQUE; idx_users_role_id (role_id); phone (phone) UNIQUE; PRIMARY (id) UNIQUE.

- role_id → roles.id (fk_users_role_id).

## utility_prices

| Cột | Kiểu | NULL | Khóa / ghi chú |
|---|---|---|---|
| id | bigint | NO | PRI auto_increment |
| type | varchar(20) | NO | MUL  |
| pricing_method | varchar(20) | NO |   |
| unit_price | decimal(12,0) | NO |   |
| effective_from | date | NO |   |
| note | varchar(255) | YES |   |
| created_by | bigint | NO | MUL  |
| created_at | datetime | NO |  DEFAULT_GENERATED |

Chỉ mục: fk_utility_prices_created_by (created_by); idx_utility_prices_type_effective (type,effective_from); PRIMARY (id) UNIQUE; uq_utility_prices_type_effective (type,effective_from) UNIQUE.

- created_by → users.id (fk_utility_prices_created_by).

## Ràng buộc CHECK

- rooms_chk_1: `(`area` > 0)`.
- rooms_chk_2: `(`price` >= 0)`.
- rental_requests_chk_1: `(`occupants` >= 1)`.
- chk_contracts_dates: `(`end_date` > `start_date`)`.
- contracts_chk_1: `(`billing_day` between 1 and 28)`.
- chk_meter_electric: `(`electric_new` >= `electric_old`)`.
- chk_meter_water: `(`water_new` >= `water_old`)`.
- payments_chk_1: `(`amount` > 0)`.
