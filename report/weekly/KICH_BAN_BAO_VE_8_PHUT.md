# Kịch bản trình diễn Nhà trọ 826 — 8 phút

Cập nhật 24/12/2026, H01 PI 4.2 và chuẩn bị sớm tuần 10. Đây là thời lượng dự kiến, chưa phải buổi diễn tập thực tế. Dữ liệu demo mô phỏng; không hiển thị mật khẩu hoặc giấy tờ thật.

| Mốc | Thao tác | Lời dẫn và điểm cần chứng minh |
|---|---|---|
| 0:00–0:45 | Giới thiệu đề tài, phạm vi | Một nhà trọ, năm UC; khảo sát mô phỏng được ghi rõ. Website hỗ trợ quản lý và tư vấn, không tự ký hợp đồng hoặc chuyển tiền. |
| 0:45–1:30 | Danh sách và chi tiết phòng | UC1: lọc, ảnh, tiện ích, giá. Nước 15.000 đồng/phòng/tháng. |
| 1:30–2:15 | Chatbot: hỏi giá nước và nhu cầu phòng | UC5 đọc dữ liệu; nếu thiếu đầu vào thì hỏi lại. Nếu lỗi provider phải nói rõ đang dùng dự phòng. |
| 2:15–3:00 | Mở yêu cầu thuê và hợp đồng đã chuẩn bị | UC2/3: yêu cầu → xử lý → hợp đồng; duyệt yêu cầu không phải đã thu cọc. Không tạo giao dịch mới trong kịch bản đọc lại này. |
| 3:00–4:15 | Quản trị → Hóa đơn, lọc MP-UI-DEC21, kỳ 2026-12 | Hóa đơn 22: phòng 1.500.000 + điện 140.000 + nước 15.000 = 1.655.000. Hai phiếu 1.500.000 và 155.000, nợ 0. Không bấm thu thêm. |
| 4:15–5:00 | Mở minh chứng gửi lặp và hóa đơn 25 | Mất phản hồi sau commit → reload → cùng mã trả phiếu cũ. Hai phiếu thử đã hoàn tác, hóa đơn hủy; không thực hiện ngân hàng. Nếu dùng ảnh, nói rõ minh chứng ngày 23/12, không gọi là demo live. |
| 5:00–5:45 | Tổng quan → Dữ liệu hệ thống | Có bản ghi mô phỏng trong số liệu. Xem mẫu vận hành là số minh họa riêng; không phải doanh thu thật hay tổng của hóa đơn vừa mở. |
| 5:45–6:30 | Giải thích lưu ảnh và phân quyền | Supabase public/private, API kiểm quyền. Chỉ dùng ảnh mẫu; nêu nguồn kiểm 401/403, không mở CCCD thật. |
| 6:30–7:15 | Kiến trúc và kết quả kiểm | Web/API/MySQL/AI; transaction, snapshot hóa đơn; AI 10 câu cố định, không phải độ chính xác tổng quát 100%. |
| 7:15–8:00 | Giới hạn và hướng phát triển | 20 hóa đơn seed cũ thiếu chi tiết; chưa kiểm tải tối đa, chưa có đối soát ngân hàng tự động; phân biệt mô phỏng/thực địa. |

## Chuẩn bị

Mở website/API và đăng nhập trước. Kiểm hóa đơn 22 và 25 bằng `node deploy/check-defense-preflight.cjs` từ gốc repository; script chỉ đăng nhập và đọc, không tạo/thu/hủy nghiệp vụ. Tài khoản nằm trong tệp riêng .local, không đưa vào slide. Kết quả lần kiểm lưu tasks/defense-preflight-20261224.json; phải xem thời điểm kiểm, không coi là cam kết uptime.

Chuẩn bị các tab và bảng đối chiếu [H01](DOI_CHIEU_H01_TRUOC_BAO_VE.md), [câu hỏi ôn](CAU_HOI_ON_BAO_VE.md). Ảnh gửi lặp: ../images/payment-idempotency-hosting/pending-reload.png. Hosting chậm hoặc lỗi: nêu lỗi quan sát được, chuyển sang bộ local đã kiểm nếu đang sẵn sàng; nếu chỉ có ảnh/PDF, nói rõ đang giải thích minh chứng. Không bấm lại khoản thu với mã mới khi chưa biết kết quả.

## Phiếu tự diễn tập — chưa thực hiện

| Ngày/người trình bày | Mốc bắt đầu/kết thúc | Tổng thời gian | Đoạn quá giờ | Lỗi thao tác/câu chưa giải thích được | Việc sửa và lượt kiểm lại |
|---|---|---|---|---|---|
| Chưa ghi | Chưa ghi | Chưa đo | Chưa ghi | Chưa ghi | Chưa ghi |

Bấm giờ thực tế từ lời mở đầu đến kết luận, bao gồm chuyển tab và chờ mạng. Dừng từng đoạn đúng mốc dự kiến để tập rút gọn. Chỉ đánh dấu diễn tập hoàn thành sau khi sinh viên thực hiện và ghi kết quả; thời gian chạy script không thay thế thời gian nói.
