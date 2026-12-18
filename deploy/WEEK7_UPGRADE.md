# Nâng cấp tuần 7

Trạng thái ngày 11/12/2026: kiểm cục bộ đạt; chưa áp dụng hosting. Bản mới đọc cột rooms.reserved_request_id và reservation_note, vì vậy không triển khai backend trước schema.

1. Xác định đúng DB hosting và revision backend; sao lưu và xác minh bản sao lưu. Giữ thông tin kết nối ngoài Git. Tạm dừng thao tác ghi trong thời gian kiểm/nâng schema để tránh phát sinh yêu cầu trùng giữa preflight và DDL.
2. Từ backend với biến kết nối do môi trường hosting cấp, chạy `node test/week7-preflight.cjs`. Script chỉ SELECT, không chạy seed/migration; mã 2 khi có yêu cầu mở trùng. Xem migrationPreflight và backendSchemaReady riêng: preflight passed không có nghĩa đã nâng schema.
3. Nếu trùng, đối chiếu từng yêu cầu theo ID và xử lý nghiệp vụ có căn cứ. Không tự xóa yêu cầu hay tự suy ai sở hữu phòng giữ chỗ. Kiểm lại trước DDL.
4. Đối chiếu bảng migrations với lịch sử triển khai. Chỉ áp dụng migration ReservationOwnership1796992000000 đã rà soát; không chạy toàn bộ migration đang pending khi chưa xem tác động, vì migration cũ có thể ghi dữ liệu giá/kiến thức. Không chạy seed. Migration mới kiểm trùng trước DDL; MySQL DDL tự commit, có thể chạy tiếp từng bước nếu gián đoạn.
5. Chạy lại preflight: đủ ba cột và hai ràng buộc, không trùng, backendSchemaReady=true. Phòng reserved cũ có owner null vẫn là giữ thủ công; cần giải phóng rõ ràng trước khi lập hợp đồng.
6. Khi schema sẵn sàng, triển khai backend rồi frontend. Kiểm health, phòng, pricing, đăng nhập và luồng giữ chỗ bằng dữ liệu kiểm đã thống nhất. Nước công khai phải là per_room 15000 và ngày hiệu lực đúng. Ghi revision và bằng chứng vào HANDOFF, sau đó mở lại ghi dữ liệu.

Nếu ứng dụng lỗi, có thể quay lại revision tuần 6 trong khi giữ schema mở rộng. Không chạy down hoặc xóa cột khi đã có dữ liệu quyền giữ chỗ; việc quay lui dữ liệu cần kế hoạch riêng. Script preflight không thay kiểm backup, SSL hoặc toàn bộ tương thích schema.

Bằng chứng cục bộ: tasks/week7-preflight-ready.json và week7-preflight-blocked.json. Chưa có bằng chứng preflight/backup/migration hosting; chưa đủ điều kiện merge bản phụ thuộc schema vào main tự deploy.


## Bổ sung gia hạn ngày 12/12/2026

Bản tuần 7 mới còn phụ thuộc PlannedRenewal1796993000000, sau ReservationOwnership1796992000000. Preflight kiểm thêm unique hợp đồng active/phòng, unique successor, nullable chỉ số đầu và meter_events. Kiểm duplicate active/successor trước DDL; không tự sửa dữ liệu trùng. Sau nâng cả hai migration mới triển khai backend/frontend cùng phiên bản hiểu trạng thái planned. Không quay lại frontend cũ nếu đã có planned: bảng nhãn trạng thái cũ chưa hỗ trợ giá trị này. Quay lui ứng dụng cần đối chiếu trạng thái/dữ liệu mới, không chạy down để ép tương thích. Chưa có kiểm hosting cho hai migration này.


## Bổ sung phân bổ nước ngày 12/12/2026

Bản mới cần thêm RoomMonthWater1797070000000 sau hai migration tuần 7 trước. Preflight đã kiểm waterReady (hai bảng và hai unique chính). Nâng schema hosting trước khi triển khai vì luồng hợp đồng/hóa đơn nay truy vấn room_month_charges. Không seed/reset DB; migration thêm bảng rỗng, không tự phân bổ hoặc sửa hóa đơn cũ. Sau nâng, kiểm thêm xem trước một phòng/tháng và response roomId kiểu số; không chốt dữ liệu thực nếu chưa đối chiếu ngày ở/mốc điện. down chặn khi quỹ đã có dữ liệu. Chưa có bằng chứng nâng cấp hosting.


