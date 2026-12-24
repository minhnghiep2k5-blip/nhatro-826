# Tuần 10 — hoàn thiện báo cáo và diễn tập

Chuẩn bị sớm ngày 21/12/2026; lịch H01 14–20/01/2027. Không đóng mục tuần 9 chỉ vì đã xuất tài liệu.

- [x] Soạn kịch bản trình diễn 8 phút, phân biệt số minh họa và dữ liệu hệ thống.
- [x] Đồng bộ nội dung Chương 4 và slide với demo tài chính API online, kiểm UI và lỗi đăng nhập.
- [ ] Diễn tập đủ kịch bản theo thời gian thực, ghi lỗi và thời lượng.
- [x] Truy nguồn và chọn bộ demo tài chính riêng đã đối soát; 20 hóa đơn lịch sử giữ nguyên, không có chi tiết gốc để sửa bằng suy đoán.
- [ ] Đối chiếu hình minh chứng và bản cuối với góp ý GVHD trước nộp.

- [x] Kiểm tự động liên tục chuỗi nghiệp vụ cục bộ ngày 21/12, 27 giây, không checkpoint; không thay thế buổi diễn thuyết 8 phút.
- [x] Xác định nguồn 20 hóa đơn cũ: seed lịch sử không tạo dòng; chọn bộ demo mới riêng làm nguồn minh chứng, không suy diễn khôi phục.

- [x] Kiểm chuỗi qua UI hosting ngày21/12 và đồng bộ Word/slide theo bằng chứng mới. Buổi diễn thuyết8phút có bấm giờ vẫn cần thực hiện.

- [x] Ngày 23/12: 15/15 hồi quy tài chính trên schema riêng, 13 kiểm ngoại lệ hosting, sửa tiền lẻ với 7 ca validation và xác minh deploy 6e583ed.
- [x] Bổ sung mã chống gửi lặp cho thu tiền từng phần: retry cùng mã trả lại phiếu cũ; cùng mã khác nội dung bị chặn; hai mã khác nhau vẫn cho thu nhiều lần trong giới hạn nợ. Đã kiểm transaction/concurrency và nâng CSDL trước deploy.

Ngày 23/12: đã nâng schema hosting sau backup/restore; 9 E2E, 7 kiểm lưu intent, 15 hồi quy đạt. Browser hosting revision 6e146fe xác minh mất phản hồi/reload/replay; thu mô phỏng đã hoàn tác, 24 hóa đơn cũ không đổi. tasks/payment-idempotency-hosting-browser.json.

- [x] Ngày 24/12: lập ma trận 12 PI, cập nhật kịch bản đủ 480 giây và 16 câu hỏi ôn bảo vệ; chỉnh các trạng thái lịch sử đã lỗi thời ở tuần 9.
- [ ] Sinh viên thực hiện diễn thuyết có bấm giờ và điền phiếu; chưa có kết quả thực tế.

- [x] Ngày 24/12: làm trước diễn tập phục hồi ứng dụng từ backup DB và ảnh; W9-05 đạt phạm vi local đã ghi. Luyện thuyết trình tạm hoãn theo yêu cầu người dùng, không đánh dấu hoàn tất.
