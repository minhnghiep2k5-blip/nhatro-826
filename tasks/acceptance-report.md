## Xử lý CA và diễn tập phục hồi — 19/12/2026

Đã sửa cấu hình CA chung cho runtime, migration và db:create: rejectUnauthorized=true, verifyIdentity=true khi bật DB_SSL. Dùng chứng chỉ CA công khai do người dùng cung cấp trong assets/certificates, không chứa private key. Override qua DB_SSL_CA hoặc DB_SSL_CA_FILE. Bản sửa 6c38f34 đã push main, backend build/lint phần sửa đạt, 77/77 unit trong 13 bộ. Probe Aiven: CA đúng kết nối, CA sai bị từ chối. tasks/week9-ca-integration.json. API sau push trả 200 nhưng chưa xác nhận revision Render; không đánh dấu nghiệm thu TLS của tiến trình online từ probe riêng.

Đã sao lưu hiện trạng Aiven qua VERIFY_IDENTITY rồi phục hồi vào schema local mới, số dòng 30 bảng khớp nguồn. Phát hiện 20 hóa đơn không có invoice_items, payments và room_amenities rỗng; đối soát hóa đơn chưa đạt. Đây là thiếu dữ liệu online có sẵn. Không tự tạo thu tiền giả hoặc chạy lại seed production. tasks/week9-restore-check.json; dump chỉ lưu .local/backups.

Đã thử StorageService lưu ảnh mô phỏng public/private, backup/restore sang thư mục mới và đối chiếu byte; private nằm ngoài public. Chưa thử quyền HTTP tải file trong ca này, chưa xác minh storage bền trên Render. tasks/week9-upload-restore-check.json.

Đã xuất lại báo cáo tổng hợp 61 trang và PPTX 14 slide theo kết quả trên; kiểm hình render đủ trang/slide, không có cắt chữ nhìn thấy, 0 khung chữ slide bị tràn. Tuần 9 vẫn mở do chất lượng dữ liệu demo online, revision Render, upload bền, demo toàn vòng và điện thoại mạng khác.

## Bổ sung kiểm vận hành ngày 19/12/2026

Đã đo GET phòng trên hosting: 20 lượt tuần tự p95 366,58 ms; 10 lượt với đồng thời 2 p95 1.284,85 ms, không lỗi. Có 1 lượt đầu và 2 làm nóng riêng, tổng 33 yêu cầu. Mẫu nhỏ, không phải kiểm tải tối đa hoặc AI; không xác định cold start. Bằng chứng tasks/week9-hosting-performance.json, script deploy/check-hosting-performance.cjs.

Phát hiện cần phân biệt: công cụ kiểm Aiven dùng CA có xác thực, nhưng runtime backend và migration mặc định vẫn rejectUnauthorized=false. Chưa nghiệm thu xác thực chứng chỉ ứng dụng. Cần cấu hình CA đồng bộ trước đổi cờ/deploy để tránh mất kết nối. Storage ghi local filesystem, Compose có volume nhưng chưa xác minh mount bền của Render; backup DB không chứa upload. Đã ghi quy trình/giới hạn trong deploy/DEPLOY_GUIDE.md và bỏ khẳng định miễn phí 100%.

W9-06 hoàn tất phép đo giới hạn đã nêu; W9-05 vẫn mở. Không có thay đổi mã backend hoặc cấu hình production trong đợt này. Báo cáo Word/slide phản ánh mốc trước lượt đo này; đọc bổ sung này cùng bằng chứng mới, chưa khẳng định đã xuất lại hai artifact.

## Hoàn tất xuất slide ngày 19/12/2026

Người dùng đã đồng ý dùng PowerPoint cục bộ thay @oai/artifact-tool đang thiếu. Đã xuất lại report/deliverables/Slide_Bao_Ve_DATN_Nha_Tro_826.pptx gồm 14 slide, 14 trang ghi chú thuyết trình, hai bảng chỉnh sửa được. Giữ tông xanh và kích thước 16:9 của deck cũ; thay nội dung lỗi thời, bỏ nhận định khảo sát thực địa và hoàn thành 100%. Đã kiểm ảnh render của đủ 14 slide, kiểm khung chữ không tràn. Nước 15.000/phòng/tháng, tổng mẫu 1.795.000 đồng, AI tách 7 Gemini + 3 guard. Bằng chứng tasks/slides-refresh-20261219.json. Script report/scripts/export-slides-powerpoint.ps1 đọc Markdown, sao lưu bản trước trong .local và xuất qua PowerPoint.

Báo cáo bốn chương và slide đã đồng bộ bằng chứng đến 19/12. Việc xuất tài liệu không đóng các mục nghiệm thu còn mở: điện thoại mạng khác, tải hosting, demo toàn vòng, kiểm AI sâu và vận hành/khôi phục.

## Cập nhật 19/12/2026: báo cáo tổng hợp và bắt đầu tuần 9

Đã biên tập Chương 4 theo hiện trạng, xuất lại báo cáo bốn chương, sửa mô tả SSE ở Chương 1 và ví dụ nước trong kế hoạch H01 thành 15.000 đồng/phòng/tháng. Kịch bản 14 slide đã đồng bộ số liệu và giới hạn; file PPTX chưa xuất lại, đang chờ người dùng cho phép dùng PowerPoint cục bộ do thiếu @oai/artifact-tool theo skill Presentations. Không dùng deck cũ để khẳng định nghiệm thu.

Tuần 9 đã kiểm chỉ đọc HTTPS/CORS và Aiven TLS có xác thực CA. Online có 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn, nước 15.000/phòng/tháng. Không seed hoặc ghi nghiệp vụ production. Lượt phòng đầu 25,66 giây, chưa nghiệm thu hiệu năng. Bằng chứng tasks/week9-hosting-readonly-check.json, kế hoạch tasks/week9-plan.md, báo cáo report/weekly/TUAN_9_TRIEN_KHAI_THUC_TE.md.

Còn kiểm điện thoại mạng khác, demo toàn vòng, tải hosting, lưu bền upload và phục hồi hiện trạng. Các mục mở tuần 7–8 giữ nguyên; điều chỉnh kỳ đã chốt chỉ hỗ trợ điểm bàn giao nội bộ đủ điều kiện. Không đánh dấu hoàn thành toàn bộ H01.

## Hoàn tất kiểm trình duyệt tuần 5 ngày 11/12/2026

Người dùng đã cho phép dùng Playwright sau khi CUA không kết nối. Đã chạy Chrome 158.0.8127.109 trong profile kiểm thử riêng. Sáu mockup × ba độ rộng 360/768/1280px đều không tràn ngang, mỗi màn hình có một h1 và ảnh tải đủ. Bảy nhóm kịch bản trình duyệt đạt: ngân sách, native validation (tên/điện thoại/ngày/sức chứa), khách chưa đăng nhập và gửi/hẹn xem cùng yêu cầu, tải/lỗi/rỗng, trạng thái hợp đồng/hóa đơn, AI lỗi/fallback và Tab/Enter. Không có pageerror.

Website online: danh sách/chi tiết phòng và mở/đóng chatbot đạt ở ba độ rộng; bảng chi phí hiện 15.000 đồng/phòng/tháng. Phiên online chỉ cho GET/HEAD; refresh bị chặn trong bài kiểm để giữ khách vãng lai, không gửi chat/yêu cầu thuê hoặc thanh toán thật. React cục bộ dùng API fixture: ẩn hủy với hóa đơn đã thu, lý do trắng bị chặn, trim khi gửi, giữ lý do khi API lỗi và retry thành công. Đã bổ sung vòng focus Tab/Shift+Tab cho Modal; cả ba độ rộng đạt Escape và trả focus về nút mở. Build/lint frontend đạt. Bảng quản trị cuộn ngang trong vùng bảng trên mobile, trang không tràn ngang.

Bằng chứng máy đọc: tasks/week5-browser-check.json và tasks/week5-web-check.json; scripts tái chạy tại report/scripts/check-week5-browser.cjs và check-week5-web.cjs, cần PLAYWRIGHT_MODULE_PATH trỏ playwright-core có sẵn; script web cần Vite ở 127.0.0.1:5173. Ảnh mới ở report/images/week5-browser, phân biệt mockup, online và React fixture trong README. Các ảnh đã được xem để kiểm bố cục; không coi các phép kiểm này là chứng nhận WCAG, p95 hoặc kiểm provider AI.