## Bổ sung quyết toán ngày 12/12/2026

Phải áp dụng thêm DepositSettlement1797071000000 sau ba migration tuần 7 trước. Bản mới truy vấn deposit_received, financial_events và khóa khoản invoice_items. Preflight kiểm settlementReady (3 cột, 1 bảng, 6 unique/FK chính); backendSchemaReady nay yêu cầu cả bốn đợt. Kết quả cục bộ: tasks/week7-settlement-preflight.json. Không coi kết quả cục bộ là xác nhận hosting.

Migration thêm cọc mặc định 0 và sổ rỗng, không suy tiền nhận/hoàn lịch sử; không seed/reset. Kiểm backup và danh sách pending migration trước DDL. Sau nâng, triển khai backend/frontend đồng bộ vì có closing và method deposit; kiểm preview hợp đồng không ghi dữ liệu, giá nước và quyền truy cập. Các giao dịch kiểm thật chỉ làm khi đã đối chiếu dữ liệu. Không quay về app cũ nếu đã có closing/sổ cọc; down chặn dữ liệu mới, không xóa cột để ép rollback. Chưa có bằng chứng backup/migration hosting, vì vậy chưa merge main tự deploy.


## Bổ sung hoàn tác khoản thu ngày 13/12/2026

Bản mới cần PaymentReversal1797150000000 sau bốn migration tuần 7 trước. Preflight thêm reversalReady kiểm hai cột payments; backendSchemaReady yêu cầu cả năm đợt. Đã kiểm trên schema thử qua tasks/week7-reversal-preflight.json, chưa hosting. Migration chỉ thêm cột nullable, không backfill/xóa phiếu. Sau backup/xem pending migrations/nâng schema, triển khai app đồng bộ để dashboard biết loại khoản hoàn tác. Không quay app cũ về tính tổng mọi payments khi đã có reversed_at; không down/xóa bằng chứng để ép rollback.


## Bổ sung liên kết hóa đơn ngày 13/12/2026

Bản mới cần InvoiceReplacement1797151000000 sau năm migration tuần 7 trước; preflight thêm replacementReady kiểm cột/unique/FK. Cột nullable, không backfill hoặc xóa lịch sử. Sau backup/đối chiếu pending migrations/nâng schema mới triển khai. down chặn nếu đã có liên kết. Bằng chứng thử tasks/week7-replacement-preflight.json không thay cho kiểm DB hosting; chưa merge main/deploy.


## Đợt 7 — đảo cọc và SMTP, 13/12/2026

Cần DepositReversal1797152000000 sau sáu migration tuần 7 trước. Preflight thêm depositReversalReady kiểm cột/unique/FK, backendSchemaReady yêu cầu đủ bảy đợt. Chỉ mới chạy trên DB thử; chưa backup/migrate hosting. Không down khi có sự kiện đảo. Cấu hình SMTP_USER/SMTP_PASS/SMTP_FROM thuộc dịch vụ gửi thực, giữ ngoài Git; transporter bật TLS/STARTTLS bắt buộc, timeout hữu hạn, không log token/email. Cài dependency theo lockfile trước deploy.

SMTP đã có mã gửi thật và unit mock, chưa xác minh hộp thư. Chỉ kiểm gửi khi có tài khoản hợp lệ và người nhận được xác nhận. Gemini probe dùng cấu hình hiện tại trả 403, cần kiểm project/quyền/khóa; không ghi khóa vào báo cáo hoặc đổi provider giả để báo đạt. CUA không truy cập được browser quản trị, chưa có kết nối Render/Aiven. Không dùng DB localhost làm bằng chứng hosting.

