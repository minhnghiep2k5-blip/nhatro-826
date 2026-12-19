## Cập nhật 19/12/2026: báo cáo tổng hợp và bắt đầu tuần 9

Đã biên tập Chương 4 theo hiện trạng, xuất lại báo cáo bốn chương, sửa mô tả SSE ở Chương 1 và ví dụ nước trong kế hoạch H01 thành 15.000 đồng/phòng/tháng. Kịch bản 14 slide đã đồng bộ số liệu và giới hạn; file PPTX chưa xuất lại, đang chờ người dùng cho phép dùng PowerPoint cục bộ do thiếu @oai/artifact-tool theo skill Presentations. Không dùng deck cũ để khẳng định nghiệm thu.

Tuần 9 đã kiểm chỉ đọc HTTPS/CORS và Aiven TLS có xác thực CA. Online có 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn, nước 15.000/phòng/tháng. Không seed hoặc ghi nghiệp vụ production. Lượt phòng đầu 25,66 giây, chưa nghiệm thu hiệu năng. Bằng chứng tasks/week9-hosting-readonly-check.json, kế hoạch tasks/week9-plan.md, báo cáo report/weekly/TUAN_9_TRIEN_KHAI_THUC_TE.md.

Còn kiểm điện thoại mạng khác, demo toàn vòng, tải hosting, lưu bền upload và phục hồi hiện trạng. Các mục mở tuần 7–8 giữ nguyên; điều chỉnh kỳ đã chốt chỉ hỗ trợ điểm bàn giao nội bộ đủ điều kiện. Không đánh dấu hoàn thành toàn bộ H01.

# Theo dõi nội dung cần cập nhật theo tuần

Ngày lập 10/12/2026. Đây là sổ theo dõi yêu cầu liên tuần, không phải lịch nhắc tự động. Mỗi khi bắt đầu một tuần, đọc các dòng đến hạn; khi kết thúc tuần, ghi kết quả, bằng chứng và tuần quay lại. Không đóng mục chỉ vì đã có tài liệu hoặc vì test của phần khác đã qua.