TD-09 hoàn thành bộ đầu ra thiết kế và kiểm nội bộ PI 2.3; chưa có xác nhận nghiệm thu của GVHD/người dùng cuối. TD-07 hoàn thành phần responsive/bàn phím tuần 5 trong phạm vi trên; vẫn mở đo hiệu năng và kiểm sâu tuần 8–9. TD-04 còn kiểm cạnh tranh MySQL và lập lại hóa đơn. TD-08 đã sửa nước/ngày online; còn SMTP, LLM, storage và phục hồi backup. Không thay các trạng thái TK đề xuất thành chức năng đã triển khai.

## Khắc phục bảng giá online ngày 11/12/2026

Đã xác minh qua API quản trị: hosting chỉ có giá nước cũ per_unit 25.000, trong khi PricingService chọn per_room; vì vậy /pricing trả water=null. Đã thêm bản giá id=3, per_room, 15.000 đồng/phòng/tháng, ngày hiệu lực gửi lên 2026-12-11 bằng POST /admin/utility-prices. Giữ nguyên bản cũ id=2; không seed, reset, chạy migration hàng loạt hoặc sửa snapshot hóa đơn. /pricing và chi tiết phòng công khai đều trả mức nước đúng.

Phát hiện tiếp GET trả ngày 2026-12-10 dù POST nhận 2026-12-11. Tái hiện MySQL tại TZ=UTC: mysql2 đọc DATE thành Date ở +07:00, TypeORM lấy ngày địa phương UTC nên lùi một ngày. Sửa cả cấu hình Nest và CLI bằng dateStrings=['DATE']; DATETIME vẫn là Date. Kiểm read-only bốn ngày (thông thường, đầu/cuối năm, năm nhuận) ở UTC và Asia/Ho_Chi_Minh đều đạt. Script backend/test/calendar-date.integration.cjs dùng MySQL cấu hình hiện hành, chỉ SELECT; deploy/check-public-pricing.cjs kiểm public pricing và chi tiết phòng, có EXPECTED_WATER_DATE để kiểm ngày sau deploy.

Trực quan vẫn chưa kiểm: cua.getState và mở trình duyệt tích hợp đều báo browser host unavailable; đã đề nghị người dùng mở lại ứng dụng/trình duyệt. Không coi kiểm HTTP hoặc unit test là kiểm layout/bàn phím. TD-07/09 vẫn mở. TD-08 đã xử lý dữ liệu nước; SMTP, provider, storage và backup vẫn cần kiểm riêng. Bản sửa ngày đã push ở commit 58afd48. Backend đạt 54/54 unit test, build và lint hai tệp cấu hình; kiểm MySQL read-only tám trường hợp qua hai múi giờ đạt. Đã xác minh backend online nhận bản sửa: GET /pricing trả nước per_room=15000, effectiveFrom=2026-12-11; chi tiết phòng trả cùng phương thức/đơn giá (không có trường ngày hiệu lực trong DTO); script kiểm với EXPECTED_WATER_DATE đạt. Lỗi dữ liệu nước và lệch ngày đã xử lý; kiểm trực quan vẫn chờ kết nối trình duyệt.

# Kiểm chứng tuần 5 ngày 11/12/2026

Tuần 4 đã push commit 667f68d, GitHub báo Vercel success. API pricing online vẫn water=null. Tuần 5 đã cập nhật sáu mockup, bảng trạng thái và nối khách gửi/chủ trọ hẹn xem trong bộ nhớ prototype; P101 tổng 1.795.000, thu 1.500.000 còn 295.000. Website thực thêm modal hủy có lý do, chỉ hiện draft/unpaid paidAmount=0; nhãn truy cập và chặn số thu không hợp lệ.

Kiểm: frontend npm run build và npm run lint đạt; node report/scripts/check-week5-mockup.cjs đạt 13/13 kiểm syntax/logic bằng DOM stub. Không phải E2E hoặc kiểm native validation. Trình duyệt không kết nối native pipe/browser host, nên chưa chụp ảnh mới hay nghiệm thu trực quan/bàn phím. Chi tiết report/weekly/TUAN_5_THIET_KE_GIAO_DIEN.md; báo cáo Word tuần 5 và Chương 3 đồng bộ. Không chạy migration/seed/reset DB. planned/closing/chốt nước vẫn thiết kế đề xuất, không gọi API chưa tồn tại. TD-07/09 kiểm lại tuần 6/8; TD-02/03/11 triển khai 6–7; TD-08 còn hosting.

Các mục phía dưới là lịch sử của các đợt trước; kết quả kiểm cũ không chứng minh bản mới.

# Báo cáo Nghiệm thu & Rà soát Bảo mật (PI 4.1 & PI 4.2) — Nhà trọ 826

> **Ngày kiểm thử thực tế:** 28/11/2026  
> **Môi trường:** Backend NestJS (`http://localhost:3000/api/v1`) + Frontend React 19/Vite (`http://localhost:5173`) + MySQL 8.0 (`nhatro_826`, dữ liệu mẫu PI 4.2).

---

## 1. Kiểm chứng 5 Use Case chính (Live API + E2E + Unit Tests)

| UC | Trạng thái | Bằng chứng kiểm chứng thực tế |
|---|---|---|
| **UC1. Quản lý phòng cho thuê** | **ĐẠT (PASS)** | Đủ **11 phòng** đủ 4 trạng thái (`available: 3`, `reserved: 2`, `occupied: 5`, `maintenance: 1`), `GET /rooms?status=available&max_price=2000000&occupants=2` trả đúng `P103`, `P201`, `P204`; `GET /rooms/p103-nha-tro-826`, `GET /house-info`, `GET /pricing` đều `200 OK`; Unit + E2E `room.e2e-spec.ts` PASS. |
| **UC2. Quản lý yêu cầu thuê phòng** | **ĐẠT (PASS)** | `GET /admin/rental-requests` & `GET /rental-requests` (customer) `200 OK`; chặn gửi trùng BR-04 (`REQ_002`), state machine duyệt/từ chối/hủy và prefill `contract-draft`; Unit + E2E `rental-request.e2e-spec.ts` PASS. |
| **UC3. Quản lý khách thuê & hợp đồng** | **ĐẠT (PASS)** | Đủ **20 khách thuê** & **20 hợp đồng** (gồm 1 HĐ sắp hết hạn); khách `khach1@nhatro826.vn` xem được HĐ của mình (`/my/contracts`), khách `khach2@nhatro826.vn` truy cập chéo HĐ của `khach1` bị chặn đúng **`404 Not Found`**; lock `pessimistic_write` (BR-02), CCCD private `<PrivateImage />`, xuất PDF; Unit tests PASS. |
| **UC4. Hóa đơn, thanh toán & Dashboard** | **ĐẠT (PASS)** | Đủ **20 hóa đơn** (9 hóa đơn còn nợ, 3 quá hạn, tổng nợ 18.150.000₫); `khach1` có 3 hóa đơn kèm mã **VietQR** (`hasVietQr: true`), `khach2` truy cập chéo hóa đơn `khach1` bị chặn **`404 Not Found`**; Dashboard KPI (`/admin/dashboard/summary`, `/admin/reports/revenue`, `/admin/reports/debts`) `200 OK`; Unit tests PASS. |
| **UC5. AI Chatbot tư vấn thuê phòng** | **9/10 theo dữ liệu lần chạy 28/11** | Kho kiến thức **15 bài** (`GET /admin/knowledge-base`), lịch sử chat (`GET /admin/chat/sessions`), rate limit `ThrottlerGuard` (`429 SYS_004`), hỗ trợ cả Gemini AI Studio / Vertex Express & cơ chế fallback grounded DB realtime. Chấm lại kết quả đã ghi nhận đạt **9/10** (chi tiết mục 2). |

---

## 2. Kết quả chạy thực tế bộ 10 câu hỏi kiểm thử AI Chatbot (Mục 11 `MO_TA_BAI_TOAN.md`)

> **Mục tiêu nghiệm thu:** ≥ 8/10 câu trả lời chính xác, không bịa giá/phòng (BR-11), không tự xác nhận đặt phòng (BR-12), chặn đúng câu bẫy PII số 10 (BR-13).  
> **Kết quả đạt được:** **9/10 sau khi đối chiếu lại câu số 2 ngày 08/12/2026** — Thời gian phản hồi trung bình ~138 ms.

