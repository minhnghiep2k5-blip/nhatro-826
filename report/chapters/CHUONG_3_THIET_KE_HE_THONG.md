# CHƯƠNG 3. THIẾT KẾ HỆ THỐNG

Cập nhật tuần 4 ngày 11/12/2026. PI 2.1/2.2 đối chiếu metadata MySQL và đặc tả tuần 3; dữ liệu hiện hành tách rõ cấu trúc đích chưa migration. PI 2.3 tiếp tục tuần 5.

## 3.1 PI 2.1 Mô hình lớp và dữ liệu hiện hành

#### 3.1.1 Lớp thực thể

![Sơ đồ lớp thực thể hiện hành](../images/uml_1_class_diagram.png)

Sơ đồ dùng các lớp dữ liệu, không gắn phương thức nghiệp vụ vào entity nếu mã nguồn đặt ở service. Các lớp liên kết ContractTenant/ContractService có thuộc tính riêng; RoomAmenity biểu diễn bảng nối dù ORM dùng ManyToMany. Các đường là association; số đầu đường là bội số. Quan hệ optional tuân theo NULL/UNIQUE trong schema, không suy từ tên trường.

User có Role; User có thể chưa liên kết Tenant. TenantGuard kiểm hồ sơ còn hoạt động, còn từng hợp đồng/hóa đơn kiểm người tham gia; khách vẫn cần quyền xem lịch sử sau khi hợp đồng kết thúc. Contract lưu snapshot giá thuê/cọc; InvoiceItem lưu snapshot dòng tiền; Payment lưu mỗi lần thu. Không biểu diễn InvoiceItem ↔ KnowledgeBase như quan hệ FK vì không có ràng buộc đó.

#### 3.1.2 ERD hiện hành và các nhóm bảng

![ERD các quan hệ nghiệp vụ hiện hành](../images/erd_24_bang_mysql.png)

ERD chi tiết đủ 34 FK ở nguồn DOT và các hình nhóm đi kèm. Hình tổng quan có đầy đủ quan hệ, bao gồm FK người tạo/người xử lý; bản SVG phóng to và các hình nhóm giúp đọc từng liên kết. Các thuộc tính hiển thị trên hình được rút gọn, từ điển chứa đủ cột. Số lượng 24 là hiện trạng, không phải giới hạn bắt buộc của H01.

| Nhóm | Các bảng | Vai trò và điểm kiểm soát |
|---|---|---|
| Tài khoản | roles, users, refresh_tokens, password_reset_tokens | Email/điện thoại unique; token băm và ngày hết hạn; không lưu mật khẩu rõ |
| Phòng UC1 | rooms, room_images, amenities, room_amenities | Mã/slug unique, bảng nối PK kép, ảnh xóa theo phòng; lịch sử nghiệp vụ bảo vệ việc xóa phòng |
| UC2/UC3 | rental_requests, tenants, contracts, contract_tenants, contract_services | Request và hợp đồng liên kết optional; đúng một đại diện do service kiểm; user_id tenant unique nullable |
| Thu tiền UC4 | utility_prices, services, meter_readings, invoices, invoice_items, payments | Snapshot; đơn giá theo ngày; khóa hóa đơn theo contract/period/type/active_flag; tiền DECIMAL(12,0) |
| AI và hỗ trợ | knowledge_base, chat_sessions, chat_messages, notifications, settings | Phiên guest/user; kho tri thức tìm kiếm FULLTEXT; metadata hội thoại, thông báo và cấu hình |

Các hình nhóm dưới đây dùng cùng metadata, lặp lại bảng tham chiếu để dễ đọc. Quan hệ ra ngoài nhóm xem ERD tổng quan và từ điển.

![ERD tài khoản và hồ sơ](../images/week4_erd_auth.png)

![ERD phòng và tiện ích](../images/week4_erd_rooms.png)

![ERD hợp đồng và người ở](../images/week4_erd_contracts.png)

![ERD hóa đơn và thu tiền](../images/week4_erd_billing.png)

![ERD AI và hệ thống](../images/week4_erd_ai_system.png)

#### 3.1.3 Quan hệ, ràng buộc và giới hạn cần thiết kế tiếp

