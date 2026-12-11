# Kế hoạch thực hiện tuần 6 theo H01

Lịch H01 17–23/12/2026; triển khai sớm theo yêu cầu người dùng ngày 11/12/2026. Mục 9 yêu cầu CSDL và quản lý tài khoản, phòng, khách thuê; đối chiếu PI 3.1–3.4 và dữ liệu thử PI 4.2. Không mở rộng sang quyết toán hoặc coi TK tuần 4 đã triển khai.

1. Dựng MySQL rỗng trong schema kiểm thử riêng, chạy migration và seed. Đạt khi đủ 24 bảng nghiệp vụ, FK/CHECK, dữ liệu demo nhất quán và có cơ chế tránh seed đè dữ liệu đang dùng.
2. Sửa seed dịch vụ, bổ sung mapping tiện ích demo rõ ràng, bỏ khẳng định nội quy chưa xác minh; kiểm số liệu hóa đơn mẫu có khoản mục/lần thu tương ứng. Chỉ chạy trên schema mới, không sửa dữ liệu thật bằng seed.
3. Kiểm API với MySQL: đăng nhập/refresh/logout, admin và customer, khóa tài khoản, CRUD phòng, ẩn/xóa phòng, CRUD/link khách thuê, truy cập chéo và ảnh riêng tư. Sửa lỗi tìm thấy bằng kiểm hồi quy.
4. Kiểm giao diện React nối API thật trên môi trường kiểm thử riêng: đăng nhập admin, sửa phòng/khách, tải lại trang, danh sách công khai phản ánh thay đổi; kiểm customer bị chặn quản trị. Playwright đã được người dùng cho phép.
5. Cập nhật tuần 6, Chương 4, tiến độ TD và báo cáo Word; chạy build/lint/test phù hợp, push GitHub và xác minh triển khai mã. Không đưa schema thử hoặc dữ liệu cá nhân lên hosting.

TD-05 xử lý bộ demo và nguồn tiện ích; dữ liệu cũ R98620 chỉ kiểm đọc/phân loại, không tự xóa. TD-06 kiểm quyền/ảnh riêng tư. TD-02/03/11 giữ lộ trình tuần 7 cho nghiệp vụ liên kết và cạnh tranh; TD-07 đo hiệu năng tuần 8–9; TD-08 SMTP/LLM/backup chưa đủ môi trường.

## Kết quả

- [x] W6-01 Migration/seed mới và dữ liệu có bằng chứng.
- [x] W6-02 API tài khoản, phòng, khách và quyền được kiểm với MySQL.
- [x] W6-03 Giao diện kết nối API thật được kiểm.
- [x] W6-04 Báo cáo/tiến độ/triển khai cập nhật đúng kết quả.

Đã xuất báo cáo tuần 6 bốn trang và cập nhật báo cáo tổng hợp 66 trang; kiểm hình các trang thay đổi. Mã nguồn 9765865 đã push và xác minh Vercel/backend online; xem week6-hosting-check.json. Các TD còn mở được ghi trong báo cáo, không đóng nhầm theo kết quả CRUD.