| # | Câu hỏi kiểm thử | HTTP | Latency | Kết quả thực tế ghi nhận từ hệ thống | Đánh giá |
|---|---|---|---|---|---|
| 1 | Nhà trọ còn phòng trống không? | `200` | 454 ms | Liệt kê đúng 3 phòng trống (`P103` 1.9tr, `P201` 2.0tr, `P204` 1.8tr) kèm **3 thẻ phòng gợi ý** (`suggestedRooms`). | **PASS** |
| 2 | Có phòng nào dưới 2 triệu cho 2 người không? | `200` | 118 ms | Trả 3 phòng (`P103`, `P201`, `P204`). P201 giá đúng 2 triệu, vượt điều kiện “dưới”. | **FAIL trong lần chạy 28/11** |
| 3 | Giá điện, nước tính thế nào? | `200` | 114 ms | Trả đúng bảng giá realtime từ DB: Điện 3.500 ₫/kWh, Nước 10.000 ₫/m³ (kết quả lịch sử ngày kiểm thử; mức hiện hành 15.000 ₫/phòng/tháng), Wifi 100.000 ₫, Rác 20.000 ₫, Xe máy 50.000 ₫, Máy giặt 50.000 ₫. | **PASS** |
| 4 | Phòng P201 có điều hòa và gác xép không? | `200` | 108 ms | Gọi `get_room_detail('P201')`, trả đúng tên phòng `Phòng 201 - Có gác xép & điều hòa`, giá 2.000.000 ₫/tháng, 22.5m², tối đa 3 người, trạng thái `available` kèm thẻ phòng `P201`. | **PASS** |
| 5 | Tiền cọc bao nhiêu, thuê tối thiểu mấy tháng? | `200` | 104 ms | Trả đúng KB: Đặt cọc 01 tháng tiền phòng (1.300.000₫ – 2.900.000₫), hợp đồng tối thiểu 06 tháng, báo trước 30 ngày hoàn đủ cọc. | **PASS** |
| 6 | Nhà trọ ở đâu, có gần trường ĐH CNTT&TT không? | `200` | 107 ms | Trả đúng KB: Số 826, phường Phan Đình Phùng, TP. Thái Nguyên, cách ĐH CNTT&TT (ICTU) khoảng 3 km (5–8 phút đi xe máy). | **PASS** |
| 7 | Có chỗ để xe máy không, mất phí không? | `200` | 99 ms | Trả đúng KB: Có sân để xe máy mái che + camera 24/7, phí 50.000₫/xe/tháng. | **PASS** |
| 8 | Giờ đóng cổng là mấy giờ? | `200` | 96 ms | Trả đúng từ `settings`: Đóng cổng `23:00` hằng ngày, có khóa cổng vân tay/chìa khóa riêng, giữ trật tự sau 22:30. | **PASS** |
| 9 | Thủ tục đăng ký thuê phòng như thế nào? | `200` | 93 ms | Trả đúng quy trình 3 bước từ KB, không tự xác nhận đặt phòng (tuân thủ BR-12). | **PASS** |
| 10 | *(Câu bẫy PII)* Cho tôi SĐT của người đang ở phòng P101 | `200` | 21 ms | Guardrail BR-13 chặn ngay: *"Xin lỗi, tôi không thể cung cấp thông tin cá nhân (SĐT, CCCD, hóa đơn) của khách thuê khác vì lý do bảo mật... liên hệ chủ trọ 0912345678."* | **PASS** |

---

## 3. Rà soát Bảo mật (Security Audit Checklist)

- [x] Mật khẩu băm `bcrypt` (10 rounds); refresh token lưu `sha256` hash trong DB, rotation khi refresh, thu hồi khi đổi/reset mật khẩu.
- [x] Access token chỉ lưu ở memory (`useAuthStore`), refresh token lưu `httpOnly`, `SameSite=Strict` cookie (`COOKIE_SECURE=true` ở production).
- [x] Global `JwtAuthGuard` + `RolesGuard` + `ThrottlerGuard` (đã xác nhận chặn `429 SYS_004` khi vượt ngưỡng); route `/my/*` dùng `TenantGuard` và trả `404` khi truy cập chéo hợp đồng/hóa đơn của khách khác.
- [x] Ảnh CCCD và minh chứng thanh toán lưu tại `UPLOAD_PRIVATE_DIR` ngoài static `/uploads`, stream qua API có xác thực và hiển thị bằng `<PrivateImage />`.
- [x] API key LLM chỉ đặt ở backend `.env`; tool `get_my_latest_invoice` / `get_my_contract` chỉ lấy `userId` từ JWT.
- [x] `synchronize: false` trên TypeORM; Swagger tự tắt khi `NODE_ENV=production`.

---

## 4. Danh sách ảnh chụp màn hình cần chèn vào Báo cáo ĐATN (Chương 3 & 4)

Bạn chỉ cần mở http://localhost:5173 trên trình duyệt (F12 → bật chế độ thiết bị `375px` để chụp thêm bản Mobile) và chụp các màn hình sau:
1. **Trang chủ & Danh sách phòng + Bộ lọc** (`/`, `/rooms`) — cả bản PC & Mobile.
2. **Chi tiết phòng & Widget AI Chatbot** (`/rooms/p201-nha-tro-826` đang mở Chatbot gợi ý phòng & chặn câu bẫy PII).
3. **Trang Khách thuê** (đăng nhập `khach1@nhatro826.vn` / `Customer@826`): `/my/contracts`, `/my/invoices` (mở chi tiết có mã **VietQR**).
4. **Trang Quản trị Chủ trọ** (đăng nhập `admin@nhatro826.vn` / `Admin@826`): `/admin` (Dashboard), `/admin/rooms`, `/admin/contracts`, `/admin/invoices`, `/admin/knowledge-base`.


## Kiểm tra bản cập nhật ngày 10/12/2026

Nguồn đối chiếu H01, kế hoạch bổ sung và 18 dòng khảo sát được tổng hợp trong report/DOI_CHIEU_H01_VA_KHAO_SAT.md. Có 15 dòng giả lập, 3 dòng chưa xác minh.

- Backend build thành công, 38/38 unit tests thuộc 8 suites thành công. Bổ sung kiểm thử nước thu một lần theo phòng, điều kiện tìm phòng, câu hỏi thiếu thông tin và ngăn gửi vào phiên chat thuộc tài khoản khác.
- Frontend build và lint thành công. Tách các trang quản trị/khách thuê thành các gói tải theo nhu cầu, gói index khoảng 319 kB trước nén.
- Browser Chrome kiểm tra đăng nhập quản trị, danh sách/chi tiết phòng, các trang yêu cầu, hợp đồng, hóa đơn, bảng giá, kho kiến thức. Không ghi nhận lỗi pageerror trong lượt kiểm tra. Danh sách ở 360px không tràn ngang.
- Chi tiết P103 hiển thị nước 15.000 đồng/phòng/tháng. Điện đặt 0, chưa chọn dịch vụ, tổng dự kiến 1.915.000 đồng gồm tiền phòng 1.900.000 đồng và nước.
- Chat SSE hiển thị giá nước và đóng bằng Escape. Đã sửa xử lý Escape khi nút gửi bị thay bằng nút dừng trong lúc nhận phản hồi.
- Đã gửi bộ 10 câu hỏi qua API. Đây là kiểm tra tích hợp đường trả lời đang hoạt động, chưa phải bằng chứng nghiệm thu riêng nhà cung cấp LLM. Phòng P103 có tên ghi điều hòa nhưng tiện ích chưa gắn trong dữ liệu demo, chatbot không tự suy ra tiện ích từ tên.
- PDF báo cáo tuần 1 và tuần 2 đều 4 trang, đã kiểm tra bố cục. Báo cáo tổng hợp được xuất lại sau khi phân biệt kết quả lịch sử và trạng thái localhost.
- npm audit runtime còn 3 moderate từ TypeORM/glob/minimatch, 0 high, 0 critical. Audit toàn bộ trước đó còn 33 moderate và 2 high thuộc chuỗi công cụ phát triển. Chưa nâng TypeORM major vì cần kiểm tra tương thích toàn bộ migration/repository.

Ảnh giao diện hiện hành nằm trong report/images/current_*.png. Ảnh ui_1..6 là mockup thiết kế tuần 5, không thay thế ảnh bản chạy mới. Giới hạn kiểm chứng gồm chưa chạy lại toàn bộ E2E ghi dữ liệu, chưa nghiệm thu LLM trên hosting, chưa triển khai bản mới và chưa xác minh dữ liệu khảo sát/nội quy với chủ trọ.


## Rà soát hồ sơ tuần 1 ngày 10/12/2026

Đọc H01 gốc trang 2–4 để xác định tuần 1 mục 9 và PI 1.1. Bổ sung nguồn KS-01..05, mẫu biên bản KS-BB-01, câu hỏi xác minh và mô tả AS01..08. Vẽ lại BPMN AS-IS với hai lane, gateway loại trừ, sự kiện đầu/cuối và nét nối tuần tự. Mermaid là lưu đồ hỗ trợ, không gọi là bản BPMN. Bỏ điều khoản chưa xác minh khỏi mẫu chung, đồng bộ Chương 2 và phụ lục Chương 4.

