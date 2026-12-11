# Tuần 5 Thiết kế giao diện theo H01

Lịch kế hoạch 10–16/12/2026; cập nhật thực tế 11/12/2026. Phạm vi: tuần 5 mục 9, PI 2.3 mục 7 và kế hoạch bổ sung Ke-hoach-H01.md. Đầu ra là [prototype HTML sáu màn hình](TUAN_5_MOCKUP.html), đặc tả dưới đây và cập nhật mục 3.3 Chương 3. HTML tương tác được dùng làm công cụ tương đương Figma; không có tệp Figma mới.

## 1 Căn cứ và quyết định giao diện

Đối chiếu H01, kế hoạch bổ sung, 5 UC tuần 3, TK-01..06 tuần 4 và GT-01..14. Dùng tông xanh đậm, nền kem sáng theo website hiện hành, giá tiền nổi bật, nút chính gần thông tin cần quyết định. Mỗi màn hình có một tiêu đề chính; nhãn trạng thái bằng chữ, không phụ thuộc màu. Bố cục hai cột chuyển một cột dưới 650px; điều khiển tối thiểu 44px, focus rõ, có liên kết bỏ qua điều hướng. Đã kiểm trình duyệt ngày 11/12 sau khi người dùng cho phép Playwright; xem phần kết quả và minh chứng.

Tất cả dữ liệu prototype là mô phỏng, lưu trong bộ nhớ trang. Không gọi API, không gửi dữ liệu cá nhân, không giữ phòng hoặc thu tiền. Bảng thử trạng thái là công cụ duyệt thiết kế, không phải điều khiển của sản phẩm thực. Nước luôn 15.000 đồng/phòng/tháng; điện và dịch vụ khác là số liệu demo. Nội quy chưa xác minh không được viết thành quy định nhà trọ.

## 2 Sáu màn hình và liên kết yêu cầu

| Mã | Màn hình và UC | Nội dung và hành động chính | Trạng thái cần có |
|---|---|---|---|
| UI-01 | Danh sách phòng, UC1 | Lọc ngân sách và sức chứa; xem ảnh, diện tích, giá; mở đúng phòng | Đang tải, thành công, không phù hợp, lỗi và thử lại |
| UI-02 | Chi tiết phòng, UC1 | Giá, cọc minh họa, sức chứa, điện/nước/dịch vụ có đơn vị; đăng ký hoặc hỏi AI | Phòng mẫu còn trống; website phải chặn đăng ký khi trạng thái không phù hợp |
| UI-03 | Đăng ký thuê, UC2 | Họ tên, điện thoại, ngày vào ở và số người; gửi rồi xem yêu cầu cùng phiên ở góc nhìn chủ trọ | Chưa đăng nhập, trường bắt buộc, ngày không quá khứ, vượt sức chứa, đã gửi; chủ trọ hẹn xem mẫu |
| UI-04 | Hợp đồng, UC3 | P101: thời hạn, giá và cọc riêng; mở hóa đơn liên quan | Hiệu lực; planned/closing là đề xuất TK-01/04, có cảnh báo chưa có API |
| UI-05 | Hóa đơn, UC4 | Khoản mục, tổng, đã thu, còn nợ; thông tin VietQR | Chưa thu, thu một phần, đã thu; chờ chốt nước là đề xuất TK-03, không hiển thị số quyết toán/QR |
| UI-06 | Chatbot, UC5 | Hỏi ngân sách; thẻ phòng dẫn đến UI-02, sau đó UI-03 | Đang tìm, có kết quả, không phù hợp, lỗi, tư vấn cơ bản khi AI không sẵn sàng |

Liên kết FR: UI-01/02 thuộc nhóm phòng FR-10..15; UI-03 thuộc yêu cầu FR-20..25 và TD-11; UI-04 theo FR-34/36/47, TD-02; UI-05 theo FR-42/43/44, TD-03/04; UI-06 theo FR-52/57 và GT-12. Danh sách mã và nội dung chính thức giữ tại đặc tả tuần 2; bảng này nhóm màn hình, không thay bảng FR. NFR liên quan: quyền ở API, không lộ CCCD, lỗi có cách phục hồi, responsive và bàn phím. Không dùng ẩn nút làm bằng chứng bảo mật.

## 3 Kịch bản trình diễn

