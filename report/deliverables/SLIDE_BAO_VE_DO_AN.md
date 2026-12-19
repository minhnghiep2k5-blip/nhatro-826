# Kịch bản bảo vệ Nhà trọ 826 — 14 slide

Cập nhật 19/12/2026. Thời lượng dự kiến 10 phút trình bày và 3 phút demo. Đã đồng bộ file Slide_Bao_Ve_DATN_Nha_Tro_826.pptx bằng PowerPoint cục bộ theo chấp thuận của người dùng. Có 14 slide và 14 trang ghi chú thuyết trình; đã kiểm hình xuất từng slide.

## 1. Nhà trọ 826
Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI.
Nguyễn Văn Nghiệp — DTC235180135 — KTPM K22B.
GVHD: PGS.TS Nguyễn Văn Núi.
Ghi chú: Giới thiệu phạm vi theo H01 và mốc bằng chứng 19/12/2026.

## 2. Bài toán và nguồn khảo sát
Quản lý phòng, yêu cầu, hợp đồng và công nợ trên cùng hệ thống.
Tư vấn phòng dựa trên giá, tiện ích và trạng thái hiện hành.
Đầu vào gồm hồ sơ mô phỏng và dữ liệu khảo sát chưa xác minh đầy đủ.
Ghi chú: Không trình bày phỏng vấn đóng vai như xác nhận thực địa. Nguồn: report/weekly/PHONG_VAN_MO_PHONG_VA_GIA_DINH.md và Chương 2.

## 3. Phạm vi và người sử dụng
Khách tìm phòng xem danh sách và hỏi chatbot.
Khách đăng nhập gửi yêu cầu, theo dõi dữ liệu thuộc quyền mình.
Chủ trọ quản lý quy trình cho thuê và ghi nhận tiền thực thu.
Ghi chú: DB có admin/customer. Khách thuê là khả năng qua hồ sơ liên kết, không phải role thứ ba.

## 4. Năm Use Case theo H01
UC1: Phòng và tiện ích.
UC2: Yêu cầu thuê và xử lý yêu cầu.
UC3: Khách thuê và hợp đồng.
UC4: Hóa đơn và thanh toán.
UC5: Chatbot tư vấn phòng.
Ghi chú: Đối chiếu FR và ca thử tại Chương 2, không coi đặc tả là chức năng đã nghiệm thu.

## 5. Kiến trúc hệ thống
React 19/Vite trên Vercel giao tiếp NestJS 11 trên Render.
API tổ chức theo module, dùng TypeORM và MySQL Aiven.
Provider AI và email chỉ nhận cấu hình bí mật phía server.
Ghi chú: Một API theo module, chưa triển khai các microservice độc lập. Nguồn: Chương 3 và 4.

## 6. Dữ liệu và ràng buộc
Migration quản lý cấu trúc theo phiên bản.
Transaction và khóa dữ liệu bảo vệ thao tác đồng thời.
Snapshot giữ nội dung hóa đơn tại thời điểm lập.
Bộ mô phỏng: 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn.
Ghi chú: 24 bảng là mốc thiết kế ban đầu. Kiểm đếm hosting ngày 19/12 cũng đạt 10/20/20/20; đây vẫn là dữ liệu demo. Nguồn: tasks/week8-db-evidence.json, tasks/week9-hosting-readonly-check.json.

## 7. Chuỗi thuê phòng
Khách gửi yêu cầu; chủ trọ xử lý và lập hợp đồng.
Bàn giao đủ điều kiện mới kích hoạt kỳ thuê.
Gia hạn, thanh lý và cọc có đối soát cùng lịch sử.
Ghi chú: Chuyển cọc giữa hai kỳ gia hạn không tạo doanh thu. Demo đầy đủ bằng trình duyệt trên hosting còn cần diễn tập.

## 8. Đối soát hóa đơn
Tiền phòng 1.500.000 đồng; điện 140.000 đồng.
Nước 15.000 đồng/phòng/tháng; Wi-Fi 100.000 đồng; rác 40.000 đồng.
Tổng 1.795.000 đồng. Thu 1.500.000 đồng, còn 295.000 đồng.
Ghi chú: Ví dụ mô phỏng, điện 40 kWh × 3.500 đồng và rác 2 người × 20.000 đồng. VietQR hỗ trợ chuyển khoản; chủ trọ xác nhận tiền thực thu. Nguồn: report/weekly/DEMO_TUAN_7_8.md.