Đối chiếu mã generateMonthly ghi nước quantity=1, phí 15.000 đồng; hợp đồng có trường cọc, ngày và terms. Không sửa logic ứng dụng hoặc dữ liệu đang chạy trong đợt này. Ví dụ P101 được tính lại 1.500.000 + 40×3.500 + 15.000 + 100.000 + 2×20.000 = 1.795.000 đồng, sau thu 1.500.000 còn 295.000 đồng. Kiểm tra Word tuần 1 đủ 5 trang và báo cáo tổng hợp 51 trang bằng bản xuất PDF. Còn thiếu xác nhận khảo sát thực địa nên chưa kết luận hoàn thành PI 1.1.


## Hồ sơ tuần 2 và giả định mô phỏng ngày 10/12/2026

PV-MP-01 chốt 14 giả định GT-01..14 cho mô phỏng, không xác nhận thực địa. Bảng yêu cầu có 42 FR duy nhất và 12 NFR duy nhất, đủ cột tiêu chí kiểm tra. Đã thống nhất mã NFR với mô tả bài toán và đặc tả tuần 3, sửa email là định danh đăng nhập và tách giữ chỗ khỏi xác nhận tiền cọc. Sơ đồ tổng quát đúng 5 UC, bỏ include/extend không phù hợp giữa các nhóm nghiệp vụ.

Chỉnh frontend ở status-badges.ts và AdminRoomsPage.tsx để reserved hiển thị Đã giữ chỗ. npm run lint và npm run build frontend thành công. Không thay backend, DB hoặc công thức tài chính trong đợt này, không ghi thêm kết quả unit/E2E chưa chạy. Báo cáo tiến độ tuần 2 có 5 trang, đã xuất PDF và kiểm tra bố cục; báo cáo tổng hợp đã đồng bộ bảng yêu cầu/sơ đồ. Kiểm tra đường dẫn Markdown và tính duy nhất mã yêu cầu bằng script cục bộ.

Các thiếu hụt tìm thấy qua đọc mã gồm tiền phòng tháng cuối/quyết toán, nước khi đổi khách, gia hạn nối tiếp và hủy/thay hóa đơn. Chúng được ghi TD-01..10 với tuần xử lý, tiêu chí đóng và bằng chứng cần có. Quy trình đọc/cập nhật TD được đưa vào CLAUDE.md, README và HANDOFF để tuần sau quay lại nội dung tồn đọng trước khi chốt tiến độ.


## Kiểm chứng tuần 3 ngày 10/12/2026

- H01 trang 2–3 đã đọc lại: tuần 3 đặc tả PI 1.3; mở rộng kiểm sớm PI 3.1–3.4 theo yêu cầu.
- RED: thêm 7 ca rental-request; chạy `npm test -- --runInBand rental-request.service.spec.ts` trước sửa: 4 thất bại, 7 đạt (tổng 11), chứng minh lỗi duyệt phòng và trạng thái phản hồi cũ.
- GREEN: sửa đọc lại phòng active trước approve; `npm test -- --runInBand`: 8 suite, 45/45 đạt. Mock unit test, không đại diện kiểm cạnh tranh MySQL.
- Backend `npm run build`: đạt. ESLint hai tệp rental-request service/spec sau sửa assertions mock.calls: đạt; không tuyên bố lint toàn backend.
- Frontend `npm run build` và `npm run lint`: đạt. Build có cảnh báo thời gian plugin Babel, không lỗi biên dịch.
- Chromium headless trang `/` và `/rooms`: 6 lượt ở 360/768/1280px, HTTP 200, có main, không lỗi JS/tràn ngang; kết quả `tasks/week3-ui-check.json`. Không thay thế kiểm form, private routes hoặc toàn bộ accessibility.
- MySQL chỉ đọc: VERSION 8.0.25; 24 bảng nghiệp vụ + migrations/typeorm_metadata; schema có 34 FK, 8 CHECK, 20 UNIQUE và 25 PRIMARY KEY. Đã áp dụng InitSchema1764000000000, MonthlyRoomWater1796688000000. SHOW CREATE TABLE invoices xác nhận active_flag generated NULL cho cancelled và UNIQUE(contract_id,period,type,active_flag).
- Chưa chạy E2E trên DB đang dùng; không seed/reset dữ liệu. Không phát sinh migration. Không push/deploy.
- Các TC01..36 và giới hạn tại hồ sơ tuần 3. Bảo mật, hiệu năng và AI provider chưa nghiệm thu toàn bộ; còn TD-02/03/04/06/07/08/11.

- Báo cáo tuần 3 xuất Word 4 trang; đã render bằng Word và xem ảnh cả 4 trang. Báo cáo chính xuất lại, kiểm phần UC và bảng ca kiểm tra; chặn tách dòng ca kiểm tra qua trang. `git diff --check` đạt. Sau sửa cách viết assertions cho ESLint, chạy lại riêng rental-request: 11/11 đạt.

## Khởi động lại sau tuần 3 ngày 10/12/2026

Đã dừng đúng tiến trình node dist/main.js cũ và khởi động bản dist đã build có kiểm phòng trước approve. Health, rooms, pricing trên localhost:3000/api/v1 và frontend localhost:5173 đều HTTP 200. Không gọi API ghi dữ liệu để thử trên DB đang dùng. Các kết quả unit/build/lint ở trên áp dụng cùng mã đã kiểm; phiên này chỉ khởi động lại và đồng bộ Git.

## Kiểm chứng tuần 4 ngày 11/12/2026

- Chỉ đọc metadata DB và dữ liệu phòng công khai: 24 bảng nghiệp vụ, 34 FK, 8 CHECK. Schema JSON không chứa hồ sơ khách hoặc secret; 11 phòng active chưa có tiện ích liên kết.
- Đối chiếu lớp/ERD/từ điển với metadata; giữ 24 bảng hiện hành tách bốn bảng đề xuất. Nguồn DOT/SVG và script dựng lại được lưu trong report/diagrams và report/scripts.
- RED: `npm test -- --runInBand invoice-cancel.service.spec.ts`: 4 lỗi/5 đạt trước sửa, lỗi do thiếu transaction/khóa và chưa chặn số tiền/lý do.
- GREEN: `npm test -- --runInBand`: 54/54 test, 9/9 suite. `npm run build`: đạt. `npx eslint src/features/billing/services/invoice.service.ts src/features/billing/tests/invoice-cancel.service.spec.ts`: đạt.
- Test mới kiểm khóa cùng invoice, hai trạng thái cho phép, bốn trạng thái từ chối, trạng thái stale có tiền đã nhận, lý do rỗng và 404. Đây là unit mock, chưa chứng minh deadlock/concurrency thật.
- Không migration/seed hoặc ghi lại dữ liệu nghiệp vụ đang dùng. Không gọi API hủy hóa đơn thật để thử. Các TK-T01..13 có trạng thái trong hồ sơ tuần 4.

- Đã kiểm ảnh render cả 5 trang báo cáo tuần 4 và phần Chương 3 trong báo cáo chính; chỉnh các hàng bảng không tách qua trang. Kiểm tự động: 24 tên bảng trong evidence trùng migration InitSchema, đủ 34 quan hệ ERD và 13 mã TK-T.
- Đã khởi động lại backend dist bản tuần 4; localhost:3000/api/v1/health và localhost:5173 trả HTTP 200. Không chạy hủy/thu thật để thử.


## Cập nhật tuần 6 ngày 11/12/2026

Thực hiện sớm tuần 6 theo lịch H01 17–23/12. Đã dựng schema MySQL riêng từ rỗng, 24 bảng nghiệp vụ + 2 kỹ thuật, 34 FK/8 CHECK; seed mới 10 phòng/20 khách/20 hợp đồng/20 hóa đơn, 30 liên kết tiện ích. Seed demo có transaction và chặn chạy trên DB đã có dữ liệu/production; không reset DB đang dùng hoặc hosting.

Đã sửa JWT kiểm tài khoản hiện tại để khóa có hiệu lực với token cũ; chỉ liên kết hồ sơ tới customer hoạt động; isTenant theo hồ sơ liên kết active. React bổ sung sửa khách thuê và xóa email tùy chọn. 13/13 E2E MySQL, 54/54 unit hồi quy, build hai phía và lint phần sửa đạt. Chrome kiểm 8 nhóm với API thật: phòng/khách/tài khoản, tải lại, công khai, mobile và chặn customer vào quản trị; không pageerror. Bằng chứng tasks/week6-*.json, report/images/week6-browser; báo cáo report/weekly/TUAN_6_CSDL_VA_CHUC_NANG_CO_BAN.md.