| Mã | Phát hiện ở tuần 1–3 | Liên quan | Tuần xử lý / kiểm chứng | Tiêu chí đóng | Trạng thái |
|---|---|---|---|---|---|
| TD-01 | Chi tiết nhánh lỗi và chuyển trạng thái 5 UC cần rà từng luồng | PI 1.3; toàn bộ FR | 3, kiểm thử lại 8 | Mỗi UC có tiền/hậu điều kiện, luồng chính, thay thế, lỗi và ca kiểm tra đúng API | Đã cập nhật đặc tả tuần 3 và 36 ca TC01..36; unit test 45/45 đạt toàn bộ suite, các ca CHỜ tiếp tục tuần 8 |
| TD-02 | Gia hạn tạo hợp đồng mới, nhưng cần xét ngày nối tiếp, sao chép chỉ số điện và truy cập hóa đơn cũ | FR-34/36/47, GT-11 | Thiết kế 4, thực hiện 7, kiểm thử 8 | Không chồng ngày, không thu điện trùng, giữ lịch sử và quyền xem đúng | Tuần 7 đợt 2: planned/ngày kế/kích hoạt bằng mốc điện và quyền lịch sử đã kiểm MySQL + UI. Đợt 3 đã nối mốc điện vào hóa đơn nhiều hợp đồng/kỳ; giữ mở hồi quy tuần 8 |
| TD-03 | Hàm tiền phòng hiện xét ngày bắt đầu; chưa có luồng hóa đơn quyết toán hoàn chỉnh và phân bổ nước khi đổi khách giữa kỳ | FR-34/42, BR-09, GT-09 | Đặc tả 3, thiết kế 4, thực hiện 7, kiểm thử 8 | Tiền phòng theo ngày đầu/cuối; tổng nước cùng phòng/tháng không thu trùng; quyết toán có bằng chứng | Tuần 7 đợt 4 đã có phân bổ nước, closing, cọc thực nhận, sổ cọc, bù nợ/hoàn và quyết toán cơ bản; 14/14 E2E tuần 7, 5 nhóm UI cọc đạt. 15/12 đã bổ sung chuyển cọc gia hạn có sổ đôi/idempotency và kiểm MySQL; 18/12 bổ sung đảo chuyển có liên kết và kiểm chặn thiếu số dư/quyết toán; đã thêm điều chỉnh điện bàn giao nội kỳ khi hóa đơn đã hủy; còn đầu/cuối kỳ, ngày ở, khoản đã thu/quyết toán và hồi quy sâu tuần 8 |
| TD-04 | Hủy/lập lại hóa đơn phải khớp khóa duy nhất theo hợp đồng/kỳ; hóa đơn đã thu không được hủy như hóa đơn chưa thu | FR-42/43/44 | 3–4, thực hiện 7, kiểm thử 8 | Ca hủy nháp/chưa thu, chặn hủy đã thu, lập lại có vết và không tạo hai khoản phải thu | Tuần 7 đã kiểm MySQL cạnh tranh/hủy/lập lại; đợt 4 thêm active_charge_key và sổ cọc idempotent. Đợt 5 thêm hoàn tác cash/bank_transfer có nhật ký; đợt 6 thêm liên kết thay thế; đợt 7 thêm đảo nhận/bù cọc trước quyết toán; còn kiểm sâu draft/issue tuần 8 |
| TD-05 | Bảng phòng và tiện ích demo chưa luôn khớp tên; không tự suy điều hòa từ tên | FR-10/14/52, GT-13 | 4, nhập dữ liệu 6, kiểm thử 8 | Mỗi phòng demo có bộ dữ liệu nhất quán; dữ liệu thực có nguồn xác nhận | Tuần 6: demo mới 10 phòng có 30 liên kết tiện ích, API kiểm P103 có điều hòa. DB cũ/hosting và R98620 chờ xác minh nguồn, chưa tự sửa/xóa |
| TD-06 | Xác thực, kho riêng tư và quyền đọc cần kiểm thử toàn luồng; còn cảnh báo dependency | NFR-01..05/10 | 6–8, xác nhận hosting 9 | Test truy cập chéo, không truy cập static CCCD, phiên chat đúng chủ sở hữu, đánh giá audit | Tuần 6: 13 E2E MySQL đạt, chặn token tài khoản khóa, liên kết sai, truy cập admin/ảnh riêng; còn chat ownership, dependency audit và storage hosting 8–9 |
| TD-07 | Mục tiêu hiệu năng chưa đo cùng môi trường chuẩn; thời gian fallback không đại diện LLM | NFR-06..09 | 5 kiểm UI, 8 đo, 9 đo lại hosting | Ghi bộ dữ liệu/máy/mạng, p95, lỗi và nguồn LLM; 360/768/1280px, bàn phím | Tuần 5 đã kiểm 6 mockup × 3 độ rộng, Tab/Enter và Modal Tab/Shift+Tab/Escape; online danh sách/chi tiết/chat đạt. Còn p95 và kiểm sâu tuần 8–9. SSE chia câu trả lời hoàn tất |
| TD-08 | Quên mật khẩu/email cần SMTP, AI cần nhà cung cấp, hosting và backup cần môi trường thật | FR-03/52/57; NFR-11/12; PI 4.1 | 7–9 | Kiểm tra email, AI tool-call, HTTPS, cookie/CORS và phục hồi bản sao lưu | 15/12: backup Aiven đã khôi phục/đối chiếu; 7 migration hosting đã áp dụng; email reset online người dùng nhận/đăng nhập đạt; Gemini online gọi get_pricing/search_rooms có token. Tiếp tục kiểm cookie/CORS, lưu trữ hosting và phục hồi vận hành tuần 8–9 |
| TD-09 | Chỉ mục 5 UC được giữ ở sơ đồ tổng quát; thiết kế chi tiết phải theo giả định mới | PI 2.1/2.2/2.3 | 4–5 | ERD/lớp/SOA và 6 mockup khớp FR/NFR, GT và quyền | Tuần 4 đã cập nhật lớp/ERD 34 FK, từ điển, SOA và AI theo mã; tuần 5 đã hoàn thành 6 mockup, luồng hai phía, kiểm trình duyệt/bàn phím và ảnh mới. Đạt đầu ra thiết kế nội bộ, chưa có nghiệm thu GVHD |
| TD-10 | Nguồn khảo sát thực địa chưa xác nhận | PI 1.1, GT-01..14 | Khi có chứng từ; rà lại 9–10 | Mẫu đã ẩn danh và xác nhận chủ trọ; ghi ngày nhận thật | Chỉ chốt mô phỏng, không chốt khảo sát thực địa |
| TD-11 | Duyệt/giữ chỗ chưa nguyên tử, chưa có chủ sở hữu giữ chỗ, gửi trùng đồng thời và ngày quá khứ cần kiểm | FR-20..24; NFR-03/10 | Đã sửa một phần 3; thiết kế 4, thực hiện 6–7, kiểm thử 8 | Chặn phòng không phù hợp và ghi dở dang; một yêu cầu mở/khách/phòng dưới cạnh tranh; ngày hợp lệ | Tuần 7 đã triển khai TK-06 và kiểm cạnh tranh trên MySQL: open_flag unique, reserved_request_id, khóa room/request, ngày theo VN; giữ mở hồi quy tuần 8 |