## 9. Điều chỉnh có lịch sử
Sửa điểm bàn giao giữa hai đoạn thuê sau khi hủy hợp lệ hóa đơn liên quan.
Giữ chỉ số đầu/cuối kỳ, số ngày và phân bổ nước.
Lưu lý do, người thực hiện, phiên bản trước/sau và mã chống lặp.
Ghi chú: Chưa hỗ trợ điều chỉnh tổng quát kỳ đã thu hoặc quyết toán. Ví dụ 120–160–240 thành 120–170–240, tổng hóa đơn vẫn 1.935.000 đồng. Nguồn: tasks/week7-handover-correction-result.json.

## 10. Chatbot bám dữ liệu
Công cụ tra phòng và đơn giá đọc MySQL.
Kho tri thức truy xuất SQL/FULLTEXT.
Bot hỏi lại khi thiếu đầu vào và từ chối thông tin riêng của người khác.
Ghi chú: SSE chia câu trả lời đã hoàn tất, chưa truyền token trực tiếp. Khi provider lỗi có luồng dự phòng với metadata riêng. Không khẳng định chống mọi prompt injection.

## 11. Kết quả kiểm thử AI
10/10 tình huống đạt đáp án đối chiếu trong bộ cố định.
7 lượt Gemini thật, 2 lượt hỏi làm rõ, 1 lượt chặn dữ liệu riêng.
Đã sửa chuẩn hóa chữ Đ và suy đoán tầng khi yêu cầu mơ hồ.
Ghi chú: Không gọi đây là độ chính xác tổng quát 100%. Nguồn: tasks/week8-live-ai-result.json và week8-live-ai-before-clarification.json.

## 12. Kiểm thử nghiệp vụ và giao diện
77/77 unit backend, 13/13 ca chatbot tích hợp.
15/15 ca nghiệp vụ tài chính trên CSDL thử.
Màn hình điều chỉnh đã kiểm ở 360 và 1280 px.
p95 đọc phòng cục bộ: 10,24 ms, 25 mẫu tuần tự.
Ghi chú: Các bộ có phạm vi khác nhau, không cộng thành tỷ lệ nghiệm thu chung. p95 này không đại diện hosting, AI hoặc tải đồng thời. Nguồn: tasks/week9-ca-unit-result.json, week8-chatbot-api-result.json, week7-handover-correction-result.json, week8-read-performance.json.

## 13. Hosting và phần còn mở
Web và API trả HTTP 200 qua HTTPS ngày 19/12.
CORS cho phép origin frontend, không cấp origin ngoài danh sách.
Mã backend đã bật xác thực CA/tên máy chủ; chờ xác minh revision Render.
Phục hồi 30 bảng đạt số dòng; 20 hóa đơn demo thiếu chi tiết.
Còn kiểm điện thoại mạng khác, tải hosting và vòng demo đầy đủ.
Ghi chú: Mẫu đọc hosting bổ sung: 20 lượt tuần tự p95 366,58 ms; 10 lượt đồng thời 2 p95 1.284,85 ms, không lỗi. Mẫu nhỏ không đại diện tải tối đa/AI. CA đúng kết nối, CA sai bị từ chối với compiled helper; chưa chứng minh revision Render. Phục hồi DB vào schema mới, thiếu invoice_items/payments/room_amenities có sẵn trên hosting nên chưa nghiệm thu demo tài chính. Upload phục hồi chỉ kiểm cục bộ, Render chưa xác minh lưu bền. Nguồn: tasks/week9-ca-integration.json, week9-restore-check.json, week9-hosting-performance.json, week9-upload-restore-check.json.

## 14. Demo và kết luận hiện trạng
Demo cục bộ: yêu cầu → hợp đồng → hóa đơn → thu hai lần.
Hóa đơn 1.655.000 đồng; thu đủ, công nợ về 0.
Bot dự phòng không gợi ý phòng vừa cho thuê.
Còn nghiệm thu vòng hosting, upload bền và điện thoại mạng khác.
Ghi chú: Dữ liệu mô phỏng trên schema riêng, không sửa hosting. Tiền phòng 1.500.000 + điện 140.000 + nước 15.000; không đăng ký wifi/rác nên khác ví dụ 1.795.000 ở slide 8. Trình duyệt bị gián đoạn và tiếp tục từ checkpoint; không phải lượt liên tục. Chat dùng fallback, không tính thêm kết quả Gemini. W9-B01 sửa lưu điện chỉ gửi phòng đã sửa. Hướng dẫn deploy/LOCAL_DEMO.md; bằng chứng tasks/week9-demo-browser.json và week9-demo-chat-browser.json.