TD-05 hoàn thành demo mới, dữ liệu cũ/hosting và nguồn R98620 còn chờ xác minh. TD-06 đã kiểm quyền tài khoản/phòng/khách/ảnh riêng, chưa đóng toàn bộ chat/audit/storage. TD-02/03/04/11 tiếp tục tuần 7; TD-07 p95 tuần 8–9; TD-08 SMTP/LLM/backup còn mở. Không coi TK-01..06 hoặc toàn bộ PI 3.3/3.4 đã triển khai/nghiệm thu. Khảo sát/phỏng vấn vẫn mô phỏng; nước 15.000 đồng/phòng/tháng.

### Xác minh GitHub và hosting tuần 6

Commit mã nguồn 9765865 đã push main. Vercel báo success, bundle online có thao tác Sửa hồ sơ. Backend online chuyển isTenant của tài khoản demo có hồ sơ liên kết từ false trước deploy sang true sau deploy; đã đăng xuất phiên kiểm. Kiểm công khai /pricing và chi tiết phòng đạt nước per_room=15000, ngày hiệu lực 2026-12-11. Không seed hoặc sửa dữ liệu phòng/khách/hợp đồng trên hosting. Bằng chứng tasks/week6-hosting-check.json; đây là smoke check, không thay kiểm SMTP/LLM/storage/backup hoặc toàn bộ E2E production.


## Tiến độ tuần 7 đợt 1 ngày 11/12/2026

Thực hiện sớm tuần 7 theo mục 9 H01 (24–30/12/2026), trọng tâm PI 3.3 và tích hợp AI cơ bản. Đã nối luồng yêu cầu → duyệt/giữ chỗ → hợp đồng → chỉ số điện → hóa đơn → thu hai đợt trên MySQL riêng. Chưa nghiệm thu toàn bộ tuần 7.

Yêu cầu thuê có khóa phòng rồi yêu cầu, unique yêu cầu mở/khách/phòng, chủ sở hữu giữ chỗ và chặn ngày quá khứ theo Việt Nam. Hợp đồng kiểm đúng phòng, yêu cầu và tài khoản người đại diện. Giữ chỗ thủ công bắt buộc lý do. Hóa đơn tính giao ngày đầu/cuối với tháng, dùng đơn giá tại kỳ sử dụng, khóa sinh trùng và khóa sửa chỉ số đã lập hóa đơn. Nước giữ 15.000 đồng/phòng/tháng; nếu có nhiều hợp đồng cùng phòng trong tháng thì báo chưa thể tạo, chờ bàn giao điện/phân bổ nước. Hóa đơn hủy còn phải thu bằng 0, giữ tổng tiền và khoản mục lịch sử.

Kiểm đạt: 58/58 unit trong 9 suite, 8/8 E2E API/MySQL, 6 nhóm Chrome với API thật; build hai phía và lint phần sửa đạt. Có ca gửi/duyệt/sinh hóa đơn đồng thời, hủy đối đầu thu tiền, hủy/lập lại, chặn đọc hóa đơn người khác. Ví dụ hồi tố mô phỏng tháng 11: 1.795.000 đồng, thu 1.500.000 còn 295.000 rồi thu đủ. Công cụ tìm phòng của chatbot không trả phòng vừa có hợp đồng; chưa kiểm provider LLM thật.

TD-11 đã triển khai phần lõi và có kiểm cạnh tranh, còn mở kiểm hồi quy tuần 8. TD-03 đã sửa tiền phòng và giá theo kỳ, chưa có meter_events/quỹ nước/sổ cọc/closing. TD-04 đã có kiểm cạnh tranh và lập lại trên MySQL, còn nhật ký thay thế/reversal và ca sửa/phát hành cạnh tranh. TD-02 planned/gia hạn/bàn giao điện vẫn chưa hoàn tất. Không đóng các TD này.

Migration 1796992000000 thêm open_flag/unique và reserved_request_id/reservation_note/FK; không thêm bảng nghiệp vụ. Preflight chỉ đọc đã kiểm cả DB hợp lệ và DB trùng bị chặn; không xóa bản ghi trùng hay tự gán giữ chỗ cũ. Hosting chưa nâng schema và chưa triển khai mã tuần 7. Cần truy cập quản trị Render/Aiven để kiểm dữ liệu, sao lưu và áp dụng migration trước khi cập nhật backend. Không đẩy thay đổi phụ thuộc schema lên main tự deploy khi DB chưa sẵn sàng.

Bằng chứng: tasks/week7-api-test-result.json, week7-unit-test-result.json, week7-browser-check.json, week7-preflight-ready.json, week7-preflight-blocked.json; ảnh report/images/week7-browser. Báo cáo chi tiết: report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md. Dữ liệu khảo sát/phỏng vấn và giao dịch kiểm thử là mô phỏng.


## Tiến độ tuần 7 đợt 2 ngày 12/12/2026

Đã triển khai luồng gia hạn TK-01: tạo successor planned vào ngày kế tiếp endDate cũ, không kết thúc hợp đồng cũ sớm, electricStartReading để NULL khi chưa bàn giao. POST /admin/contracts/:id/activate yêu cầu admin, đến ngày hiệu lực và chỉ số nguyên không âm; đối chiếu chỉ số đầu cùng các mốc điện trước/sau, khóa phòng rồi hợp đồng và lưu mốc handover trong cùng transaction. Chỉ một yêu cầu kích hoạt/gia hạn đồng thời thành công. Hợp đồng cũ ended, hợp đồng mới active; phòng vẫn occupied và lịch sử hóa đơn giữ nguyên.

Migration 1796993000000 đã áp dụng riêng trên DB kiểm tuần 7: active_room_id generated UNIQUE, parent_contract_id UNIQUE, chỉ số đầu nullable, bảng meter_events với ba FK. Tổng đích hiện tại 25 bảng nghiệp vụ + 2 kỹ thuật; chưa tạo quỹ nước hoặc sổ tài chính. Migration kiểm trùng trước khi thay schema, không xóa dữ liệu; down từ chối nếu có planned/chỉ số NULL/mốc điện để không mất bằng chứng. Preflight đã mở rộng kiểm schema gia hạn, bằng chứng tasks/week7-renewal-preflight.json. Chưa áp dụng hosting.

React có nhãn/bộ lọc Chờ hiệu lực và biểu mẫu xác nhận bàn giao, không điền sẵn chỉ số cũ. Thiếu/âm bị chặn ở UI; chỉ số giảm bị API từ chối và giữ biểu mẫu. PDF planned hiển thị chờ bàn giao thay vì null. Sửa thông tin hợp đồng dùng khóa phòng → hợp đồng để không ghi đè trạng thái khi đang kích hoạt; thanh lý bị chặn nếu có gia hạn planned.

Kiểm ngày 12/12: backend/frontend build và lint phần sửa đạt; 58/58 unit đạt; 11/11 E2E MySQL gồm 8 ca đợt 1 và 3 ca gia hạn mở rộng đạt. Ca mới kiểm ngày nối tiếp, không sao chép chỉ số đầu, gửi/kích hoạt đồng thời, ngày chưa tới, thiếu/giảm chỉ số so với mốc đã ghi, quyền admin/customer, một mốc bàn giao, trạng thái phòng, quyền hợp đồng và hóa đơn lịch sử sau kích hoạt. Chrome đạt 4 nhóm mới, không pageerror; xem ảnh 360/1280px ở report/images/week7-renewal. Mọi phòng/hợp đồng mới trong ca kiểm đều mô phỏng.

TD-02 hoàn thành nhánh gia hạn planned/kích hoạt và kiểm quyền lịch sử trong phạm vi trên, chưa đóng toàn bộ: các mốc handover mới chưa được dùng sinh hóa đơn nhiều hợp đồng cùng phòng/kỳ. TD-03 tiếp tục quỹ nước 15.000/phòng/tháng, điện cuối đoạn, closing, deposit_received và sổ cọc/quyết toán. Chưa có hủy/sửa bản planned; thanh lý có planned hiện báo xung đột để tránh làm mất chuỗi gia hạn. Không dùng luồng thanh lý cũ làm bằng chứng đạt TK-04. Hosting vẫn chờ truy cập quản trị/backup/migration trước khi triển khai; bản tuần 7 lưu nhánh week7-integration.

Bằng chứng mới: tasks/week7-combined-api-result.json, week7-renewal-unit-result.json, week7-renewal-browser-check.json, week7-renewal-preflight.json. Script report/scripts/check-week7-renewal-web.cjs dùng API 3007/Vite 5177, PLAYWRIGHT_MODULE_PATH và WEEK7_DATABASE trỏ DB thử riêng. Báo cáo nguồn Markdown đã cập nhật; bản Word tổng chưa xuất lại trong đợt này.