## Trình tự cập nhật bắt buộc khi làm tuần tiếp theo

1. Đọc H01, bàn giao hiện hành, phỏng vấn mô phỏng và bảng này.
2. Lấy các TD có tuần đến hạn, kiểm tra tài liệu và mã trước khi sửa.
3. Ghi một quyết định thống nhất, cập nhật nơi định nghĩa chuẩn rồi sửa các bản dẫn chiếu.
4. Chạy ca kiểm tra tương ứng khi có triển khai; lưu kết quả vào acceptance-report.md.
5. Đóng TD chỉ khi tiêu chí đã đủ. Nếu còn phụ thuộc, ghi rõ thiếu gì và mốc kiểm tra lại; cập nhật báo cáo tuần, Chương 2–4 và HANDOFF.

## Kết quả tuần 3 ngày 10/12/2026

Đã hoàn thành đầu ra đặc tả PI 1.3, chưa đóng toàn bộ TD-01 vì còn ca CHỜ. PI 3.1 đã kiểm schema hiện hành; 3.2 build và kiểm UI công khai; 3.3 sửa nhánh duyệt yêu cầu; 3.4 kiểm lại unit test quyền/AI. Chi tiết tại report/weekly/TUAN_3_DAC_TA_USE_CASE.md và tasks/acceptance-report.md. Tuần 4 ưu tiên TD-02/03/04/09/11. Có thể triển khai sớm sau khi đủ thiết kế, không phải chờ cứng tới tuần ghi trong lịch.

## Kết quả tuần 4 ngày 11/12/2026

PI 2.1/2.2 đã cập nhật thiết kế; TK-01..06 và TK-T01..13 là đầu vào triển khai. CSDL hiện hành 24 bảng, đích dự kiến 28 khi migration đủ điều kiện. TD-04 sửa một phần: 54/54 unit test trong 9 suite đạt, build/lint phần sửa đạt. Không đóng các TD chỉ vì đã có thiết kế; PI 2.3 tuần 5 tiếp tục mockup, TD-02/03/04/11 triển khai 6–7 và kiểm lại 8. Hosting vẫn cần quyền quản trị để xử lý nước null; không ghi triển khai online đã hoàn tất.

## Kết quả tuần 5 ngày 11/12/2026

Đã cập nhật sáu mockup PI 2.3, thêm góc nhìn chủ trọ đọc yêu cầu cùng phiên, các trạng thái lỗi/tải/rỗng/quyền và TK-01/03/04 dạng đề xuất. Website thực sửa modal hủy hóa đơn, nhãn bộ lọc và điều kiện thu tiền. Build/lint frontend và 13 kiểm logic prototype đạt. TD-04 đồng bộ UI nhưng chưa đóng kiểm cạnh tranh. TD-07/09 còn kiểm trình duyệt 360/768/1280px, bàn phím, validation và ảnh: native pipe/browser host đang unavailable, kiểm lại tuần 6/8. TD-08: tuần 4 đã push 667f68d, Vercel success nhưng API online water=null. Không coi dữ liệu hosting đã đúng. Chi tiết báo cáo tuần 5 và HANDOFF.

## Khắc phục bảng giá online ngày 11/12/2026

Đã xác minh qua API quản trị: hosting chỉ có giá nước cũ per_unit 25.000, trong khi PricingService chọn per_room; vì vậy /pricing trả water=null. Đã thêm bản giá id=3, per_room, 15.000 đồng/phòng/tháng, ngày hiệu lực gửi lên 2026-12-11 bằng POST /admin/utility-prices. Giữ nguyên bản cũ id=2; không seed, reset, chạy migration hàng loạt hoặc sửa snapshot hóa đơn. /pricing và chi tiết phòng công khai đều trả mức nước đúng.

