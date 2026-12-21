# Demo tuần 9 trên máy lập trình

Bộ mô phỏng độc lập, không thay DB hosting. Không dùng khoản thu mô phỏng làm chứng từ thực tế.

## Mở bản đang chạy

Web: http://127.0.0.1:5179. API: http://127.0.0.1:3009/api/v1.
Tài khoản chỉ dành cho dữ liệu demo cục bộ: admin@nhatro826.vn / Admin@826 và khach1@nhatro826.vn / Customer@826.
AI provider và email tắt trong runner; chatbot dùng fallback có dữ liệu. Cron dừng để giữ fixture ổn định. Web/API chỉ lắng nghe loopback, chưa phải demo hosting.

## Dựng lại trên schema mới

Chuẩn bị MySQL cục bộ và backend/.env. Không trỏ tới Aiven/DB thật. Từ backend/ chạy:

```powershell
$env:DEMO_WEEK='9'
node test/prepare-week8.cjs
```

Script chỉ nhận MySQL local, tạo schema mới và không xóa/reset schema cũ. Tên schema lưu trong tasks/week9-demo-db-evidence.json. Sau đó build backend nếu mã đã đổi, từ gốc repository chạy `node deploy/run-local-demo.cjs`. Nếu runner cũ còn giữ cổng 3009, dừng đúng runner đó trước khi mở lại; không đóng tiến trình không thuộc bản demo.

Từ frontend/:

```powershell
$env:VITE_API_BASE_URL='http://127.0.0.1:3009/api/v1'
npm run dev -- --host 127.0.0.1 --port 5179 --strictPort
```

Playwright dùng công cụ có sẵn trong thư mục .tmp-h01-tools của workspace này. Chạy từ gốc repository: `node report/scripts/check-week9-demo-browser.cjs`, sau đó `node report/scripts/check-week9-demo-chat.cjs`. Script browser thao tác ghi lên fixture local qua UI, lưu checkpoint trong .local theo schema. Để diễn tập từ đầu, tạo schema mới và khởi động lại runner; chạy lại trên checkpoint không được coi là một lượt mới liên tục.

## Kết quả đã kiểm

- Bộ ban đầu: 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn, 100 dòng hóa đơn, 8 khoản thu mô phỏng, 30 liên kết tiện ích.
- Trình duyệt gửi yêu cầu P103, chủ trọ duyệt, tạo hợp đồng mô phỏng hồi tố tháng 11/2026. Ngày vào ở trên yêu cầu là dự kiến, ngày hợp đồng do quản trị xác nhận trong fixture.
- Ví dụ UI không chọn dịch vụ phụ: 1.500.000 phòng + 40 × 3.500 điện + 15.000 nước = 1.655.000 đồng. Thu 1.500.000 còn 155.000; thu thêm 155.000 còn 0. Ví dụ này khác ca 1.795.000 có Wi-Fi/rác trong kịch bản tuần 7–8.
- Khách xem hóa đơn đã thanh toán ở viewport 360 px, không tràn trang. Đây không phải điện thoại thật trên mạng khác.
- Sau cho thuê, chat qua UI chỉ gợi ý P201/P204, không còn P103. Đây là fallback, không phải lượt Gemini thật.
- Đối soát sau demo: không có hóa đơn lệch tổng và không có phòng thiếu tiện ích. Số đếm có thể tăng sau chạy demo (hợp đồng, hóa đơn và khoản thu mới).
- Lượt mới ngày 21/12 hoàn tất liên tục trên schema mới, không checkpoint; 27 giây tự động hóa, không phải thời gian thuyết trình. Lượt ngày 19/12 có gián đoạn được giữ trong lịch sử Git. Chưa nghiệm thu toàn vòng UI hosting.

## Lỗi giao diện W9-B01 đã sửa

Trước sửa, nút lưu điện gửi mọi phòng trong kỳ, gồm phòng đã có hóa đơn dù không chỉnh. API trả MTR_002, chặn lưu phòng mới. Sau sửa chỉ gửi các dòng đã chỉnh. Ca hồi quy kiểm payload đúng một phòng, chặn nhập trống/số lẻ/nhỏ hơn số cũ, lưu thành công và lập được hóa đơn. Không nới khóa hóa đơn tại backend.

Bằng chứng: tasks/week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json; ảnh ở report/images/week9-demo/. Frontend build và lint file sửa đạt.

Để buộc kiểm một lượt mới, đặt `REQUIRE_FRESH_REHEARSAL=true` trước script browser. Script từ chối nếu schema đã có checkpoint. Đối soát sau demo: `node deploy/check-local-demo-consistency.cjs`. Không chạy lại thu tiền thủ công trên hóa đơn đã trả đủ.