1. Mở TUAN_5_MOCKUP.html trong trình duyệt từ thư mục report/weekly; ảnh lấy từ ../../backend/uploads/public/rooms.
2. Chọn Trợ lý AI → Dưới 2 triệu: chỉ P103 giá 1.900.000. Chọn Tối đa 2 triệu: thêm P201 giá 2.000.000. Mở thẻ P201 và kiểm sức chứa 3 người.
3. Chuyển Đăng ký thuê, nhập dữ liệu mẫu. Trong bảng thử chọn Chưa đăng nhập để xem chặn gửi; chuyển lại Khách đã đăng nhập. Thử ngày quá khứ hoặc 4 người để xem validation native, rồi nhập hợp lệ và gửi.
4. Mở Góc nhìn chủ trọ ở cùng màn hình; phải thấy đúng phòng, tên, ngày, số người vừa gửi. Bấm Hẹn xem phòng mẫu; cả hai phía chuyển sang Đã hẹn xem. Tải lại trang sẽ mất dữ liệu mẫu.
5. Chọn Hợp đồng và Hóa đơn. Đây là ví dụ độc lập P101 đang thuê, không phải P201 vừa gửi đã tự thành hợp đồng. P101: 1.500.000 + 40 × 3.500 + 15.000 + 100.000 + 2 × 20.000 = 1.795.000 đồng. Thu 1.500.000, còn 295.000; cọc 1.500.000 ghi riêng.
6. Thử planned/closing/chờ chốt nước: các thông báo ghi rõ thiết kế đề xuất. Nước đổi khách cần tổng đúng 15.000/phòng/tháng theo TK-03; chưa coi API hiện hành đã phân bổ.
7. Chuyển các trạng thái tải/lỗi/không kết quả của danh sách và AI. Khi AI lỗi không giữ thẻ kết quả cũ. QR chỉ hướng dẫn chuyển khoản, không tự xác nhận thu tiền.

## 4 Điều chỉnh website thực trong tuần 5

AdminInvoicesPage đã thay window.prompt bằng modal xác nhận hủy có lý do, nêu rõ giữ lịch sử. Chỉ hiện thao tác khi draft/unpaid và paidAmount=0; lý do trim không rỗng; chặn thao tác lặp khi đang gửi. Nếu API lỗi, giữ modal và lý do để sửa/thử lại. Backend tiếp tục là nơi quyết định cuối cùng và khóa dòng theo bản sửa tuần 4.

Bổ sung nhãn truy cập cho bộ lọc kỳ, trạng thái và phương thức thanh toán. Chặn nút thu khi tiền không hữu hạn, không dương hoặc vượt số dư đang hiển thị. Không thêm API planned, settlement hoặc room-month-charges chưa triển khai. Các màn hình React phòng, yêu cầu, hợp đồng, hóa đơn, chatbot hiện có tiếp tục dùng API thật; prototype không thay dữ liệu website.

## 5 Kiểm chứng và giới hạn

| Kiểm tra ngày 11/12/2026 | Kết quả |
|---|---|
| Frontend npm run build | Đạt TypeScript và Vite; có cảnh báo thời gian plugin Babel, không phải lỗi build |
| Frontend npm run lint | Đạt |
| node report/scripts/check-week5-mockup.cjs | 13 kiểm tra logic đạt: 6 màn hình, ảnh tồn tại, ngân sách chặt/bao gồm, sức chứa, retry, quyền khách, chia sẻ yêu cầu, số dư, QR, nước chưa chốt, trạng thái đề xuất và AI lỗi |
| Phương pháp kiểm mockup | Node VM với DOM stub, kiểm syntax và logic. Không phải E2E, không chứng minh HTML validation native hoặc layout |
| Trình duyệt và ảnh mới | Đạt Chrome qua Playwright: 18 tổ hợp màn hình/kích thước, 7 nhóm kịch bản; online public và React fixture đạt. Ảnh mới trong images/week5-browser; ảnh ui_1..6 cũ giữ lịch sử |
| GitHub/hosting tuần 4 | Commit 667f68d đã push, Vercel status success; frontend HTTP 200. Đợt kiểm đầu water=null; đã sửa dữ liệu và ngày qua bản 58afd48, xem mục cập nhật cuối báo cáo |

Đợt 08/12 đã từng ghi kiểm trình duyệt và 27 unit test; đó là bằng chứng bản cũ, không thay kiểm bản này. Backend 54/54 thuộc tuần 4, không dùng để chứng minh các nhánh UI mới.

## 6 Theo dõi liên tuần

TD-09 đã đủ sáu thiết kế, luồng hai phía và kiểm trực quan nội bộ; chưa có nghiệm thu GVHD hoặc nghiên cứu người dùng cuối. TD-07 đã kiểm 360/768/1280px, native validation, Tab/Enter và dialog Tab/Shift+Tab/Escape; còn hiệu năng và kiểm sâu tuần 8–9. TD-04 đã đồng bộ UI hủy với server, còn cạnh tranh thu/hủy và lập lại ở tuần 7–8. TD-08 đã sửa dữ liệu giá nước online; còn cấu hình SMTP/LLM, quyền lưu trữ và phục hồi backup.

Tuần 6 ưu tiên migration/dữ liệu phòng, tài khoản và phân quyền, kiểm đủ luồng phòng–yêu cầu với MySQL. Giữ TD-02/03/11 để triển khai tuần 6–7 theo TK, không bổ sung nhãn đã hoàn tất khi mới có mockup. Khảo sát chủ trọ vẫn mô phỏng, không có chữ ký hoặc xác nhận thực địa.

## Khắc phục bảng giá online ngày 11/12/2026