Phát hiện tiếp GET trả ngày 2026-12-10 dù POST nhận 2026-12-11. Tái hiện MySQL tại TZ=UTC: mysql2 đọc DATE thành Date ở +07:00, TypeORM lấy ngày địa phương UTC nên lùi một ngày. Sửa cả cấu hình Nest và CLI bằng dateStrings=['DATE']; DATETIME vẫn là Date. Kiểm read-only bốn ngày (thông thường, đầu/cuối năm, năm nhuận) ở UTC và Asia/Ho_Chi_Minh đều đạt. Script backend/test/calendar-date.integration.cjs dùng MySQL cấu hình hiện hành, chỉ SELECT; deploy/check-public-pricing.cjs kiểm public pricing và chi tiết phòng, có EXPECTED_WATER_DATE để kiểm ngày sau deploy.

Trực quan vẫn chưa kiểm: cua.getState và mở trình duyệt tích hợp đều báo browser host unavailable; đã đề nghị người dùng mở lại ứng dụng/trình duyệt. Không coi kiểm HTTP hoặc unit test là kiểm layout/bàn phím. TD-07/09 vẫn mở. TD-08 đã xử lý dữ liệu nước; SMTP, provider, storage và backup vẫn cần kiểm riêng. Bản sửa ngày đã push ở commit 58afd48. Backend đạt 54/54 unit test, build và lint hai tệp cấu hình; kiểm MySQL read-only tám trường hợp qua hai múi giờ đạt. Đã xác minh backend online nhận bản sửa: GET /pricing trả nước per_room=15000, effectiveFrom=2026-12-11; chi tiết phòng trả cùng phương thức/đơn giá (không có trường ngày hiệu lực trong DTO); script kiểm với EXPECTED_WATER_DATE đạt. Lỗi dữ liệu nước và lệch ngày đã xử lý; kiểm trực quan vẫn chờ kết nối trình duyệt.

## Hoàn tất kiểm trình duyệt tuần 5 ngày 11/12/2026

Người dùng đã cho phép dùng Playwright sau khi CUA không kết nối. Đã chạy Chrome 158.0.8127.109 trong profile kiểm thử riêng. Sáu mockup × ba độ rộng 360/768/1280px đều không tràn ngang, mỗi màn hình có một h1 và ảnh tải đủ. Bảy nhóm kịch bản trình duyệt đạt: ngân sách, native validation (tên/điện thoại/ngày/sức chứa), khách chưa đăng nhập và gửi/hẹn xem cùng yêu cầu, tải/lỗi/rỗng, trạng thái hợp đồng/hóa đơn, AI lỗi/fallback và Tab/Enter. Không có pageerror.

Website online: danh sách/chi tiết phòng và mở/đóng chatbot đạt ở ba độ rộng; bảng chi phí hiện 15.000 đồng/phòng/tháng. Phiên online chỉ cho GET/HEAD; refresh bị chặn trong bài kiểm để giữ khách vãng lai, không gửi chat/yêu cầu thuê hoặc thanh toán thật. React cục bộ dùng API fixture: ẩn hủy với hóa đơn đã thu, lý do trắng bị chặn, trim khi gửi, giữ lý do khi API lỗi và retry thành công. Đã bổ sung vòng focus Tab/Shift+Tab cho Modal; cả ba độ rộng đạt Escape và trả focus về nút mở. Build/lint frontend đạt. Bảng quản trị cuộn ngang trong vùng bảng trên mobile, trang không tràn ngang.

Bằng chứng máy đọc: tasks/week5-browser-check.json và tasks/week5-web-check.json; scripts tái chạy tại report/scripts/check-week5-browser.cjs và check-week5-web.cjs, cần PLAYWRIGHT_MODULE_PATH trỏ playwright-core có sẵn; script web cần Vite ở 127.0.0.1:5173. Ảnh mới ở report/images/week5-browser, phân biệt mockup, online và React fixture trong README. Các ảnh đã được xem để kiểm bố cục; không coi các phép kiểm này là chứng nhận WCAG, p95 hoặc kiểm provider AI.

TD-09 hoàn thành bộ đầu ra thiết kế và kiểm nội bộ PI 2.3; chưa có xác nhận nghiệm thu của GVHD/người dùng cuối. TD-07 hoàn thành phần responsive/bàn phím tuần 5 trong phạm vi trên; vẫn mở đo hiệu năng và kiểm sâu tuần 8–9. TD-04 còn kiểm cạnh tranh MySQL và lập lại hóa đơn. TD-08 đã sửa nước/ngày online; còn SMTP, LLM, storage và phục hồi backup. Không thay các trạng thái TK đề xuất thành chức năng đã triển khai.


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


## Chốt hồ sơ ngày 13/12/2026

