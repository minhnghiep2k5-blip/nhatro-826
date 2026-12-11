# Sơ đồ tuần 4

Nguồn schema hiện hành: tasks/week4-schema-evidence.json, lấy ngày 11/12/2026. DOT và SVG có thể đọc/phóng to, PNG dùng trong Word. Các sơ đồ hiện hành chứa 24 bảng, không đưa bốn bảng đề xuất vào hình như đã triển khai. ERD nhóm lặp bảng tham chiếu để dễ đọc; FK ra ngoài nhóm xem hình tổng quan/từ điển. Các thuộc tính trên hình rút gọn.

Dựng lại bằng Node, @viz-js/viz và sharp. Cài công cụ trong thư mục tạm riêng, không thêm vào dependency chạy website. Đặt VIZ_MODULE_PATH và SHARP_MODULE_PATH trỏ đến hai package đã cài, rồi chạy node report/scripts/build-week4-diagrams.cjs từ repo. Không dùng dữ liệu hồ sơ cá nhân để sinh sơ đồ. Báo cáo Word tuần 4: python report/scripts/build-week4.py; báo cáo chính: python report/scripts/export-docx.py (python-docx và Pillow).