Đã xác minh qua API quản trị: hosting chỉ có giá nước cũ per_unit 25.000, trong khi PricingService chọn per_room; vì vậy /pricing trả water=null. Đã thêm bản giá id=3, per_room, 15.000 đồng/phòng/tháng, ngày hiệu lực gửi lên 2026-12-11 bằng POST /admin/utility-prices. Giữ nguyên bản cũ id=2; không seed, reset, chạy migration hàng loạt hoặc sửa snapshot hóa đơn. /pricing và chi tiết phòng công khai đều trả mức nước đúng.

Phát hiện tiếp GET trả ngày 2026-12-10 dù POST nhận 2026-12-11. Tái hiện MySQL tại TZ=UTC: mysql2 đọc DATE thành Date ở +07:00, TypeORM lấy ngày địa phương UTC nên lùi một ngày. Sửa cả cấu hình Nest và CLI bằng dateStrings=['DATE']; DATETIME vẫn là Date. Kiểm read-only bốn ngày (thông thường, đầu/cuối năm, năm nhuận) ở UTC và Asia/Ho_Chi_Minh đều đạt. Script backend/test/calendar-date.integration.cjs dùng MySQL cấu hình hiện hành, chỉ SELECT; deploy/check-public-pricing.cjs kiểm public pricing và chi tiết phòng, có EXPECTED_WATER_DATE để kiểm ngày sau deploy.

Trực quan vẫn chưa kiểm: cua.getState và mở trình duyệt tích hợp đều báo browser host unavailable; đã đề nghị người dùng mở lại ứng dụng/trình duyệt. Không coi kiểm HTTP hoặc unit test là kiểm layout/bàn phím. TD-07/09 vẫn mở. TD-08 đã xử lý dữ liệu nước; SMTP, provider, storage và backup vẫn cần kiểm riêng. Bản sửa ngày đã push ở commit 58afd48. Backend đạt 54/54 unit test, build và lint hai tệp cấu hình; kiểm MySQL read-only tám trường hợp qua hai múi giờ đạt. Đã xác minh backend online nhận bản sửa: GET /pricing trả nước per_room=15000, effectiveFrom=2026-12-11; chi tiết phòng trả cùng phương thức/đơn giá (không có trường ngày hiệu lực trong DTO); script kiểm với EXPECTED_WATER_DATE đạt. Lỗi dữ liệu nước và lệch ngày đã xử lý; kiểm trực quan vẫn chờ kết nối trình duyệt.

## Hoàn tất kiểm trình duyệt tuần 5 ngày 11/12/2026

Người dùng đã cho phép dùng Playwright sau khi CUA không kết nối. Đã chạy Chrome 158.0.8127.109 trong profile kiểm thử riêng. Sáu mockup × ba độ rộng 360/768/1280px đều không tràn ngang, mỗi màn hình có một h1 và ảnh tải đủ. Bảy nhóm kịch bản trình duyệt đạt: ngân sách, native validation (tên/điện thoại/ngày/sức chứa), khách chưa đăng nhập và gửi/hẹn xem cùng yêu cầu, tải/lỗi/rỗng, trạng thái hợp đồng/hóa đơn, AI lỗi/fallback và Tab/Enter. Không có pageerror.

Website online: danh sách/chi tiết phòng và mở/đóng chatbot đạt ở ba độ rộng; bảng chi phí hiện 15.000 đồng/phòng/tháng. Phiên online chỉ cho GET/HEAD; refresh bị chặn trong bài kiểm để giữ khách vãng lai, không gửi chat/yêu cầu thuê hoặc thanh toán thật. React cục bộ dùng API fixture: ẩn hủy với hóa đơn đã thu, lý do trắng bị chặn, trim khi gửi, giữ lý do khi API lỗi và retry thành công. Đã bổ sung vòng focus Tab/Shift+Tab cho Modal; cả ba độ rộng đạt Escape và trả focus về nút mở. Build/lint frontend đạt. Bảng quản trị cuộn ngang trong vùng bảng trên mobile, trang không tràn ngang.

Bằng chứng máy đọc: tasks/week5-browser-check.json và tasks/week5-web-check.json; scripts tái chạy tại report/scripts/check-week5-browser.cjs và check-week5-web.cjs, cần PLAYWRIGHT_MODULE_PATH trỏ playwright-core có sẵn; script web cần Vite ở 127.0.0.1:5173. Ảnh mới ở report/images/week5-browser, phân biệt mockup, online và React fixture trong README. Các ảnh đã được xem để kiểm bố cục; không coi các phép kiểm này là chứng nhận WCAG, p95 hoặc kiểm provider AI.

TD-09 hoàn thành bộ đầu ra thiết kế và kiểm nội bộ PI 2.3; chưa có xác nhận nghiệm thu của GVHD/người dùng cuối. TD-07 hoàn thành phần responsive/bàn phím tuần 5 trong phạm vi trên; vẫn mở đo hiệu năng và kiểm sâu tuần 8–9. TD-04 còn kiểm cạnh tranh MySQL và lập lại hóa đơn. TD-08 đã sửa nước/ngày online; còn SMTP, LLM, storage và phục hồi backup. Không thay các trạng thái TK đề xuất thành chức năng đã triển khai.
