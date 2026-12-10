# Tuần 5 · Thiết kế giao diện Nhà trọ 826

**Sản phẩm PI 2.3** gồm [bộ mockup sáu màn hình có thể bấm thử](TUAN_5_MOCKUP.html) và [mục 3.3 của Chương 3](../chapters/CHUONG_3_THIET_KE_HE_THONG.md). Mở tệp HTML bằng trình duyệt trong thư mục dự án để tải ảnh phòng đi kèm.

| Màn hình | Người dùng | Nội dung cần đối chiếu |
|---|---|---|
| Danh sách phòng | Khách | Chọn ngân sách và số người ở, xem kết quả hoặc thông báo trống. |
| Chi tiết phòng | Khách | Kiểm tra giá thuê, cọc, sức chứa, chi phí dịch vụ và nội quy. |
| Đăng ký thuê | Khách đã đăng nhập trên website | Điền ngày vào ở, số người, gửi và theo dõi yêu cầu. |
| Quản lý hợp đồng | Chủ trọ | Đối chiếu phòng đang thuê, người đại diện, thời hạn, giá và cọc. |
| Hóa đơn | Khách thuê | Đối chiếu khoản mục, tổng tiền và thông tin thanh toán. |
| Chatbot | Khách | Hỏi theo ngân sách, mở phòng gợi ý, tiếp tục đăng ký. |

**Kịch bản trình diễn.** Chọn Trợ lý AI → Dưới 2 triệu. Kết quả gồm P103. Chuyển sang Tối đa 2 triệu để thấy thêm P201. Chọn P201, đối chiếu chi phí rồi gửi form mẫu. Chọn Hợp đồng để xem ví dụ riêng về P101 đang thuê và mở hóa đơn liên quan. Dữ liệu minh họa trong mockup chỉ tồn tại trên trang đang mở.

**Điểm kiểm tra trên website.** Thử trên điện thoại với tài khoản đang thuê để kiểm tra menu theo vai trò. Bấm thẻ trong chat rồi mở lại hội thoại. Gửi yêu cầu với phòng còn trống. Khi mạng lỗi, danh sách phòng hiển thị nút thử lại. Việc kiểm tra tích hợp với máy chủ triển khai và bộ 10 câu AI thuộc Tuần 8–9.

**Kết quả ngày 08/12/2026.** Chrome đã chạy thử bản React với API giả lập ở độ rộng 360, 375, 768 và 1280 px. Ở 375 px, kịch bản đã mở menu của khách thuê, hỏi AI, chọn thẻ phòng, kiểm tra đơn vị dịch vụ, mở lại hội thoại, gửi form và chuyển đến trang theo dõi. Kịch bản riêng đã xác nhận nút **Thử lại** tải được danh sách sau lỗi API. Sáu màn hình của mockup được kiểm tra ở 375 và 1080 px. Frontend và backend build thành công, frontend qua lint, backend đạt 27/27 kiểm thử đơn vị.