Đối chiếu lại kết quả đợt 4 đã kiểm ngày 12/12: 63 unit và 14 E2E đạt, UI cọc và nước đạt; cập nhật bảng TD-03/04/11 đầu tài liệu cho đúng hiện trạng. Không ghi đây là lần chạy kiểm mới. Chuẩn bị lưu mã, báo cáo và bằng chứng trên nhánh week7-integration; chưa triển khai hosting.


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


## Kiểm điểm chặn môi trường — 13/12/2026

Đã kiểm lại công cụ: CUA vẫn không có app/browser, native pipe/browser access host unavailable; không có CLI gcloud/avn/render hoặc biến môi trường quản trị tương ứng. Chỉ tìm thấy backend/.env với DB localhost, SMTP_USER/PASS trống. Không dùng kết nối cục bộ để chạy migration hosting.

Probe Gemini dùng endpoint Vertex Express. Đã đọc phản hồi lỗi dưới dạng nhãn cố định, không ghi message/metadata thô hoặc khóa. HTTP 403 phân loại API_NOT_ENABLED: API chưa được dùng/bật hoặc bị tắt trong project gắn với khóa. Đây là chẩn đoán cụ thể hơn ACCESS_DENIED, không khẳng định quota/khóa rò rỉ. Cần chủ tài khoản bật aiplatform.googleapis.com trong đúng project hoặc cấp cấu hình hợp lệ; chưa có quyền thực hiện từ phiên này. Ba ca kiểm classifier đạt: nhận diện key-leaked qua thông báo giả mà không lộ dữ liệu, không suy sai từ 403 chung, phân loại API tắt/quota. Không tính ba ca này vào 66 unit của hệ thống.

Đã tạo .local/hosting-week7.env nếu chưa tồn tại, có các trường Aiven/SMTP/Render trống để người dùng điền trên máy. Git check-ignore xác nhận file bị bỏ qua; không ghi giá trị vào chat/Git. Không nạp file hoặc chạy migration/gửi email khi thiếu cấu hình. Đã hỏi người dùng bật API và bổ sung thông tin tại file; đây là thiếu quyền/kết nối, không phải chờ duyệt sửa mã. Giữ nhánh week7-integration, chưa triển khai hosting hoặc gửi thư thật. Không đánh dấu TD-08/tuần 7 hoàn tất.

Bằng chứng: tasks/week7-provider-check.json, backend/test/provider-diagnostics.cjs và provider-diagnostics.test.cjs. Chỉ có kiểm chẩn đoán mới; không báo chạy lại toàn bộ E2E/build trong lượt này.


## Nâng CSDL hosting tuần 7 — 13/12/2026

- Người dùng đã Suspend Render; xác minh API trả 503 cùng thông báo suspended.
- Đã tạo backup mới qua VERIFY_IDENTITY, khôi phục vào DB cục bộ riêng và đối chiếu số dòng đủ 26 bảng trước nâng cấp. Backup và CA chỉ lưu `.local/`, không đưa Git.
- Đã áp dụng đúng 7 migration tuần 7 trên Aiven. Kiểm sau nâng: `backendSchemaReady=true`; số dòng của 25 bảng nghiệp vụ cũ giữ nguyên; giá nước per_room 15000. Không chạy seed hoặc migration giá nước cũ.
- Backend/frontend build đạt. Bằng chứng: `tasks/week7-hosting-migration-result.json`, `tasks/week7-hosting-preflight-ready.json`, `tasks/week7-hosting-data-check.json`.
- CSDL đã sẵn sàng để triển khai. Render đang Suspend, cần Resume và Deploy latest commit sau khi push main; chưa xác nhận bản mới chạy online. AI/SMTP chưa nghiệm thu; các hạng mục tuần 7 khác giữ trạng thái đang theo dõi.

## Kiểm tra sau Resume/Live — 13/12/2026

- Sau người dùng báo Live, API /pricing và /rooms trả 200; kiểm giá nước công khai và chi tiết phòng đạt 15.000 đồng/phòng/tháng.
- Hai route POST settlement-preview và deposit-events/reverse trả 401 khi chưa xác thực. Đây là kiểm tồn tại route và chặn truy cập, không phải nghiệm thu giao dịch.
- Frontend Vercel có bundle quyết toán/đảo cọc và liên kết hóa đơn thay thế tuần 7. Trang chủ 360/1280px không có pageerror hoặc tràn ngang; đã xem ảnh mobile.
- Bằng chứng: tasks/week7-hosting-live-check.json và tasks/week7-hosting-browser-check.json. Chưa đối chiếu revision backend từ dashboard, chưa kiểm nghiệp vụ có đăng nhập trên hosting; AI/SMTP vẫn chưa nghiệm thu.