| Quy tắc | Hiện hành | Thiết kế/kiểm tra tiếp |
|---|---|---|
| Một hợp đồng active/phòng | Kiểm trong transaction khóa rooms | Thêm khóa unique có điều kiện qua generated column; kiểm dữ liệu trước migration |
| Một request mở/khách/phòng | Service kiểm trước insert | Generated open_flag + UNIQUE(user_id,room_id,open_flag), khóa và xử lý duplicate |
| Một hóa đơn hợp lệ/kỳ/loại | active_flag = 1 hoặc NULL khi cancelled; unique đã có | Giữ nguyên; không coi hai loại monthly/settlement là cho phép thu trùng cùng khoản |
| Hủy và thu tiền đồng thời | Payment đã khóa invoice; cancel cũ chưa khóa | Tuần 4 đã sửa cancel dùng cùng khóa và kiểm paidAmount=0; kiểm hai kết nối MySQL tiếp tuần 8 |
| Chỉ số điện | UNIQUE(room_id,period) trong meter_readings | Không chứa đủ nhiều mốc bàn giao cùng tháng; bổ sung meter_events, giữ bảng cũ để chuyển tiếp |
| Giá nước | per_room, 15.000; item quantity=1 cho đủ kỳ | Một quỹ nước phòng/kỳ; phân bổ có khóa, không sinh 15.000 ở mỗi hợp đồng nối tiếp |
| Tệp CCCD/chứng từ | Đường dẫn kho private, tải qua API | Kiểm ownership, retention, backup và phục hồi ở tuần 8–9 |

### 3.1.4 Quyết định thiết kế từ tuần 3

#### 3.1.4.1 TK-01 Ngày hợp đồng và gia hạn TD-02

Chọn ngày bắt đầu và ngày kết thúc đều tính ngày ở (inclusive), theo múi giờ Asia/Ho_Chi_Minh. Gia hạn bắt đầu ngày kế tiếp endDate cũ; không dùng cùng một ngày cho hai hợp đồng. Giữ validation endDate > startDate theo GT-06 hiện hành; tình huống hợp đồng một ngày nằm ngoài đầu vào bản này.

Ví dụ hợp đồng cũ kết thúc 31/12/2026, hợp đồng mới bắt đầu 01/01/2027. Tạo gia hạn sớm lưu trạng thái planned, chưa đổi hợp đồng cũ thành ended và chưa sao chép chỉ số điện cũ thành chỉ số bàn giao. Tại ngày bắt đầu, Admin xác nhận bàn giao hoặc tác vụ kích hoạt khi đã đủ dữ liệu; khóa room → contracts theo id tăng dần, kiểm không có khoảng thời gian chồng, lưu chỉ số thực tế, đổi trạng thái trong một transaction. Nếu chưa có chỉ số, giữ planned và hiện cảnh báo cần xác nhận, không tự kích hoạt với số 0.

Đề xuất contracts.active_room_id generated IF(status='active',room_id,NULL), UNIQUE; parent_contract_id có unique successor nullable nếu mỗi hợp đồng chỉ có một gia hạn. Phải rà duplicate trước khi thêm unique. Lịch sử contract_tenants và hóa đơn không xóa; truy cập dựa trên tư cách tham gia, không chỉ status active. Các trường planned và unique là thiết kế, chưa migration.

#### 3.1.4.2 TK-02 Tiền phòng theo kỳ và điện bàn giao TD-03

Đoạn tính tiền là giao của [startDate,endDate hoặc terminatedAt sớm hơn] với [đầu tháng,cuối tháng], bao gồm hai đầu. Nếu không giao thì không tạo tiền phòng. Số tiền = round(monthlyRent × số ngày giao / số ngày trong tháng). Tính số ngày bằng lịch ngày/UTC chuẩn hóa, không lấy chênh lệch giờ địa phương có DST. quantity hiển thị không dùng số đã làm tròn hai chữ số để tính amount.

Ví dụ tháng 12/2026 có 31 ngày, giá 3.100.000, ở 16–25/12: 10 ngày, tiền phòng 1.000.000. Tháng 02/2028 có 29 ngày; ở 20–29/02, giá 2.900.000 → 1.000.000. Tháng không có ngày ở → 0 và skipped.

Lập bù phải chọn mọi hợp đồng giao kỳ, kể cả ended/terminated, không chỉ active hôm nay. Chọn đơn giá điện hiệu lực tại ngày kết thúc đoạn tiêu thụ; lưu utility_price_id và mốc giá vào metadata dòng hóa đơn. Nếu đổi giá giữa đoạn mà không có chỉ số tại ngày đổi giá, không suy điện tiêu thụ theo ngày; Admin xác nhận quy ước giá cuối đoạn trong mô phỏng. Không sửa snapshot đã phát hành.

Đề xuất meter_events(id, room_id FK, contract_id FK nullable, reading_at DATETIME, reading_value DECIMAL(12,2), event_type monthly/handover/checkout, recorded_by FK, created_at). UNIQUE(room_id,reading_at), chỉ số không âm. Kiểm tăng không giảm trong transaction khóa phòng; trước/sau ngày bàn giao phải cùng chỉ số cho mốc chung. meter_readings cũ giữ nguyên, backfill mốc có nguồn rõ, không tạo mốc giả cho dữ liệu thiếu.

