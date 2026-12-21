# Kịch bản trình diễn Nhà trọ 826 — 8 phút

Bản chuẩn bị 21/12/2026, phục vụ H01 PI 4.2 và tuần 10. Chưa có buổi bảo vệ/diễn tập 8 phút thực tế. Dùng hồ sơ mô phỏng, không đưa mật khẩu hay giấy tờ cá nhân lên màn chiếu.

| Thời lượng | Thao tác | Nội dung trình bày và điểm đối chiếu |
|---|---|---|
| 0:00–1:00 | Mở danh sách và chi tiết phòng | UC1, lọc phòng và thông tin giá; nước 15.000 đồng/phòng/tháng. |
| 1:00–2:00 | Mở chatbot, hỏi giá nước và phòng theo nhu cầu | UC5, trả lời từ dữ liệu hệ thống; không hứa mọi câu trả lời luôn chính xác. Nếu provider lỗi, nêu rõ fallback. |
| 2:00–3:00 | Giới thiệu yêu cầu thuê và hợp đồng | UC2/UC3; duyệt yêu cầu không đồng nghĩa đã thu cọc. Không gửi yêu cầu hay ký hợp đồng thật trong buổi trình bày. |
| 3:00–5:00 | Quản trị → Hóa đơn, lọc MP-UI-DEC21, kỳ 2026-12 | UC4; tổng 1.655.000, tiền đã thu 1.655.000, nợ 0. Mở Lịch sử thu để giải thích hai lần thu. Không thu thêm vào hóa đơn đã trả đủ. |
| 5:00–6:00 | Tổng quan → Dữ liệu hệ thống | Chỉ rõ có bản ghi thử trong hệ thống. Nếu chuyển Xem mẫu vận hành, nói rõ là số minh họa riêng, không phải tổng của hóa đơn vừa demo. |
| 6:00–7:00 | Trình bày ảnh phòng và cơ chế bảo vệ ảnh riêng tư | Supabase public/private; private API anonymous 401, customer 403 đã có bằng chứng. Không mở giấy tờ thật. |
| 7:00–8:00 | Nêu kết quả và giới hạn | Chuỗi online đã thao tác bằng UI, kiểm một tình huống; 20 hóa đơn cũ thiếu chi tiết; điện thoại theo xác nhận người dùng; không tuyên bố nghiệm thu 100%. |

## Chuẩn bị trước buổi trình bày

Mở website/API trước để phát hiện chậm kết nối; chờ login hoàn tất, không bấm liên tục. Kiểm phòng mẫu/ảnh/chat và hóa đơn 22 còn truy cập được. Nếu hosting không ổn, chuyển bộ demo local đã kiểm và nói rõ đang dùng localhost; không dùng ảnh chụp để khẳng định đang thao tác live.

Các ảnh minh chứng: report/images/week9-online-finance, week9-upload-ui, login-deploy-20261221. Bản ghi tháng 11 bị từ chối INV_006 là ca kiểm bảng giá hiệu lực, không phải hóa đơn đã thu. Những số lượng 10/20/20/20 thuộc bộ seed đã kiểm, không tự áp lên hosting sau khi thêm hồ sơ thử.