## Kiểm nghiệp vụ có đăng nhập và chẩn đoán AI/email — 13/12/2026

- Đăng nhập quản trị hosting qua API và Chrome thành công. Dashboard, báo cáo doanh thu, chi tiết hợp đồng/hóa đơn trả 200; xem trước quyết toán và phân bổ nước trả 201. Không ghi giao dịch tài chính.
- Trình duyệt mở danh sách hợp đồng/hóa đơn và hộp thoại Cọc / Quyết toán, không có pageerror. Bằng chứng: tasks/week7-hosting-authenticated-check.json, tasks/week7-hosting-admin-browser-check.json. Đây chưa phải kiểm toàn bộ luồng ghi thu tiền/hoàn tác trên production.
- Chat public với câu hỏi mô phỏng trả đúng nước 15.000 đồng/phòng/tháng; chưa chứng minh Gemini thực thi. Probe khóa cục bộ vẫn 403 API_NOT_ENABLED.
- Phát hiện SMTP trong file private điền nhầm kết nối MySQL Aiven; kiểm protocol thất bại EPROTOCOL. Đã xóa các trường SMTP sai trong file private, giữ nguyên DB. Chưa gửi thư.
- Render Free chặn cổng SMTP 25/465/587: https://render.com/articles/can-i-send-email-over-smtp-from-render . Cần cấu hình nhà cung cấp email qua HTTPS hoặc đổi phương án hosting; không tự nâng gói trả phí. Đang chờ người dùng chỉ định hộp thư nhận thử.
- AI/email chưa nghiệm thu; cần bật API đúng project Google và cấp cấu hình dịch vụ email đúng. Bằng chứng: tasks/week7-hosting-ai-mail-check.json và tasks/week7-smtp-connection-check.json.

## Nghiệm thu luồng đặt lại mật khẩu trên hosting — 15/12/2026

- Tài khoản nhận thử tồn tại trên Aiven; POST /api/v1/auth/forgot-password trên Render trả HTTP 200.
- Người dùng xác nhận đã nhận email, đặt lại mật khẩu và đăng nhập thành công. Xác nhận phía người dùng, không thu thập mật khẩu hoặc liên kết reset.
- Bằng chứng: tasks/week7-hosting-password-reset-check.json. Luồng email đặt lại mật khẩu trên hosting đạt cho tài khoản thử đã xác nhận; không suy thành kiểm đầy đủ mọi trường hợp hết hạn/tái sử dụng token.
- Resend đang dùng sender thử onboarding@resend.dev; gửi cho khách thuê khác cần tên miền gửi được xác minh. Gemini vẫn 403 API_NOT_ENABLED theo lần kiểm 15/12; tuần 7 chưa nghiệm thu toàn bộ.

## Gemini AI Studio kết nối thành công — 15/12/2026

- Khóa AI Studio mới đọc được danh sách model. Phát hiện tiền tố AQ. không đủ để suy ra Vertex Express; đã thay bằng cấu hình LLM_GEMINI_BACKEND (developer mặc định, vertex-express khi chọn rõ). Khóa gửi qua header, không query URL; không log exception thô.
- Google trả 404 với gemini-2.5-flash: không còn dành cho người dùng mới, đề xuất gemini-3.5-flash-lite. Đã cập nhật model cục bộ theo phản hồi và kiểm thật: 2 HTTP 200, gọi tool thành công, đáp đúng 15000/phòng/tháng với dữ liệu mô phỏng. Bằng chứng tasks/week7-provider-check.json.
- 69/69 unit (12 suites), backend build và eslint file sửa đạt. File riêng .local/render-gemini.env chuẩn bị cho Render, không commit.
- Cần cập nhật 5 biến trong Render rồi deploy và kiểm chatbot online. Chưa coi kết quả probe cục bộ là nghiệm thu hosting hoặc toàn bộ RAG/guardrails.

## Kiểm Gemini trên hosting sau Live — 15/12/2026

