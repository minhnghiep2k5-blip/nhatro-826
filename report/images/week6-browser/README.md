# Minh chứng tuần 6

Ảnh chụp ngày 11/12/2026, Chrome qua Playwright, React cổng 5176 nối API thật cổng 3006 và schema MySQL kiểm thử riêng. Tất cả tên, số giấy tờ, điện thoại và phòng trong ảnh là dữ liệu mô phỏng; không phải khảo sát thực địa. Các mã W6UI/MO-PHONG là bản ghi tạo khi kiểm; có thể thấy bản ghi của lần kiểm trước vì không reset DB.

- rooms-1280.png: thêm/sửa giá phòng, tải lại từ MySQL.
- tenants-1280.png: hồ sơ đã sửa tên và tải lại.
- tenant-edit-360.png: biểu mẫu sửa khách trên mobile.
- users-360.png: khóa/mở tài khoản, cuộn bảng trong vùng trên mobile.

Nguồn tái chạy: report/scripts/check-week6-web.cjs. Kết quả máy đọc: tasks/week6-browser-check.json. Không có mock API trong bài kiểm này.