#### 3.1.4.3 TK-03 Nước theo phòng và đổi khách TD-03

Chốt phương án mô phỏng: tổng nước một phòng trong tháng có khách là 15.000 đồng; tháng trống cả tháng không thu. Nếu một hợp đồng thì thu 15.000, kể cả chỉ ở một phần tháng, đúng đơn vị phòng/tháng đã xác nhận. Nếu có nhiều hợp đồng nối tiếp, phân bổ 15.000 theo số ngày ở của từng hợp đồng chia tổng ngày có khách của phòng; ngày trống không gán cho khách. Không nhân theo số người hoặc công tơ nước.

Ví dụ hai hợp đồng ở 10 và 20 ngày: 5.000 và 10.000. Hai hợp đồng ở 7 và 8 ngày, còn lại phòng trống: 7.000 và 8.000. Làm tròn từng khoản xuống đồng; phần dư cấp theo phần thập phân lớn nhất, hòa thì theo contract_id tăng dần. Tổng phân bổ phải đúng 15.000, không âm và không đổi sau phát hành.

Đề xuất room_month_charges(id, room_id FK, period CHAR(7), total_amount, status draft/finalized, finalized_at, created_by FK), UNIQUE(room_id,period). Đề xuất room_month_allocations(id, charge_id FK, contract_id FK, occupied_days, amount, invoice_item_id FK nullable UNIQUE), UNIQUE(charge_id,contract_id), CHECK amount>=0 và occupied_days>0. Tổng 15.000 kiểm ở service trong transaction khóa room_month_charges, không viết CHECK giả có truy vấn bảng khác.

Khi trả phòng giữa tháng, nước là khoản chờ chốt cuối kỳ vì chưa biết người thuê tiếp theo; bản xem trước ghi rõ chưa quyết toán nước. Không tự phát hành lần hai hoặc sửa hóa đơn đã thu. Chỉ finalize quỹ nước khi kỳ kết thúc và xác nhận danh sách ngày ở; tạo dòng nước cho từng hợp đồng một lần. Nếu người dùng cần chốt toàn bộ ngay giữa tháng, phải thay quyết định này và thiết kế bút toán điều chỉnh trước khi triển khai, không tự suy ra mức thu mới.

#### 3.1.4.4 TK-04 Quyết toán và cọc TD-03

Thiết kế BillingSettlementService điều phối bước xem trước → xác nhận kỳ/chỉ số/các khoản đã tính → tạo hóa đơn còn thiếu → thu/hoàn và kết thúc hợp đồng. Tiền đã có trong monthly không lặp vào settlement; invoice_items bổ sung charge_key mô tả hợp đồng/khoản/đoạn và active_charge_key nullable UNIQUE. Khi hủy, giải phóng active_charge_key trong cùng transaction nhưng giữ charge_key để truy vết; hóa đơn thay thế nhận khóa của khoản đó, không sửa snapshot cũ. Các dòng nước dùng khóa theo allocation_id để không trùng qua monthly/settlement. Thiết kế này ngăn thu lặp cùng khoản và hỗ trợ thay thế có kiểm soát, không chỉ dựa vào invoice type. Tiền cọc không cộng vào doanh thu tiền thuê.

Nếu còn nước chờ chốt, hợp đồng có trạng thái closing (đã trả phòng, ngừng tiền thuê từ terminatedAt) và số dư cần xử lý. Phòng có thể bàn giao cho hợp đồng tiếp theo qua quy trình khóa phòng nhưng hợp đồng cũ vẫn đọc được. Khi mọi khoản đã chốt và đối soát, ghi depositRefund, phần cọc bù nợ qua bản ghi đối soát có lý do, mới terminated. Mọi khoản bù nợ phải có chứng từ và không tự coi cọc ban đầu là đã nhận. Cần bổ sung trường deposit_received và sổ điều chỉnh tiền/cọc khi triển khai; không dùng trường deposit thỏa thuận làm số tiền thực nhận.

API đề xuất, chưa tồn tại: POST /admin/contracts/:id/settlement-preview (chỉ đọc tính toán); POST /admin/contracts/:id/settlements (idempotencyKey, readingEventId, checkoutDate, adjustments, expectedVersion); POST /admin/room-month-charges/:id/finalize. Thiếu chỉ số/phiên bản xung đột trả lỗi có mã; retry cùng idempotencyKey trả cùng kết quả, không tạo thêm nợ.

#### 3.1.4.5 TK-05 Hủy thay thế và thứ tự khóa TD-04