- Hai câu hỏi mô phỏng gửi qua API public trên Render đều HTTP 200: giá nước trả 15.000 đồng/phòng/tháng; tìm phòng không quá 2 triệu trả 4 thẻ phòng.
- Đối chiếu riêng bản ghi assistant của hai câu thử trên Aiven: có prompt_tokens/completion_tokens > 0 và functionCalls lần lượt get_pricing/search_rooms. Xác nhận có gọi provider và công cụ trên hosting. Không xuất khóa, sessionKey hoặc dữ liệu khách thuê vào bằng chứng.
- Bằng chứng tasks/week7-gemini-hosting-live-check.json. Đạt kiểm tích hợp Gemini online cho hai tình huống; chưa suy thành nghiệm thu toàn bộ RAG, SSE, chống prompt injection, quyền dữ liệu riêng hoặc toàn bộ tuần 7.
- Email đặt lại mật khẩu online đã được người dùng xác nhận nhận thư/đăng nhập. Các mục nghiệp vụ mở và kiểm sâu tiếp tục theo bảng theo dõi tuần.

## Chuyển cọc gia hạn — 15/12/2026

- Bổ sung POST /admin/contracts/:id/deposit-transfers và mục chuyển cọc trong Cọc / Quyết toán. Chỉ từ hợp đồng ended sang bản gia hạn trực tiếp active, cùng phòng, ngày nối tiếp và cùng người đại diện; không tự chuyển lúc kích hoạt.
- Hợp đồng cũ phải đủ hóa đơn/kỳ nước, hết nợ và preview.ready=true. Kiểm expectedVersion, số tiền nguyên dương không vượt số dư nguồn hoặc cọc thỏa thuận còn nhận ở đích.
- Khóa room → hợp đồng nguồn → đích → hóa đơn; hai bút toán deposit_transfer_out/in trong cùng transaction, idempotency trên nguồn và mã liên kết ở đích. Không tạo Payment, không coi là doanh thu hay hoàn tiền thực; sự kiện nguồn liên kết targetEventId, sự kiện đích ghi sourceContractId.
- Preview thêm depositTransferredIn/Out và renewalTarget. depositReceived ở đích gồm cọc chuyển vào; UI ghi rõ Cọc nhận và chuyển vào. Chưa hỗ trợ đảo chuyển cọc; endpoint đảo cọc hiện tại không chấp nhận hai loại sự kiện chuyển. Không thay/xóa bút toán để sửa sai.
- Kiểm DB thử riêng: 15/15 E2E gồm phân quyền, còn nợ, vượt số dư, sai đích, retry đồng thời, đổi payload cùng mã, số dư hai bên và không tạo phiếu thu. 71/71 unit; backend/frontend build và lint phần sửa đạt. UI 360/1280px mở đúng mục, chặn xác nhận thiếu điều kiện, không tràn ngang/pageerror; chưa kiểm click ghi chuyển cọc bằng browser.
- Bằng chứng tasks/week7-transfer-api-result.json, week7-transfer-unit-result.json, week7-transfer-browser-check.json. Không có migration mới; không ghi chuyển cọc trên hosting. Cần backend/frontend mới đồng bộ trước dùng, không rollback backend cũ sau phát sinh transfer vì công thức cũ không hiểu sự kiện chuyển.
- Nhật ký chatbot mới đã kiểm online: responseSource=llm, providerAttempted=true, providerFailed=false, nước đúng; tasks/week7-chat-provenance-hosting.json.
- TD-03 đã bổ sung chuyển cọc trong phạm vi trên; còn điều chỉnh kỳ đã chốt và hồi quy sâu tuần 8. W7-05 còn bộ demo cuối và Word; tuần 7 chưa hoàn tất toàn bộ.

## Hoàn tác chuyển cọc gia hạn — 18/12/2026