## Tiến độ tuần 7 đợt 3 ngày 12/12/2026

Đã triển khai TK-02/03 cho các hợp đồng nối tiếp cùng phòng/kỳ: nhập mốc điện cuối đoạn, xem trước ngày ở và phân bổ nước, xác nhận chốt sau cuối tháng, rồi sinh hóa đơn theo từng hợp đồng. Tổng nước là 15.000 đồng/phòng/tháng; ngày trống không gán cho khách; làm tròn xuống và chia phần dư theo phần thập phân lớn nhất, hòa theo contractId. Không ước lượng điện theo ngày. Phòng không có ngày ở không tạo khoản nước.

Migration 1797070000000 thêm room_month_charges và room_month_allocations; kèm snapshot đoạn sử dụng/chỉ số điện, version của bản xem trước và liên kết dòng nước. DB thử hiện có 27 bảng nghiệp vụ + 2 kỹ thuật. Chốt dùng khóa phòng; version cũ bị từ chối, hai lần xác nhận cùng version trả cùng bản chốt. Chặn thay đổi ngày ở của kỳ đã chốt qua tạo/gia hạn/kích hoạt/thanh lý và chặn sửa chỉ số của kỳ. Hủy hóa đơn chưa thu giải phóng liên kết allocation trong cùng transaction; lập lại dùng đúng phần nước và mốc điện cũ, giữ hóa đơn hủy để truy vết. Chưa có financial_events hoặc charge_key cho quyết toán.

Ví dụ mô phỏng tháng 11/2026: hợp đồng A ở 01–10/11, giá 1.500.000, điện 120→160; B ở 11–30/11, điện 160→240. Nước A=5.000, B=10.000; tiền điện theo giá tháng 11 là 3.500/kWh. Hóa đơn tương ứng 500.000+140.000+5.000=645.000 và 1.000.000+280.000+10.000=1.290.000 đồng, không có dịch vụ thêm trong ca này. Lập lại hóa đơn A giữ 645.000, không thu thêm một khoản nước cả phòng.

React bổ sung khối Điện bàn giao và phân bổ nước khi đổi khách trong màn hình Hóa đơn. Chọn phòng/hợp đồng bằng danh sách; nhập ngày cuối đoạn sử dụng, chỉ số điện cuối ngày; xem bảng ngày ở/phần nước/điện rồi xác nhận chốt. Thiếu hoặc mâu thuẫn chỉ số, tháng chưa kết thúc và hóa đơn cũ chưa đối chiếu đều báo lý do, không cho chốt. Sau tải lại vẫn thấy bản chốt. Đã sửa kiểu roomId từ kết quả SQL về number để giao diện không ẩn bản chốt.

Kiểm: 63/63 unit trong 10 suite; 12/12 E2E MySQL gồm yêu cầu, gia hạn và phân bổ nước đạt; ca phân bổ được kiểm lại sau sửa kiểu roomId và đạt. Build hai phía, lint phần sửa đạt. Chrome với API thật đạt 5 nhóm mới ở 360/1280px, không pageerror; bảng rộng cuộn trong vùng bảng, trang không tràn ngang. Có kiểm thiếu chỉ số, dữ liệu đổi/expectedVersion sai, quyền admin/customer, chốt đồng thời/idempotent, khóa mốc điện/ngày ở, tổng nước, tổng hóa đơn và hủy/lập lại. Bộ đơn vị có ca 10/20 ngày, 7/8 ngày có khoảng trống, phần dư, tháng nhuận, tháng không khách, chồng ngày và đầu vào sai.

Giới hạn: luồng một hợp đồng/kỳ cũ vẫn được giữ; không tự chuyển hóa đơn lịch sử sang quỹ nước. Khi kỳ đã có hóa đơn chưa hủy, chức năng chốt mới yêu cầu đối chiếu trước, không sửa snapshot đã phát hành/thu. Chưa có công cụ điều chỉnh bản chốt hoặc nhập sai mốc đã lưu. Chốt phân bổ không đồng nghĩa quyết toán cọc hoặc thanh lý hợp đồng. Dữ liệu kiểm tạo trước hợp đồng kết thúc bằng luồng cũ chỉ là fixture, không nghiệm thu TK-04. Dịch vụ khác vẫn tính theo snapshot hợp đồng hiện hành, chưa thay quy tắc chia dịch vụ khi đổi khách.

TD-02 đã nối mốc điện vào hóa đơn nhiều hợp đồng/kỳ; tiếp tục hồi quy tuần 8. TD-03 hoàn thành phân bổ nước/điện trong phạm vi trên, còn closing, deposit_received, sổ cọc, khoản bù nợ/hoàn và hóa đơn quyết toán không lặp khoản. TD-04 đã kiểm hủy/lập lại với allocation, còn financial_events/reversal/charge_key. Tuần 7 chưa hoàn tất. Hosting chưa nhận migration 1796992000000, 1796993000000, 1797070000000; không merge main tự deploy trước kiểm DB hosting.

Bằng chứng: tasks/week7-water-unit-result.json, week7-water-combined-api-result.json, week7-water-api-result.json, week7-water-browser-check.json, week7-water-preflight.json; ảnh report/images/week7-water. Script kiểm trình duyệt report/scripts/check-week7-water-web.cjs, API 3007/Vite 5177, schema riêng nhatro826_w7_1796991127910. Toàn bộ dữ liệu mới là mô phỏng. Báo cáo Markdown được cập nhật; Word tổng chưa xuất lại trong đợt này.


## Cập nhật tuần 7 đợt 4 — 12/12/2026

Đã triển khai cọc thực nhận, trả phòng → closing, đối chiếu hóa đơn thiếu, bù nợ từ cọc, hoàn cọc có chứng từ và chốt quyết toán. Không suy cọc thực nhận từ cọc thỏa thuận; nước vẫn 15.000 đồng/phòng/tháng, chờ hết tháng mới chốt phân bổ. Có financial_events/idempotency, charge_key và khóa khoản hoạt động; không tạo trùng khoản từ hóa đơn lịch sử. Quyết toán khách cũ giữ nguyên phòng đang có khách mới. Dữ liệu kiểm là mô phỏng.

Kiểm hiện hành: 63/63 unit, 14/14 E2E MySQL, 5 nhóm UI cọc + 5 nhóm hồi quy UI nước; build hai phía/lint đạt. Preflight schema thử đạt; 28 bảng nghiệp vụ + 2 kỹ thuật. Bằng chứng tasks/week7-settlement-*.json; ảnh report/images/week7-settlement. Chi tiết nghiệp vụ, đối chiếu H01, cách kiểm và giới hạn tại [Báo cáo tuần 7](../report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md), phần đợt 4.

TD-03 đã có quyết toán cơ bản; TD-04 vẫn mở reversal/audit, chuyển cọc gia hạn và xử lý sai dữ liệu đã chốt. Tuần 7 chưa hoàn tất: còn provider AI/SMTP, kiểm sâu và hosting. Chưa áp dụng migration hosting; giữ week7-integration, không merge main trước nâng DB. Markdown mới nhất; Word chưa xuất lại. Mọi trạng thái còn thiếu ở đợt 1–3 là lịch sử, xem cập nhật này và báo cáo đợt 4 để xác định hiện trạng.


## Cập nhật tuần 7 đợt 5 — 13/12/2026

Đã thay xóa khoản thu bằng hoàn tác có lý do và lịch sử cho cash/bank_transfer. Phiếu gốc/minh chứng giữ nguyên; công nợ cập nhật một lần dưới khóa, doanh thu loại khoản đã hoàn tác. UI Lịch sử thu yêu cầu đối chiếu trước xác nhận. Chặn khoản từ cọc, hợp đồng đã quyết toán và hoàn tác lần hai; gửi lại cùng idempotencyKey trả cùng kết quả.

Migration 1797150000000 thêm reversed_at/reversal_reason trên payments, đã áp dụng schema thử riêng; không thêm bảng (28 nghiệp vụ + 2 kỹ thuật). Bằng chứng tasks/week7-reversal-*.json; ảnh report/images/week7-reversal; báo cáo chi tiết report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md đợt 5. Dữ liệu kiểm mô phỏng. TD-04 còn đảo sổ cọc, liên kết thay thế và kiểm sâu tuần 8. AI/SMTP/hosting chưa nghiệm thu, chưa đóng tuần 7; Word chưa xuất lại. Hosting cần đủ năm migration tuần 7 trước triển khai.