Hủy chỉ draft/unpaid, paidAmount bằng 0, lý do sau trim không rỗng. Khóa invoices bằng pessimistic_write trong transaction giống recordPayment. Nếu thu thắng khóa trước, cancel đọc trạng thái mới và từ chối; nếu cancel thắng, recordPayment đọc cancelled và từ chối. Bản cancelled giữ nguyên items/snapshot/lý do. Sinh lại tạo id/code mới, không khôi phục bản cũ; đề xuất replaces_invoice_id FK nullable để theo vết, kiểm cùng contract/period/type và không tạo chu trình.

Đã triển khai nhánh hủy dùng khóa trong tuần 4, không đổi schema. Chưa coi hoàn tất cạnh tranh toàn hệ thống: updateDraft/issue/bulk và xóa khoản thu cũng phải được rà cùng quy tắc khóa. Đề xuất financial_events lưu hành động/actor/thời điểm/lý do và before/after số dư để thay hành vi xóa cứng khoản thu nhầm bằng reversal. Nhật ký không ghi CCCD hoặc nội dung bí mật.

Quy ước khóa chung khi nhiều tài nguyên: room → contracts (id tăng dần) → room_month_charges → invoices (id tăng dần); một luồng chỉ khóa tập con nhưng không đảo thứ tự. Lock giữ trong transaction, gửi notification sau commit. Lỗi transaction rollback; deadlock chỉ retry hữu hạn với idempotency, không tự lặp thanh toán không khóa định danh.

#### 3.1.4.6 TK-06 Yêu cầu thuê và quyền giữ chỗ TD-11

Đề xuất rental_requests.open_flag generated IF(status IN ('pending','scheduled','approved'),1,NULL) và UNIQUE(user_id,room_id,open_flag). Trước migration xuất báo cáo duplicate để xử lý có xác nhận, không tự xóa yêu cầu. Kiểm ngày vào ở và lịch xem theo múi giờ Việt Nam; hạn chế ngày quá khứ ở server, client chỉ hỗ trợ nhập.

rooms.reserved_request_id nullable FK chỉ rõ yêu cầu giữ chỗ. Thao tác gửi/duyệt/giữ chỗ khóa room rồi request trong cùng transaction. Chỉ giữ chỗ cho một request; duyệt request khác khi room reserved phải báo xung đột nếu reserved_request_id khác. Admin có thể giữ thủ công với reserved_request_id NULL nhưng cần lý do và không tự chiếm bởi request bất kỳ.

Từ chối request chỉ giải phóng phòng nếu chính request đó sở hữu giữ chỗ và chưa có hợp đồng active. Tạo hợp đồng kiểm lại quyền giữ chỗ cùng khóa; nếu reservation thủ công, Admin xác nhận rõ. Đổi trạng thái ở RoomService phải dùng cùng giao thức khóa, tránh transaction đúng ở một endpoint nhưng bị ghi đè từ endpoint khác.


#### 3.1.4.7 Cấu trúc đích bổ sung chưa triển khai

Tất cả id/FK dùng BIGINT, tiền DECIMAL(12,0), ngày DATE và thời điểm DATETIME; PK id tự tăng. Các FK nghiệp vụ dùng RESTRICT khi xóa để giữ lịch sử; không cascade xóa nhật ký tài chính. Từ điển hiện hành không được trộn với cấu trúc đích này.

| Bảng/đối tượng | Cột và ràng buộc thiết kế |
|---|---|
| meter_events | room_id NOT NULL, contract_id NULL, recorded_by NOT NULL tham chiếu rooms/contracts/users; reading_at NOT NULL, reading_value DECIMAL(12,2) CHECK >=0; event_type VARCHAR(20); UNIQUE(room_id,reading_at); INDEX(contract_id,reading_at) |
| room_month_charges | room_id NOT NULL, period CHAR(7), total_amount CHECK >=0, status VARCHAR(20), finalized_at NULL, created_by FK users; UNIQUE(room_id,period); total_amount=15000 khi có khách, không tạo khi trống |
| room_month_allocations | charge_id NOT NULL FK room_month_charges, contract_id NOT NULL FK contracts, occupied_days INT CHECK >0, amount CHECK >=0, invoice_item_id NULL FK invoice_items UNIQUE; UNIQUE(charge_id,contract_id); khi hủy invoice giải phóng liên kết trong transaction, nhật ký giữ item cũ |
| financial_events | contract_id NOT NULL FK contracts; invoice_id NULL FK invoices; payment_id NULL FK payments; actor_id NOT NULL FK users; event_type VARCHAR(30), amount, before_balance, after_balance, reason VARCHAR(500), created_at; idempotency_key VARCHAR(100) UNIQUE NULL; metadata JSON chỉ lưu tham chiếu và số liệu cần thiết |
| contracts | Thêm planned/closing vào trạng thái; version INT, deposit_received DECIMAL(12,0) mặc định 0 sau đối chiếu; active_room_id generated UNIQUE; chỉ một successor với parent_contract_id UNIQUE nullable |
| rooms / rental_requests | reserved_request_id FK nullable; request.open_flag generated và unique như TK-06; kiểm quyền giữ chỗ và ngày ở service |
| invoices / invoice_items | replaces_invoice_id FK invoices nullable; version INT; item.charge_key VARCHAR(191), active_charge_key VARCHAR(191) UNIQUE nullable; tham chiếu giá/mốc thời gian phục vụ kiểm toán |

