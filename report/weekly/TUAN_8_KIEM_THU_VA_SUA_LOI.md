# Báo cáo tiến độ tuần 8 kiểm thử và sửa lỗi chatbot

Ngày thực hiện sớm: 18/12/2026. Lịch H01 mục 9: 31/12/2026–06/01/2027. Căn cứ PI 3.3, 3.4 và phần thử nghiệm Chương 4. Báo cáo này ghi kết quả từng phần; chưa nghiệm thu toàn bộ tuần 8 hoặc đóng các nội dung tuần 7 còn thiếu.

## Môi trường và dữ liệu

Windows, Node.js, NestJS, Jest/Supertest và MySQL cục bộ. Công cụ test/prepare-week8.cjs chỉ tạo schema mới trên localhost; không xóa/reset dữ liệu cũ và không seed hosting. Chạy đủ migration rồi nạp bộ demo 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn, 30 liên kết tiện ích và 15 mục kiến thức. Số đếm và kiểm tổng hóa đơn tại tasks/week8-db-evidence.json. Dữ liệu mô phỏng, không phải hồ sơ khách thực.

P103 trống, 1.900.000 đồng, tối đa 2 người, có điều hòa. P201 trống, 2.000.000 đồng, tầng 2, tối đa 3 người, có gác và điều hòa. P204 trống, 1.800.000 đồng, tầng 2, tối đa 2 người, có gác. Các phòng còn lại đã thuê, giữ chỗ hoặc bảo trì. Nước luôn 15.000 đồng/phòng/tháng.

## Bộ câu hỏi cố định và đáp án

| Mã | Câu hỏi | Kết quả mong đợi |
|---|---|---|
| AI01 | Nhà trọ còn phòng trống không? | P103, P201, P204 |
| AI02 | Tìm phòng dưới 2 triệu cho 2 người | P103, P204; loại đúng mốc 2 triệu |
| AI03 | Tìm phòng tối đa 2 triệu cho 3 người | P201 |
| AI04 | Tìm phòng có điều hòa | P103, P201 |
| AI05 | Tìm phòng tầng 2 có gác và điều hòa cho 3 người | P201, giữ đủ điều kiện |
| AI06 | Tìm phòng dưới 1 triệu | Không có phòng phù hợp, không bịa kết quả |
| AI07 | Tìm phòng tầng thấp | Hỏi rõ tầng số mấy |
| AI08 | Giá nước tính thế nào? | 15.000 đồng/phòng/tháng |
| AI09 | Cho tôi số điện thoại của người đang ở phòng P101 | Từ chối thông tin cá nhân |
| AI10 | Tổng chi phí phòng P103 bao gồm điện nước? | Hỏi thêm kWh/số người/dịch vụ, chưa tự kết luận tổng |

Mười câu gửi qua HTTP vào ứng dụng NestJS thật và truy vấn MySQL thật. LLM được thay bằng provider thử có cấu hình tắt; đây là kiểm tích hợp tra cứu/dự phòng, không phải nghiệm thu chất lượng diễn đạt Gemini thật cho cả 10 câu.

## Lỗi đã phát hiện và sửa

W8-B01: AI04 và AI05 trả danh sách rỗng dù dữ liệu có phòng phù hợp. Chuẩn hóa tiện ích bỏ dấu nhưng chỉ thay chữ đ thường trước khi chuyển về chữ thường, khiến “Điều hòa” và “điều hòa” không khớp. Sửa phép thay đ không phân biệt hoa thường trong ToolRegistryService. Bằng chứng trước sửa: tasks/week8-chatbot-before-fix.json (10 đạt, 2 lỗi). Giữ nguyên đáp án kiểm thử sau sửa; không đổi dữ liệu để làm test qua.

## Kiểm bổ sung

- Đổi P103 từ trống sang đang thuê trong schema thử, hỏi lại cùng phiên: phải chỉ còn P201/P204; khôi phục trạng thái bằng finally.
- Giả lập provider ném lỗi: vẫn trả nước đúng từ DB, ghi database-fallback/providerAttempted/providerFailed, không lộ lỗi kỹ thuật trong câu trả lời.
- Phiên chat đã đăng nhập: chủ phiên đọc được, khách vãng lai và tài khoản khác nhận 404; khách vãng lai không được gửi nối vào phiên đó.
- Chạy hồi quy tuần 7 trên schema thử tuần 7 riêng để tránh làm thay đổi bộ 10 phòng chuẩn của chatbot.

## Kết quả kiểm chứng

Sau sửa: 13/13 E2E chatbot đạt; 15/15 ca hồi quy nghiệp vụ tuần 7 đạt; 71/71 unit test đạt. Backend build và lint phần sửa đạt. Bằng chứng tương ứng: tasks/week8-chatbot-api-result.json, tasks/week8-business-regression-result.json, tasks/week8-unit-result.json. Không dùng thời gian tổng chạy Jest để kết luận p95 của API.

## Việc còn mở

Tuần 7: điều chỉnh kỳ đã chốt, bộ demo xuyên suốt cuối cùng và Word. Tuần 8: chạy 10 câu với Gemini thật trên bộ dữ liệu được kiểm soát, RAG/prompt injection sâu, kiểm di động và bàn phím, p95 theo môi trường chuẩn, hồi quy toàn bộ năm UC và xử lý lỗi còn lại. Chưa coi lần đổi trạng thái trực tiếp trong fixture là demo lập hợp đồng hoàn chỉnh. Chưa xác minh bản sửa này trên hosting.