- API đảo giao dịch cọc hỗ trợ sự kiện chuyển đi trên hợp đồng nguồn. Tạo đồng thời hai bút toán đảo có liên kết, giữ nguyên lịch sử và không tạo phiếu thu tiền mặt.
- Chỉ quản trị được thao tác; hợp đồng nguồn phải ended, hợp đồng nhận chưa quyết toán và còn đủ số dư. Nếu cọc đã dùng khiến số dư thiếu, phải đối soát và hoàn tác khoản sử dụng trước. Không cho đảo riêng sự kiện chuyển vào.
- Kiểm MySQL trên schema thử độc lập: 15/15 E2E đạt, gồm thiếu quyền, retry đồng thời, mã lặp khác nội dung, đảo hai lần, thiếu số dư sau bù nợ, khôi phục số dư hai bên và chặn nguồn đã quyết toán. Bằng chứng: tasks/week7-transfer-reversal-api-result.json. Tất cả hồ sơ kiểm đều mô phỏng.
- Unit test đạt 71/71 (12 suites), bằng chứng tasks/week7-transfer-reversal-unit-result.json. Backend/frontend build và lint phần sửa đạt. Giao diện lịch sử bổ sung tên bút toán đảo chuyển; dùng thao tác Hoàn tác hiện có. Chưa kiểm thao tác ghi này bằng trình duyệt hoặc trên hosting.
- Không cần migration mới. Backend cũ không hiểu hai loại bút toán đảo mới; cần triển khai đồng bộ, không rollback về bản cũ sau khi đã ghi giao dịch đảo.
- W7-03/TD-03 còn điều chỉnh kỳ đã chốt. Rà mã xác nhận mốc điện của kỳ đã chốt vẫn bị khóa; hướng tiếp theo là chứng từ điều chỉnh có liên kết và số chênh lệch, giữ snapshot hóa đơn cũ, kiểm cả tăng/giảm công nợ và nước tổng 15.000 đồng/phòng/tháng. Đây là thiết kế dự kiến, chưa có API điều chỉnh kỳ.
- W7-05 còn bộ demo cuối và báo cáo Word. Tuần 7 chưa nghiệm thu toàn bộ; trạng thái này cập nhật các ghi chú “chưa hỗ trợ đảo chuyển” trong những đợt trước.

## Tuần 8 đợt đầu ngày 18/12/2026

Bắt đầu sớm theo H01 mục 9. Tạo schema MySQL riêng từ migration và seed: 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn; giữ bộ dữ liệu chatbot cố định. Bộ 10 câu đã phát hiện W8-B01: chuẩn hóa Đ/đ làm bộ lọc điều hòa trả rỗng. Đã sửa tại ToolRegistryService, chạy lại đạt.

Kết quả: 13/13 E2E chatbot (10 câu HTTP, trạng thái cập nhật cùng phiên, provider lỗi giả lập, quyền đọc/ghi phiên); 15/15 hồi quy nghiệp vụ tuần 7; 71/71 unit; backend build và lint phần sửa đạt. Bằng chứng tasks/week8-chatbot-api-result.json, week8-business-regression-result.json, week8-unit-result.json và week8-db-evidence.json; trước sửa lưu week8-chatbot-before-fix.json.

Đây là kiểm DB và nhánh local/fallback với provider giả lập, không phải 10 câu Gemini thật. Không sửa dữ liệu hosting. Chưa kiểm bản mới sau deploy, chưa nghiệm thu toàn bộ năm UC/mobile/p95/RAG. Tuần 7 vẫn còn điều chỉnh kỳ đã chốt, demo cuối và Word. Kế hoạch tasks/week8-plan.md; báo cáo report/weekly/TUAN_8_KIEM_THU_VA_SUA_LOI.md.

## Demo cục bộ và sửa lỗi nhập điện — 19/12/2026

Đã tạo schema mô phỏng riêng: 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 100 dòng hóa đơn, 8 lần thu và 30 liên kết tiện ích trước diễn tập. Không sửa dữ liệu hosting.

Đã thao tác qua trình duyệt: khách gửi yêu cầu P103 → quản trị duyệt → lập hợp đồng mô phỏng → nhập 40 kWh → phát hành hóa đơn 1.655.000 đồng (phòng 1.500.000 + điện 140.000 + nước 15.000, không đăng ký dịch vụ khác) → thu mô phỏng 1.500.000 rồi 155.000 → công nợ 0. Khách xem hóa đơn ở 360 px không tràn ngang. Lượt chạy có gián đoạn trình duyệt và tiếp tục từ checkpoint; không coi là một lượt liên tục trên hosting.

W9-B01 đã sửa: giao diện chỉ gửi những phòng sửa chỉ số, tránh phòng đã chốt hóa đơn nhưng không sửa làm cả lượt lưu bị từ chối. Chặn rỗng, số thập phân và số nhỏ hơn chỉ số cũ. Frontend build và lint file sửa đạt. Đối soát demo sau giao dịch không có hóa đơn lệch tổng chi tiết/thu tiền; không có phòng thiếu tiện ích. Chatbot dự phòng đọc lại dữ liệu, không đề xuất P103 vừa cho thuê; provider/email tắt trong demo này.

Minh chứng: tasks/week9-demo-db-evidence.json, week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json; ảnh report/images/week9-demo. Hướng dẫn deploy/LOCAL_DEMO.md. Web cục bộ http://127.0.0.1:5179. W9-03 chỉ bổ sung bằng chứng cục bộ, vẫn mở phần hosting; W9-04/05 còn điện thoại mạng khác, revision Render, lưu bền upload và quyền tải sau phục hồi.
