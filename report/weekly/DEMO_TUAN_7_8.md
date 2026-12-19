# Kịch bản demo tuần 7 và 8 Nhà trọ 826

Dùng dữ liệu mô phỏng riêng, không dùng hồ sơ khách thật. Mục tiêu theo H01 mục 9: diễn giải được chuỗi yêu cầu thuê đến thu tiền và kết quả chatbot theo trạng thái mới. Bản này là hướng dẫn tái hiện, không thay chữ ký nghiệm thu.

## Chuẩn bị

Backend và frontend từ cùng phiên bản. Dữ liệu demo có 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn; tasks/week8-db-evidence.json lưu số đếm ngay sau seed. Không chạy seed lên hosting hoặc database đang dùng. Script backend/test/prepare-week8.cjs tạo schema mới và kiểm tổng tiền, không reset schema cũ.

## Demo chuỗi nghiệp vụ

1. Khách xem phòng trống, gửi yêu cầu thuê. Quản trị duyệt và giữ chỗ đúng yêu cầu. Chỉ yêu cầu sở hữu giữ chỗ được lập hợp đồng.
2. Lập hợp đồng mô phỏng cho phòng giá 1.500.000 đồng, 2 người, điện đầu 120 kWh, Wifi 100.000/phòng và vệ sinh 20.000/người. Trạng thái phòng chuyển sang đang thuê; công cụ tìm phòng của chatbot không còn trả phòng này.
3. Trong fixture hồi tố kỳ 11/2026, điện cuối 160, điện 3.500/kWh, nước 15.000/phòng. Hóa đơn bằng 1.500.000 + 140.000 + 15.000 + 100.000 + 40.000 = 1.795.000 đồng.
4. Phát hành, thu 1.500.000: còn nợ 295.000. Khách khác đọc hóa đơn bị 404. Thử hủy hóa đơn đã thu phải bị chặn.
5. Thu tiếp 295.000: còn nợ 0. Cọc được theo dõi riêng, không cộng vào doanh thu tiền phòng.

Ca tự động tái hiện toàn chuỗi nằm trong backend/test/week7-reservation.e2e-spec.ts, tên runs request to paid invoice and updates chatbot room results. Chạy trên schema nhatro826_w7_* độc lập theo cấu hình test; bằng chứng hồi quy mới tại tasks/week7-handover-correction-result.json. Kịch bản dùng dữ liệu hồi tố mô phỏng để kiểm số tiền, không trình bày ngày nhập như ngày thu ngoài đời.

## Demo sửa sai điện bàn giao

Hai hợp đồng nối tiếp trong tháng 11: đoạn 1 từ ngày 1–10, đoạn 2 từ 11–30. Điện 120→160→240; nước chia 5.000 và 10.000. Hủy các hóa đơn chưa thu của kỳ. Mở Điện bàn giao và phân bổ nước, xem trước kỳ đã chốt, chọn Điều chỉnh điện bàn giao, nhập 170, lý do và xác nhận. Hai hóa đơn thay thế có tổng 680.000 và 1.255.000; tổng cả phòng vẫn 1.935.000. Lịch sử giữ 160→170, hóa đơn cũ giữ số ban đầu.

Đã chạy luồng giao diện trên 360/1280px bằng report/scripts/check-week7-handover-web.cjs. Bằng chứng tasks/week7-handover-correction-browser.json. Luồng chỉ sửa mốc giữa hai đoạn, không sửa mốc ngoài kỳ hoặc khoản đã thu/quyết toán.

## Demo chatbot

Dùng bảng AI01..AI10 trong TUAN_8_KIEM_THU_VA_SUA_LOI.md. Bộ phòng cố định: P103/P201/P204 trống. Kết quả live sau sửa: 7 câu Gemini thật, 2 câu hỏi rõ, 1 câu bảo vệ riêng tư. Chạy backend/test/week8-live-ai.cjs cần schema nhatro826_w8_* và khóa riêng ở .local/render-gemini.env; không công bố khóa. Kết quả lưu tasks/week8-live-ai-result.json.

## Giới hạn nghiệm thu

Chuỗi từ yêu cầu đến thu tiền đã kiểm API, công cụ chatbot và MySQL; chưa diễn tập lại toàn chuỗi bằng một phiên trình duyệt duy nhất trên hosting. Không coi số đếm seed là số lượng còn nguyên sau các test tạo bản ghi. Word và bộ slide bảo vệ cuối chưa đồng bộ. Tiếp tục đầu/cuối kỳ, ngày ở, chứng từ điều chỉnh khoản đã thu và kiểm tải/thiết bị thực trước nghiệm thu toàn bộ.

## Demo cục bộ và sửa lỗi nhập điện — 19/12/2026

Đã tạo schema mô phỏng riêng: 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 100 dòng hóa đơn, 8 lần thu và 30 liên kết tiện ích trước diễn tập. Không sửa dữ liệu hosting.

Đã thao tác qua trình duyệt: khách gửi yêu cầu P103 → quản trị duyệt → lập hợp đồng mô phỏng → nhập 40 kWh → phát hành hóa đơn 1.655.000 đồng (phòng 1.500.000 + điện 140.000 + nước 15.000, không đăng ký dịch vụ khác) → thu mô phỏng 1.500.000 rồi 155.000 → công nợ 0. Khách xem hóa đơn ở 360 px không tràn ngang. Lượt chạy có gián đoạn trình duyệt và tiếp tục từ checkpoint; không coi là một lượt liên tục trên hosting.

W9-B01 đã sửa: giao diện chỉ gửi những phòng sửa chỉ số, tránh phòng đã chốt hóa đơn nhưng không sửa làm cả lượt lưu bị từ chối. Chặn rỗng, số thập phân và số nhỏ hơn chỉ số cũ. Frontend build và lint file sửa đạt. Đối soát demo sau giao dịch không có hóa đơn lệch tổng chi tiết/thu tiền; không có phòng thiếu tiện ích. Chatbot dự phòng đọc lại dữ liệu, không đề xuất P103 vừa cho thuê; provider/email tắt trong demo này.

Minh chứng: tasks/week9-demo-db-evidence.json, week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json; ảnh report/images/week9-demo. Hướng dẫn deploy/LOCAL_DEMO.md. Web cục bộ http://127.0.0.1:5179. W9-03 chỉ bổ sung bằng chứng cục bộ, vẫn mở phần hosting; W9-04/05 còn điện thoại mạng khác, revision Render, lưu bền upload và quyền tải sau phục hồi.
