# Diễn tập phục hồi ứng dụng — 24/12/2026

Phạm vi H01 tuần 9, W9-05: bản sao Aiven được phục hồi vào MySQL cục bộ mới, các tệp đang được DB tham chiếu được sao lưu rồi phục hồi vào thư mục mới, ứng dụng đọc bản phục hồi. Không cập nhật DB/tệp hosting, không xóa hoặc reset dữ liệu gốc. AI/email ngoài hệ thống và cron tắt.

## Kết quả

- 30 bảng khớp số dòng sau dump/restore, không có hợp đồng mồ côi phòng. 20 hóa đơn lịch sử vẫn thiếu chi tiết như nguồn; phục hồi không tạo dữ liệu chưa từng tồn tại.
- 31 liên kết ảnh: 30 công khai và 1 riêng tư; đã tải bản sao, chép sang vùng phục hồi và đối chiếu SHA-256 nội dung. Chỉ sửa đường dẫn ảnh trong DB phục hồi để trỏ tệp local, không sửa nguồn.
- Đăng nhập admin/customer trên bản phục hồi thành công. Hóa đơn 22 giữ tổng/thu đủ 1.655.000; hóa đơn 25 hủy, thu hợp lệ 0.
- Tất cả ảnh công khai trả 200 và khớp byte. Ảnh riêng: admin 200/khớp byte, customer 403, chưa đăng nhập 401; đường dẫn public trả 404.
- Mã chống gửi lặp tồn tại sau phục hồi: replay khoản 200.000 của hóa đơn 25 trả phiếu đã đảo, không thu lại. Toàn bộ số tiền/trạng thái hóa đơn và phiếu thu không đổi trước/sau kiểm.
- Kiểm trình duyệt được ghi riêng tại tasks/recovery-browser-20261224.json; không suy kết quả API thành kết quả UI.

Nguồn: tasks/recovery-db-20261224.json, recovery-assets-20261224.json, recovery-app-20261224.json. Các SQL dump, manifest ảnh và cấu hình phục hồi chứa dữ liệu riêng chỉ lưu .local, không commit.

## Giới hạn được giữ rõ

Diễn tập khôi phục trên máy từ bản sao cloud, không phải thử mất toàn bộ tài khoản cloud hoặc triển khai sang nhà cung cấp mới. Chỉ bảo vệ tệp đang có liên kết trong CSDL; không bao gồm object mồ côi trong bucket. Dump DB và tải tệp không phải snapshot phân tán nguyên tử: khi phục hồi thực tế cần chặn thay đổi tệp/nghiệp vụ trong cửa sổ sao lưu hoặc dùng cơ chế phiên bản. Lần này mọi tệp đang tham chiếu tải và kiểm byte được, không chứng minh thời điểm DB/tệp luôn đồng nhất khi có ghi đồng thời.

Chấp nhận W9-05 ở phạm vi diễn tập DB + tệp tham chiếu + ứng dụng + quyền đã nêu. Không coi đây là nghiệm thu toàn bộ H01, dữ liệu tài chính lịch sử hoặc cam kết thời gian phục hồi.