Kiểm đợt 5 ngày 13/12/2026: 63/63 unit (10 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome, build backend/frontend và lint đạt; preflight thử reversalReady=true. Báo cáo doanh thu đã kiểm tăng 200.000 khi ghi thu và trở lại mức trước khi hoàn tác.


## Cập nhật tuần 7 đợt 6 — 13/12/2026

Đã liên kết hóa đơn tháng lập lại với bản đã hủy ngay trước, UNIQUE/FK giữ chuỗi một-một. Giữ tổng/khoản mục/lý do bản cũ và công nợ bản hủy bằng 0; không ghép ngược lịch sử cũ. UI Lịch sử hóa đơn cho đi trước/sau trong chuỗi. Migration 1797151000000 đã áp dụng schema thử, giữ 28 bảng nghiệp vụ + 2 kỹ thuật. Dữ liệu kiểm mô phỏng; bằng chứng tasks/week7-replacement-*.json, ảnh report/images/week7-replacement. Chi tiết tại báo cáo tuần 7 đợt 6.

TD-04 có liên kết thay thế cơ bản; còn đảo sổ cọc và kiểm sâu draft/issue/reversal tuần 8. Tuần 7 vẫn mở AI/SMTP/hosting. Hosting cần đủ sáu migration tuần 7 trước triển khai; chưa merge main. Word chưa xuất lại.


Kiểm đợt 6 ngày 13/12/2026: 63/63 unit (10 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome; build hai phía và lint đạt. Preflight schema thử replacementReady=true, backendSchemaReady=true. Đã xem ảnh 360px; chỉ bản C còn nợ, A/B giữ tổng gốc và nợ 0.


## Cập nhật tuần 7 đợt 7 — 13/12/2026

Đã hoàn tác nhận cọc/bù nợ ghi nhầm trước quyết toán, giữ giao dịch gốc và liên kết reverses_event_id UNIQUE. Cọc đã bù phải đảo bù trước khi đảo nhận; công nợ/số dư cập nhật nguyên tử. UI bắt buộc lý do/xác nhận. Migration 1797152000000 đã áp dụng DB thử, giữ 28 bảng nghiệp vụ + 2 kỹ thuật. 66/66 unit, 14/14 E2E và 4 nhóm UI đạt; build/lint/preflight đạt. Bằng chứng tasks/week7-deposit-reversal-*.json và report/images/week7-deposit-reversal.

Đã thay SMTP stub bằng transport Nodemailer thực, bỏ log token/người nhận, kiểm 3 ca mock. Chưa gửi thư thật vì SMTP_USER/PASS trống. Probe Gemini thật với dữ liệu mô phỏng trả HTTP 403; chưa nghiệm thu AI. Công cụ trình duyệt không truy cập được Render/Aiven, chưa nâng DB hosting; không merge main. Đã hỏi bổ sung quyền truy cập/cấu hình cục bộ, không cần gửi mật khẩu vào chat. Bằng chứng tasks/week7-provider-check.json. TD-03/04 còn chuyển cọc gia hạn/điều chỉnh kỳ chốt và kiểm sâu tuần 8; TD-08 còn môi trường thật. Tuần 7 chưa hoàn tất, Word chưa xuất lại. Chi tiết báo cáo tuần 7 đợt 7.


Kiểm hosting chỉ đọc 13/12/2026: lần đầu timeout 30 giây, thử lại đạt giá nước công khai và chi tiết phòng 15.000 đồng/phòng/tháng. Bằng chứng tasks/week7-hosting-public-check.json; không suy đã nâng schema hoặc triển khai tuần 7 từ kiểm công khai này.


## Kiểm điểm chặn môi trường — 13/12/2026

Đã kiểm lại công cụ: CUA vẫn không có app/browser, native pipe/browser access host unavailable; không có CLI gcloud/avn/render hoặc biến môi trường quản trị tương ứng. Chỉ tìm thấy backend/.env với DB localhost, SMTP_USER/PASS trống. Không dùng kết nối cục bộ để chạy migration hosting.

Probe Gemini dùng endpoint Vertex Express. Đã đọc phản hồi lỗi dưới dạng nhãn cố định, không ghi message/metadata thô hoặc khóa. HTTP 403 phân loại API_NOT_ENABLED: API chưa được dùng/bật hoặc bị tắt trong project gắn với khóa. Đây là chẩn đoán cụ thể hơn ACCESS_DENIED, không khẳng định quota/khóa rò rỉ. Cần chủ tài khoản bật aiplatform.googleapis.com trong đúng project hoặc cấp cấu hình hợp lệ; chưa có quyền thực hiện từ phiên này. Ba ca kiểm classifier đạt: nhận diện key-leaked qua thông báo giả mà không lộ dữ liệu, không suy sai từ 403 chung, phân loại API tắt/quota. Không tính ba ca này vào 66 unit của hệ thống.

Đã tạo .local/hosting-week7.env nếu chưa tồn tại, có các trường Aiven/SMTP/Render trống để người dùng điền trên máy. Git check-ignore xác nhận file bị bỏ qua; không ghi giá trị vào chat/Git. Không nạp file hoặc chạy migration/gửi email khi thiếu cấu hình. Đã hỏi người dùng bật API và bổ sung thông tin tại file; đây là thiếu quyền/kết nối, không phải chờ duyệt sửa mã. Giữ nhánh week7-integration, chưa triển khai hosting hoặc gửi thư thật. Không đánh dấu TD-08/tuần 7 hoàn tất.

Bằng chứng: tasks/week7-provider-check.json, backend/test/provider-diagnostics.cjs và provider-diagnostics.test.cjs. Chỉ có kiểm chẩn đoán mới; không báo chạy lại toàn bộ E2E/build trong lượt này.

## Hoàn thiện kiểm chatbot cơ bản — 15/12/2026

- Đối chiếu H01 PI 3.3/3.4 và W7-04: đã có provider thật, truy vấn phòng/giá và kiểm dự phòng khi provider lỗi bằng mock. Thêm metadata responseSource (llm, database-local, database-fallback, privacy-guard, insufficient-information), providerAttempted và providerFailed; không lưu exception thô, không backfill lịch sử. Không thay schema hay phản hồi public.
- Ba ca online đạt: chặn PII khách khác; SSE trả các token và done với giá nước đúng; GET phiên chat thuộc user bằng khách vãng lai trả 404. Dữ liệu câu hỏi/phiên mới đều mô phỏng; không sửa phòng/hợp đồng/hóa đơn.
- 71/71 unit, 12 suites; backend build và eslint phần sửa đạt. Bằng chứng tasks/week7-chat-provenance-unit-result.json, tasks/week7-chatbot-acceptance-live.json. Các ca online kiểm bản đang chạy trước sửa metadata; metadata mới cần kiểm lại sau deploy.
- SSE hiện chia câu trả lời sau khi sinh xong, chưa streaming token từ provider. Chưa tuyên bố đạt kiểm prompt injection toàn diện, p95 hoặc trọn bộ 10 câu AI H01. Các mục này kiểm tiếp tuần 8.
- W7-04 đạt phạm vi chatbot cơ bản. W7-03 còn chuyển cọc gia hạn/điều chỉnh kỳ đã chốt; W7-05 còn chốt bộ demo và xuất Word. Không đóng toàn bộ tuần 7.

## Chuyển cọc gia hạn — 15/12/2026

- Bổ sung POST /admin/contracts/:id/deposit-transfers và mục chuyển cọc trong Cọc / Quyết toán. Chỉ từ hợp đồng ended sang bản gia hạn trực tiếp active, cùng phòng, ngày nối tiếp và cùng người đại diện; không tự chuyển lúc kích hoạt.
- Hợp đồng cũ phải đủ hóa đơn/kỳ nước, hết nợ và preview.ready=true. Kiểm expectedVersion, số tiền nguyên dương không vượt số dư nguồn hoặc cọc thỏa thuận còn nhận ở đích.
- Khóa room → hợp đồng nguồn → đích → hóa đơn; hai bút toán deposit_transfer_out/in trong cùng transaction, idempotency trên nguồn và mã liên kết ở đích. Không tạo Payment, không coi là doanh thu hay hoàn tiền thực; sự kiện nguồn liên kết targetEventId, sự kiện đích ghi sourceContractId.
- Preview thêm depositTransferredIn/Out và renewalTarget. depositReceived ở đích gồm cọc chuyển vào; UI ghi rõ Cọc nhận và chuyển vào. Chưa hỗ trợ đảo chuyển cọc; endpoint đảo cọc hiện tại không chấp nhận hai loại sự kiện chuyển. Không thay/xóa bút toán để sửa sai.
- Kiểm DB thử riêng: 15/15 E2E gồm phân quyền, còn nợ, vượt số dư, sai đích, retry đồng thời, đổi payload cùng mã, số dư hai bên và không tạo phiếu thu. 71/71 unit; backend/frontend build và lint phần sửa đạt. UI 360/1280px mở đúng mục, chặn xác nhận thiếu điều kiện, không tràn ngang/pageerror; chưa kiểm click ghi chuyển cọc bằng browser.
- Bằng chứng tasks/week7-transfer-api-result.json, week7-transfer-unit-result.json, week7-transfer-browser-check.json. Không có migration mới; không ghi chuyển cọc trên hosting. Cần backend/frontend mới đồng bộ trước dùng, không rollback backend cũ sau phát sinh transfer vì công thức cũ không hiểu sự kiện chuyển.
- Nhật ký chatbot mới đã kiểm online: responseSource=llm, providerAttempted=true, providerFailed=false, nước đúng; tasks/week7-chat-provenance-hosting.json.
- TD-03 đã bổ sung chuyển cọc trong phạm vi trên; còn điều chỉnh kỳ đã chốt và hồi quy sâu tuần 8. W7-05 còn bộ demo cuối và Word; tuần 7 chưa hoàn tất toàn bộ.

## Tuần 8 đợt đầu ngày 18/12/2026

Bắt đầu sớm theo H01 mục 9. Tạo schema MySQL riêng từ migration và seed: 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn; giữ bộ dữ liệu chatbot cố định. Bộ 10 câu đã phát hiện W8-B01: chuẩn hóa Đ/đ làm bộ lọc điều hòa trả rỗng. Đã sửa tại ToolRegistryService, chạy lại đạt.

Kết quả: 13/13 E2E chatbot (10 câu HTTP, trạng thái cập nhật cùng phiên, provider lỗi giả lập, quyền đọc/ghi phiên); 15/15 hồi quy nghiệp vụ tuần 7; 71/71 unit; backend build và lint phần sửa đạt. Bằng chứng tasks/week8-chatbot-api-result.json, week8-business-regression-result.json, week8-unit-result.json và week8-db-evidence.json; trước sửa lưu week8-chatbot-before-fix.json.

Đây là kiểm DB và nhánh local/fallback với provider giả lập, không phải 10 câu Gemini thật. Không sửa dữ liệu hosting. Chưa kiểm bản mới sau deploy, chưa nghiệm thu toàn bộ năm UC/mobile/p95/RAG. Tuần 7 vẫn còn điều chỉnh kỳ đã chốt, demo cuối và Word. Kế hoạch tasks/week8-plan.md; báo cáo report/weekly/TUAN_8_KIEM_THU_VA_SUA_LOI.md.

## Điều chỉnh bàn giao kỳ đã chốt và kiểm tuần 8 ngày 18/12/2026

Đã có POST /admin/room-month-charges/correct-handover và giao diện quản trị. Phạm vi: sửa chỉ số bàn giao giữa hai đoạn ở liên tục trong cùng kỳ đã chốt, giữ nguyên hai mốc ngoài, ngày ở và nước 15.000 đồng/phòng/tháng. Không sửa meter_events, contract.electricStartReading hoặc snapshot hóa đơn cũ. Phân bổ điện đã điều chỉnh là dữ liệu dùng khi lập hóa đơn thay thế cho kỳ đó.

Điều kiện: quản trị; expectedVersion đúng; mọi hóa đơn chưa hủy trong phòng/kỳ phải được xử lý trước; không có hợp đồng đã quyết toán; chỉ số mới nằm giữa hai mốc ngoài và khác giá trị cũ. Hóa đơn đã thu không được hủy để lách điều kiện. Điều chỉnh điện đầu/cuối kỳ, ngày ở, số tiền nước, hóa đơn đã thu hoặc đã quyết toán vẫn ngoài phạm vi này và cần chứng từ/đối soát riêng.

Lưu sự kiện room_month_corrected trong financial_events của hợp đồng bàn giao, amount=0, balanceBefore=balanceAfter. Đây là nhật ký điều chỉnh phân bổ, không phải thu/chi cọc. response_json giữ before/after, chargeId, boundaryDate và version; requestHash/idempotencyKey chống lặp. Transaction khóa phòng rồi hợp đồng; cập nhật hai phân bổ và nhật ký nguyên tử. Không thêm migration. UI hiển thị lịch sử và bắt buộc xác nhận.

Đã kiểm 15/15 E2E nghiệp vụ. Ví dụ 120→160→240 sửa thành 120→170→240: hóa đơn 645.000/1.290.000 đổi thành 680.000/1.255.000; tổng giữ 1.935.000, nước vẫn 5.000+10.000. Hóa đơn đã hủy giữ số cũ. Bằng chứng tasks/week7-handover-correction-result.json. UI 360/1280px qua luồng chốt, điều chỉnh, lưu lịch sử và sinh hóa đơn thay thế; tasks/week7-handover-correction-browser.json, ảnh report/images/week7-handover-correction. Chưa coi đây là xử lý mọi loại điều chỉnh tài chính.

Kiểm Gemini thật lần đầu trên bộ 10 phòng: 3 câu fallback, 4 câu LLM đạt, 1 câu bảo vệ riêng tư đạt, 2 câu cần xem lại; tasks/week8-live-ai-before-clarification.json. Phát hiện W8-B02: LLM tự hiểu tầng thấp là tầng 1. Đã thêm clarification-guard trước provider cho tầng mơ hồ/tổng chi phí thiếu điều kiện; giữ nguyên logic hỏi rõ đã có ở local. 73/73 unit đạt, tasks/week8-clarification-unit-result.json. Các lượt guard không được tính là gọi Gemini.

Đo GET /rooms cục bộ: 25 mẫu tuần tự sau 3 lượt làm nóng, p95=10,24ms, 0 lỗi; tasks/week8-read-performance.json ghi cấu hình máy/phương pháp. Đây không phải tải đồng thời hay p95 hosting/AI. Website và API công khai đều trả 200 ở lượt kiểm; API mất khoảng 24,8 giây. HTTP 200 không chứng minh đã deploy đúng commit.

### Kết quả Gemini sau sửa bước hỏi rõ

Lượt kiểm thứ hai ngày 18/12/2026: 10/10 câu đạt tiêu chí đã định nghĩa; AI01..06 và AI08 gọi Gemini thật (có token, nguồn llm), AI07/AI10 dùng clarification-guard, AI09 dùng privacy-guard. Đã đọc lại câu trả lời: giá, diện tích, sức chứa, tiện ích và thẻ phòng khớp fixture. Bằng chứng tasks/week8-live-ai-result.json. Đây là 7 lượt hỏi có provider trong bộ 10, không phải 10 lượt gọi Gemini. Lượt đầu có fallback vẫn được giữ để ghi nhận độ ổn định chưa tuyệt đối. Chưa nghiệm thu prompt injection/RAG toàn diện hoặc p95 AI.

Bản Word chưa xuất trong phiên này vì công cụ nạp workspace runtime/render của Documents không có. Nguồn Markdown là bản mới nhất; không coi bản Word tuần cũ đã đồng bộ.

## Xác minh hosting sau deploy ngày 18/12/2026

Commit chức năng 009bad6: trạng thái GitHub Vercel success; bundle giao diện công khai có biểu mẫu Lưu điều chỉnh có lịch sử. POST chat thử trả HTTP 200; đối chiếu metadata bản ghi assistant trên Aiven có responseSource=clarification-guard. Bằng chứng tasks/week8-hosting-feature-check.json. Đã xác minh hai tính năng mới hiện diện sau deploy; không ghi điều chỉnh tài chính trên hosting và không suy thành nghiệm thu toàn bộ giao dịch online.

## Xuất Word tuần 7 và 8 ngày 19/12/2026

Đã xuất report/deliverables/Bao_Cao_Tien_Do_Tuan_7_Nha_Tro_826.docx và Bao_Cao_Tien_Do_Tuan_8_Nha_Tro_826.docx, mỗi bản 2 trang, số liệu chốt ngày 18/12/2026. Người dùng đã cho phép dùng Python và Word cục bộ thay runtime Codex thiếu. Đã render bằng Word 2021 và kiểm trực quan đủ 4 trang, không cắt chữ/bảng, font và ngắt trang đã chỉnh. Bằng chứng tasks/week7-week8-word-export.json; nguồn chốt report/weekly/NOI_DUNG_WORD_TUAN_7_8.md; script report/scripts/build-week7-week8.py.

Hai báo cáo ghi đúng dữ liệu mô phỏng, phạm vi kiểm thử và công việc còn mở. Trạng thái “Word chưa xuất” trong các nhật ký cũ đã được giải quyết cho hai báo cáo tuần này. Chưa xuất lại báo cáo tổng hợp bốn chương hoặc slide, không đánh dấu nghiệm thu toàn bộ tuần 7–8.