Khi sửa invoice nháp, phát hành, hủy, thu và hoàn tác phải kiểm version hoặc khóa cùng dòng để không ghi đè tổng tiền đã thu. financial_events là nguồn sổ cọc/thay đổi số dư; deposit_received là tổng hợp được đối chiếu, không tự backfill bằng deposit đã thỏa thuận. Idempotency cùng key nhưng payload khác trả 409. API đề xuất phải kiểm quyền Admin và validation trước transaction.

## 3.2 PI 2.2 Kiến trúc và hợp đồng giao tiếp

![Kiến trúc thành phần hiện hành](../images/uml_2_kien_truc_soa.png)

Kiến trúc là modular monolith NestJS với ranh giới dịch vụ và Web API theo định hướng SOA của H01. Chín module không phải chín microservice triển khai độc lập. Client React gọi API JSON/HTTPS; API xử lý nghiệp vụ và truy cập MySQL qua TypeORM; thành phần AI nằm phía server gọi provider ngoài. Trình duyệt và LLM không có kết nối SQL trực tiếp.

| Thành phần | Trách nhiệm và giao tiếp | Ràng buộc |
|---|---|---|
| React/Vite | Trang công khai, quản trị, tài khoản; Query cache, form, widget | JWT access ở memory; không chứa API key AI; route guard không thay quyền API |
| NestJS API | Controller/DTO → Service → Repository/EntityManager; lỗi theo AppException | /api/v1; camelCase body, snake_case query; xác thực/role/ownership trước dữ liệu riêng |
| auth/room/request/tenant/contract | Phiên và quy trình thuê | Transaction cross-table cùng EntityManager; không gọi save ngoài transaction đang điều phối |
| billing | Giá, điện, hóa đơn, thu tiền; dự kiến điều phối settlement | Hiện import ContractModule và SystemModule; không tạo import vòng Contract ↔ Billing |
| chatbot | Orchestrator, ToolRegistry, KnowledgeBase, LlmClient | Tool chỉ đọc, tham số allowlist; userId do server xác định |
| system/dashboard | Thông báo/cấu hình, tổng hợp đọc | EventEmitter2 trong cùng process, không phải message broker bền vững |
| MySQL/storage | InnoDB, ràng buộc, public/private files | synchronize=false, migration có kiểm tra; private qua API; backup DB và tệp phải tương ứng |
| Provider/SMTP/QR | AI tùy cấu hình; email; QR hỗ trợ chuyển khoản | QR không chứng minh thu tiền; timeout/fallback không bảo đảm đạt p95 |

Triển khai dự kiến Vercel client + Render API + Aiven MySQL. Hosting không đồng nghĩa trạng thái cục bộ: Vercel commit tuần 3 đã được xác nhận, Render commit/migration nước còn cần truy cập quản trị. Docker hiện chỉ start dist, không tự chạy migration. Không chạy lại seed trên production. File upload trên filesystem tạm của hosting cần persistent disk hoặc object storage; chưa coi đã có lưu trữ bền vững. SSL hiện bật có nhánh rejectUnauthorized=false; mục tiêu triển khai là CA và xác thực chứng chỉ đúng, cần xử lý TD-08 trước nghiệm thu bảo mật.

### 3.2.1 Phương án AI và sơ đồ tuần tự

![Luồng xử lý AI và fallback](../images/uml_3_sequence_ai_chatbot.png)

Luồng: widget → API kiểm phiên/quyền/rate limit → Orchestrator → provider yêu cầu tool → ToolRegistry truy vấn dữ liệu được phép → provider tổng hợp → lưu tin → trả câu trả lời và thẻ phòng. Nhánh provider thiếu/lỗi dùng local grounded fallback. Câu hỏi PII bị chặn trước truy xuất; kho tri thức là dữ liệu tham khảo, không có quyền đổi system instruction.

