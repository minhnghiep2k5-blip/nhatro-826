# Chạy diễn tập phục hồi riêng

Chạy từ gốc fullstack-docs. Cần MySQL local, bộ MySQL client và backend đã build. Cấu hình nguồn riêng nằm .local/hosting-week7.env và .local/supabase-storage.env; không gửi vào chat/GitHub. Cấu hình đích backend/.env bắt buộc host localhost/127.0.0.1/::1.

1. Chạy `node deploy/rehearse-local-restore.cjs`: dump Aiven chỉ đọc, tạo schema nhatro826_restore_w9_<timestamp> mới, không xóa schema cũ. Script hiện ghi tasks/week9-restore-check.json; lưu bằng chứng cũ trước, chép kết quả mới thành tasks/recovery-db-20261224.json rồi trả bằng chứng cũ về vị trí cũ. Tên ngày là tên bộ diễn tập hiện tại, khi tổ chức đợt mới cần dùng tên kết quả riêng.
2. Chạy `node deploy/prepare-recovery-assets.cjs`. Script chỉ chấp nhận schema phục hồi theo tiền tố; tải tệp tham chiếu, lưu backup/manifest trong .local, chép vùng mới và sửa đường dẫn ảnh trên DB local. Không chạy lại trên thư mục đã phục hồi; muốn lượt mới hãy tạo snapshot/schema mới.
3. Chạy `node deploy/run-recovery-demo.cjs`. API http://127.0.0.1:3013/api/v1, chỉ loopback. Provider lưu trữ local, khóa Supabase/AI/email không nạp vào ứng dụng; dừng cron. Tài khoản bản sao dùng tệp riêng, không ghi mật khẩu trong tài liệu.
4. Chạy `node deploy/check-recovery-app.cjs`. Kiểm đăng nhập, số liệu, byte ảnh/quyền và replay phiếu thử đã đảo. Chỉ có đăng nhập và một POST replay trên DB local; không tạo khoản thu mới.
5. Trong frontend, đặt VITE_API_BASE_URL=http://127.0.0.1:3013/api/v1 rồi chạy Vite với --host 127.0.0.1 --port 5183 --strictPort. Chạy `node deploy/check-recovery-browser.cjs` từ gốc repo để đọc UI; script dùng Playwright của workspace hiện tại.
6. Dừng đúng hai tiến trình kiểm thử sau khi hoàn tất. Giữ bản sao ở vùng riêng cho tới khi hết nhu cầu; không commit dump, manifest hoặc ảnh hồ sơ. Không tự chạy seed/reset trên hosting để làm số liệu đẹp hơn.

Nếu thiếu tệp, sai quyền hoặc số liệu thay đổi: ghi lỗi, giữ snapshot và dừng nghiệm thu; không sửa nguồn để ép kết quả đạt. Đọc giới hạn tại report/weekly/DIEN_TAP_PHUC_HOI_20261224.md. Chưa thực hiện di chuyển hoặc phục hồi cloud production.