Tham chiếu cấu hình transport: [Nodemailer SMTP](https://nodemailer.com/smtp). Audit production ngày 13/12: 3 moderate, không high/critical; bằng chứng tasks/week7-production-dependency-audit.json, đánh giá tiếp TD-06, không tự chạy sửa phiên bản lớn hàng loạt.


## Bước cần quyền tài khoản để gỡ chặn

1. Google Cloud: chọn project gắn với khóa Vertex Express hiện tại, mở [API Library — AI Platform](https://console.cloud.google.com/apis/library/aiplatform.googleapis.com), kiểm/bật API nếu được phép. Không bật ở project khác rồi coi đã sửa. Probe hiện trả API_NOT_ENABLED; không thay bằng dữ liệu giả hoặc tự đăng ký gói trả phí. Tham chiếu [quản lý API key của Google](https://docs.cloud.google.com/docs/authentication/api-keys).
2. Điền kết nối Aiven hiện hữu vào .local/hosting-week7.env trên máy: DB_HOST/PORT/USERNAME/PASSWORD/NAME, DB_SSL=true và đường dẫn CA nếu có. File đã bị Git bỏ qua; không gửi bí mật vào chat. Phải kiểm SSL/backup/preflight của đúng DB trước khi áp dụng bảy migration đã liệt kê.
3. Điền SMTP_HOST/PORT/USER/PASS/FROM hợp lệ; SMTP_TEST_RECIPIENT là hộp thư người dùng sở hữu và xác nhận cho kiểm gửi. Có credentials không đồng nghĩa đã nghiệm thu gửi/nhận.
4. Kết nối lại browser quản trị Render/Aiven, hoặc cung cấp quyền API hiện hữu trong file riêng. Hiện CUA và CLI quản trị không dùng được. Chưa có quyền chạy upgrade/deploy, không merge main khi schema chưa sẵn sàng.

Sau khi người dùng bổ sung, đọc cấu hình riêng trong tiến trình, không in giá trị; kiểm provider, xác minh backup và preflight, nâng schema theo thứ tự rồi deploy backend/frontend đồng bộ. Không tự sửa/xóa dữ liệu hoặc seed hosting để vượt lỗi.


## Nâng CSDL hosting tuần 7 — 13/12/2026

- Người dùng đã Suspend Render; xác minh API trả 503 cùng thông báo suspended.
- Đã tạo backup mới qua VERIFY_IDENTITY, khôi phục vào DB cục bộ riêng và đối chiếu số dòng đủ 26 bảng trước nâng cấp. Backup và CA chỉ lưu `.local/`, không đưa Git.
- Đã áp dụng đúng 7 migration tuần 7 trên Aiven. Kiểm sau nâng: `backendSchemaReady=true`; số dòng của 25 bảng nghiệp vụ cũ giữ nguyên; giá nước per_room 15000. Không chạy seed hoặc migration giá nước cũ.
- Backend/frontend build đạt. Bằng chứng: `tasks/week7-hosting-migration-result.json`, `tasks/week7-hosting-preflight-ready.json`, `tasks/week7-hosting-data-check.json`.
- CSDL đã sẵn sàng để triển khai. Render đang Suspend, cần Resume và Deploy latest commit sau khi push main; chưa xác nhận bản mới chạy online. AI/SMTP chưa nghiệm thu; các hạng mục tuần 7 khác giữ trạng thái đang theo dõi.

## Email HTTPS qua Resend — 13/12/2026

Backend hỗ trợ MAIL_PROVIDER=resend, RESEND_API_KEY và MAIL_FROM; SMTP cũ vẫn được hỗ trợ với MAIL_PROVIDER=smtp. Đặt biến trong Render > Environment để áp dụng cho hosting; file .local/hosting-week7.env chỉ dùng trên máy. Không đưa khóa vào Git.

Dùng onboarding@resend.dev chỉ gửi thử đến email đăng ký Resend; gửi cho khách thuê cần tên miền đã xác minh. API: https://resend.com/docs/api-reference/emails/send-email . Request HTTPS timeout 20 giây, không theo redirect, không log khóa/nội dung trả về/token đặt lại mật khẩu. Chưa xác nhận gửi/nhận thật khi chưa có khóa khả dụng; phản hồi forgot-password vẫn không tiết lộ tài khoản tồn tại.

## Gemini AI Studio kết nối thành công — 15/12/2026

- Khóa AI Studio mới đọc được danh sách model. Phát hiện tiền tố AQ. không đủ để suy ra Vertex Express; đã thay bằng cấu hình LLM_GEMINI_BACKEND (developer mặc định, vertex-express khi chọn rõ). Khóa gửi qua header, không query URL; không log exception thô.
- Google trả 404 với gemini-2.5-flash: không còn dành cho người dùng mới, đề xuất gemini-3.5-flash-lite. Đã cập nhật model cục bộ theo phản hồi và kiểm thật: 2 HTTP 200, gọi tool thành công, đáp đúng 15000/phòng/tháng với dữ liệu mô phỏng. Bằng chứng tasks/week7-provider-check.json.
- 69/69 unit (12 suites), backend build và eslint file sửa đạt. File riêng .local/render-gemini.env chuẩn bị cho Render, không commit.
- Cần cập nhật 5 biến trong Render rồi deploy và kiểm chatbot online. Chưa coi kết quả probe cục bộ là nghiệm thu hosting hoặc toàn bộ RAG/guardrails.

## Chuyển cọc gia hạn — 15/12/2026

- Bổ sung POST /admin/contracts/:id/deposit-transfers và mục chuyển cọc trong Cọc / Quyết toán. Chỉ từ hợp đồng ended sang bản gia hạn trực tiếp active, cùng phòng, ngày nối tiếp và cùng người đại diện; không tự chuyển lúc kích hoạt.
- Hợp đồng cũ phải đủ hóa đơn/kỳ nước, hết nợ và preview.ready=true. Kiểm expectedVersion, số tiền nguyên dương không vượt số dư nguồn hoặc cọc thỏa thuận còn nhận ở đích.
- Khóa room → hợp đồng nguồn → đích → hóa đơn; hai bút toán deposit_transfer_out/in trong cùng transaction, idempotency trên nguồn và mã liên kết ở đích. Không tạo Payment, không coi là doanh thu hay hoàn tiền thực; sự kiện nguồn liên kết targetEventId, sự kiện đích ghi sourceContractId.
- Preview thêm depositTransferredIn/Out và renewalTarget. depositReceived ở đích gồm cọc chuyển vào; UI ghi rõ Cọc nhận và chuyển vào. Chưa hỗ trợ đảo chuyển cọc; endpoint đảo cọc hiện tại không chấp nhận hai loại sự kiện chuyển. Không thay/xóa bút toán để sửa sai.
- Kiểm DB thử riêng: 15/15 E2E gồm phân quyền, còn nợ, vượt số dư, sai đích, retry đồng thời, đổi payload cùng mã, số dư hai bên và không tạo phiếu thu. 71/71 unit; backend/frontend build và lint phần sửa đạt. UI 360/1280px mở đúng mục, chặn xác nhận thiếu điều kiện, không tràn ngang/pageerror; chưa kiểm click ghi chuyển cọc bằng browser.
- Bằng chứng tasks/week7-transfer-api-result.json, week7-transfer-unit-result.json, week7-transfer-browser-check.json. Không có migration mới; không ghi chuyển cọc trên hosting. Cần backend/frontend mới đồng bộ trước dùng, không rollback backend cũ sau phát sinh transfer vì công thức cũ không hiểu sự kiện chuyển.
- Nhật ký chatbot mới đã kiểm online: responseSource=llm, providerAttempted=true, providerFailed=false, nước đúng; tasks/week7-chat-provenance-hosting.json.
- TD-03 đã bổ sung chuyển cọc trong phạm vi trên; còn điều chỉnh kỳ đã chốt và hồi quy sâu tuần 8. W7-05 còn bộ demo cuối và Word; tuần 7 chưa hoàn tất toàn bộ.

## Đảo chuyển cọc — 18/12/2026

Không thêm migration. Hai event kind deposit_transfer_in_reversed/out_reversed cần backend mới để tính đúng số dư; sau khi sử dụng không rollback backend về bản chưa hỗ trợ. Kiểm nghiệp vụ bằng dữ liệu mô phỏng trên DB riêng; chưa ghi đảo chuyển trên hosting.

## Điều chỉnh bàn giao nội kỳ ngày 18/12/2026

Không thêm migration. Dùng financial_events.room_month_corrected với amount 0 để lưu snapshot phân bổ trước/sau và actor. Điều kiện chỉ cho các hóa đơn đã hủy và hợp đồng chưa quyết toán. Triển khai backend/frontend đồng bộ; kiểm UI và clarification-guard sau deploy. Không thử ghi điều chỉnh trên hồ sơ hosting chỉ để kiểm phiên bản.