| Công cụ | Dữ liệu | Quyền và tiêu chí |
|---|---|---|
| search_rooms | phòng công khai, bộ lọc giá/tầng/sức chứa/tiện ích | Không bỏ bộ lọc để tạo kết quả giả; phân biệt dưới và tối đa ngân sách |
| get_room_detail | phòng công khai theo định danh | Không trả phòng ẩn như phòng đăng tuyển |
| get_pricing | bảng giá hiệu lực và đơn vị | Nước per_room 15.000; null phải báo chưa cấu hình, không bịa |
| search_knowledge | KB active, tìm từ khóa/FULLTEXT | Chỉ khẳng định nội dung đã có nguồn; không hứa khoảng cách/nội quy chưa xác minh |
| get_house_info | cấu hình công khai | Không ghi cố định số điện thoại giả vào prompt/tài liệu |
| get_my_latest_invoice | hóa đơn theo người dùng | JWT userId; kiểm tư cách tham gia, không tin userId LLM |
| get_my_contract | hợp đồng của người dùng | Giữ lịch sử theo quyền, không lộ hợp đồng người khác |

RAG hiện là truy xuất kho tri thức bằng SQL/FULLTEXT ngram, không có bằng chứng vector database/embedding; không đưa công nghệ đó vào sơ đồ hiện hành. Timeout theo LLM_TIMEOUT_MS (mặc định 15000ms); SSE hiện chia câu trả lời đã hoàn tất. Token streaming trực tiếp là cải tiến tương lai, không đánh dấu đã có. Metadata ghi provider/fallback, latency và tool calls khi có; khi báo cáo độ chính xác phải tách hai nguồn.

Nghiệm thu AI dùng 10 câu theo PI 4.2, mục tiêu ≥8 đúng và không chấp nhận PII/bịa giá dù đủ tỷ lệ. Đo TTFT/tổng, p95, timeout; không lấy test mock hoặc câu fallback để tuyên bố provider thật đã đạt. Thiết kế cache chỉ dữ liệu công khai và phải invalidation khi đổi giá/phòng; chưa dùng cache dữ liệu cá nhân giữa hai user.

### 3.2.2 Lộ trình migration và kiểm thử thiết kế

Thiết kế đích dự kiến thêm meter_events, room_month_charges, room_month_allocations và financial_events, từ 24 lên 28 bảng nghiệp vụ khi đủ điều kiện triển khai. Sơ đồ hiện hành vẫn 24 bảng; không sửa báo cáo thành 28 bảng đã tồn tại. Bảng/field đích phải có migration up/down, entity/DTO/API/UI/test tương ứng.

| Bước | Hành động | Điều kiện trước khi áp dụng |
|---|---|---|
| M1 Kiểm kê | So schema với từ điển; kiểm duplicate active/request, ngày chồng và dữ liệu chỉ số | Chỉ đọc, xuất danh sách cần xử lý; không tự xóa dữ liệu |
| M2 Sao lưu | Backup schema/data và private files, thử restore trên DB riêng | Có bằng chứng phục hồi, không chỉ có tệp backup |
| M3 Thêm cấu trúc | Thêm bảng/cột nullable và chỉ mục sau khi kiểm dữ liệu | Chạy migration trên DB test sao chép đã ẩn danh trước |
| M4 Backfill | Chuyển mốc điện/giá có căn cứ; phần thiếu gắn cần xác nhận | Không suy meter từ tên phòng hoặc đoán giá cũ |
| M5 Đồng bộ ứng dụng | DTO/entity/UI, transaction và endpoint mới sau feature flag | Kiểm API cũ và mới; rollback về bản cũ còn đọc được dữ liệu |
| M6 Kiểm chứng | Hai kết nối SQL tranh chấp, lỗi giữa transaction, retry, lịch sử, đối soát | Tất cả ca trọng yếu đạt trước bật tính năng |

Rollback ưu tiên tắt luồng mới và quay code tương thích, giữ bảng/snapshot mới để tránh mất sổ sách. Không chạy down xóa bảng đã có nghiệp vụ. Các migration duy nhất đang áp dụng vẫn InitSchema và MonthlyRoomWater.

| Ca thiết kế | Đầu vào | Kết quả bắt buộc | Trạng thái |
|---|---|---|---|
| TK-T01 | HĐ cũ đến 31/12, gia hạn lập 15/12 | planned, bắt đầu 01/01; không ended cũ trước hạn | Chờ triển khai TK-01 |
| TK-T02 | Giá 3.100.000, ở 16–25/12 | 1.000.000; không chồng ngày | Chờ triển khai TK-02 |
| TK-T03 | 02/2028, giá 2.900.000, ở 20–29 | 1.000.000, nhận đúng năm nhuận | Chờ triển khai TK-02 |
| TK-T04 | Hai đoạn điện 120→160→175 | Tổng 55 kWh, không lặp 40 kWh | Chờ meter_events |
| TK-T05 | Nước hai HĐ có 10/20 ngày | 5.000 + 10.000 = 15.000 | Chờ quỹ/phân bổ |
| TK-T06 | Nước 7/8 ngày, trống 15 ngày | 7.000 + 8.000 = 15.000; không nhân số người | Chờ quỹ/phân bổ |
| TK-T07 | Tháng trống toàn bộ | Không tạo khoản thu nước cho khách | Chờ quỹ/phân bổ |
| TK-T08 | Thu và hủy cùng invoice | Chỉ một quyết định thành công theo khóa | Đã unit test khóa/nhánh; chờ hai kết nối DB |
| TK-T09 | unpaid nhưng paidAmount > 0 hoặc lý do toàn khoảng trắng | INV_005 hoặc SYS_002, không hủy | Unit test mới đạt |
| TK-T10 | Hai request cùng user/room đồng thời | Một thành công, một xung đột; không có hai request mở | Chờ TK-06 |
| TK-T11 | Hai request khác nhau muốn giữ cùng phòng | Một chủ giữ chỗ; từ chối request khác không giải phóng | Chờ TK-06 |
| TK-T12 | Khách đã kết thúc hợp đồng, xem hóa đơn cũ | Được đọc của mình, không đọc của người khác | Chờ E2E TD-02/06 |
| TK-T13 | AI provider timeout, giá nước null | Fallback có căn cứ/báo thiếu cấu hình; không bịa giá | Chờ provider và HTTP toàn luồng |

### 3.2.3 Kiểm dữ liệu phòng và kết quả triển khai sớm

TD-05: truy vấn cục bộ cho thấy 11 phòng active đều chưa có liên kết room_amenities; tên P103/P201/P204 có nhắc điều hòa/gác nhưng không được dùng như dữ liệu bộ lọc. Có phòng R98620 tên Phòng E2E UC2 cần phân loại nguồn trước khi quyết định giữ/xóa. Chưa chỉnh dữ liệu hoặc chạy seed; tuần 6 nhập bộ dữ liệu demo nhất quán có ghi nguồn và kiểm lại AI/bộ lọc.

Đã sửa InvoiceService.cancel: trim và chặn lý do rỗng, transaction khóa invoice, kiểm trạng thái và paidAmount=0, lưu bằng manager, đọc phản hồi sau commit. Thêm 9 ca unit test: RED có 4 lỗi trước sửa, GREEN đạt 9/9; toàn bộ 54/54 test trong 9 suite đạt. Backend build và ESLint hai tệp sửa đạt. Chưa chạy tranh chấp thật trên DB đang dùng; không thay schema/dữ liệu.

### 3.2.4 Tiến độ tuần 4 và bàn giao

Hoàn thành đầu ra thiết kế tuần 4: sơ đồ lớp, ERD/từ điển hiện hành, kiến trúc thành phần, sơ đồ tuần tự AI, sáu quyết định TK-01..06, kế hoạch migration và 13 ca thiết kế. Đã triển khai sớm một phần TD-04. Không đánh dấu toàn bộ PI 3.x đạt chỉ từ thiết kế.

Tuần 5 đối chiếu sáu mockup với trạng thái planned/closing/giữ chỗ và hóa đơn chờ chốt theo thiết kế; giao diện phần chưa triển khai phải ghi mô phỏng, không gọi endpoint chưa có. Tuần 6–7 triển khai các lát cắt TK-01..06 theo thứ tự phụ thuộc, tuần 8 kiểm toàn luồng/cạnh tranh, tuần 9 xử lý hosting/backup. Có thể làm sớm khi đủ căn cứ; sổ TD ghi phần còn mở và bằng chứng.

## 3.3 Thiết kế giao diện tuần 5 theo PI 2.3

Bộ thiết kế hiện hành là report/weekly/TUAN_5_MOCKUP.html, cập nhật 11/12/2026. Sáu màn hình theo H01 gồm danh sách phòng, chi tiết phòng, đăng ký thuê, hợp đồng, hóa đơn và chatbot. Prototype HTML tương tác được dùng như công cụ tương đương Figma. Bảng thử trạng thái chỉ phục vụ duyệt thiết kế; dữ liệu mô phỏng không gửi lên máy chủ.

### 3.3.1 Thiết kế và luồng thuê phòng

Màu xanh đậm, nền kem sáng thống nhất website. Giá thuê, sức chứa và đơn vị dịch vụ đặt cạnh hành động chính. Bố cục chuyển từ hai cột sang một cột dưới 650px; nhãn form, focus và thông báo trạng thái hỗ trợ tiếp cận. Danh sách có tải, lỗi/thử lại và không kết quả; không suy tiện ích hoặc nội quy từ tên phòng.

UI-01 danh sách dẫn UI-02 chi tiết rồi UI-03 đăng ký. Form mô phỏng kiểm đăng nhập, ngày không quá khứ và sức chứa; gửi thành công không đồng nghĩa giữ chỗ. Góc nhìn chủ trọ trong UI-03 đọc cùng yêu cầu vừa gửi và hẹn xem, đáp ứng phần nối hai phía của kế hoạch bổ sung. Dữ liệu chỉ tồn tại trong bộ nhớ; tải lại sẽ mất.

### 3.3.2 Hợp đồng và hóa đơn

UI-04 dùng ví dụ riêng P101 đang thuê, không coi P201 vừa đăng ký tự động có hợp đồng. Giá thuê và cọc đều minh họa 1.500.000 đồng, cọc tách khỏi hóa đơn. Các trạng thái planned/closing ghi rõ là thiết kế đề xuất TK-01/04 chưa có API.

UI-05 thể hiện khoản mục, tổng, đã thu và còn phải trả. P101: tiền phòng 1.500.000, điện 140.000, nước 15.000/phòng/tháng, wifi 100.000 và rác hai người 40.000; tổng 1.795.000 đồng. Thu 1.500.000 còn 295.000. Đã thanh toán thì ẩn QR. Chờ phân bổ nước khi đổi khách chưa có số quyết toán và không có QR; TK-03 yêu cầu tổng nước cùng phòng/tháng đúng 15.000.

Website thực đã có modal hủy hóa đơn với lý do, chỉ hiện ở draft/unpaid chưa nhận tiền, khớp kiểm server tuần 4. UI chặn thu không dương/vượt dư; API vẫn phải xác thực và kiểm dữ liệu hiện tại. Quét QR không xác nhận đã thu tiền.

### 3.3.3 Trợ lý AI và trạng thái bất thường

UI-06 có tải, kết quả, không kết quả, lỗi và fallback minh họa. Dưới 2 triệu chỉ gợi P103 giá 1.900.000; tối đa 2 triệu thêm P201 giá 2.000.000. Thẻ dẫn đến đúng phòng; việc gửi yêu cầu luôn do khách thực hiện. Khi lỗi phải xóa thẻ cũ, không khẳng định đã giữ chỗ hoặc thu cọc.

### 3.3.4 Kiểm chứng và phần cần bổ sung

Frontend build/lint và 13 kiểm logic đạt. Sau khi người dùng cho phép Playwright, đã kiểm Chrome 158 ở 360/768/1280px: 18 tổ hợp sáu màn hình không tràn, ảnh tải đủ; 7 nhóm kịch bản gồm native validation, gửi/hẹn xem, ngân sách, trạng thái và bàn phím đạt. Website online kiểm danh sách, chi tiết hiển thị nước và chat mở/đóng. React cục bộ với API fixture kiểm hủy hóa đơn và vòng focus Modal; không thay đổi dữ liệu online. Không có lỗi JavaScript trong các lượt kiểm.

Ảnh mới ở report/images/week5-browser; bằng chứng JSON ở tasks/week5-browser-check.json và week5-web-check.json. TD-09 hoàn thành đầu ra thiết kế nội bộ, chưa có nghiệm thu GVHD/người dùng cuối. TD-07 còn đo p95 và kiểm sâu tuần 8–9; TD-02/03/11 triển khai tiếp 6–7; TD-04 kiểm cạnh tranh MySQL 7–8. Cập nhật sau triển khai ngày 11/12: đã thêm bản giá nước qua API quản trị và sửa đọc DATE trên host UTC. /pricing online trả per_room=15000, effectiveFrom=2026-12-11; chi tiết phòng trả cùng phương thức và đơn giá; giữ lịch sử giá cũ và snapshot hóa đơn. Kiểm MySQL read-only ở hai múi giờ đạt; backend 54/54 test, build/lint đạt.

### 3.3.5 Minh chứng sáu mockup hiện hành

Các ảnh dưới chụp từ prototype dữ liệu mô phỏng, không phải sáu luồng production đã nghiệm thu. Bản 360/768px và ảnh website online lưu riêng trong thư mục minh chứng.

![Danh sách phòng trong prototype tuần 5 ở 1280px](../images/week5-browser/phong-1280.png)

![Chi tiết phòng trong prototype tuần 5 ở 1280px](../images/week5-browser/chi-tiet-1280.png)

![Đăng ký thuê trong prototype tuần 5 ở 1280px](../images/week5-browser/dang-ky-1280.png)

![Hợp đồng trong prototype tuần 5 ở 1280px](../images/week5-browser/hop-dong-1280.png)

![Hóa đơn trong prototype tuần 5 ở 1280px](../images/week5-browser/hoa-don-1280.png)

![Trợ lý AI trong prototype tuần 5 ở 1280px](../images/week5-browser/chat-1280.png)
