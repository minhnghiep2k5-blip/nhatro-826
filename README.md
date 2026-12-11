# Nhà trọ 826

Hệ thống quản lý và tư vấn thuê phòng theo H01, gồm quản lý phòng, yêu cầu thuê, khách và hợp đồng, hóa đơn và thanh toán, trợ lý AI.

## Tài liệu

- [Bàn giao hiện hành](report/HANDOFF_TIEN_DO_DO_AN.md)
- [Đối chiếu H01 và khảo sát](report/DOI_CHIEU_H01_VA_KHAO_SAT.md)
- [Tiến độ tuần 1](report/deliverables/Bao_Cao_Tien_Do_Tuan_1_Nha_Tro_826.docx)
- [Tiến độ tuần 2](report/deliverables/Bao_Cao_Tien_Do_Tuan_2_Nha_Tro_826.docx)
- [Tiến độ tuần 5](report/deliverables/Bao_Cao_Tien_Do_Tuan_5_Nha_Tro_826.docx)
- [Tiến độ tuần 6](report/deliverables/Bao_Cao_Tien_Do_Tuan_6_Nha_Tro_826.docx)
- [Thiết kế tương tác tuần 5](report/weekly/TUAN_5_MOCKUP.html)
- [Báo cáo bốn chương](report/deliverables/Bao_Cao_DATN_Nha_Tro_826.docx)
- [Kiểm tra](tasks/acceptance-report.md)

## Chạy dự án

Backend dùng NestJS/MySQL, cấu hình riêng trong backend/.env. Không đưa bí mật vào Git hoặc báo cáo. Trong terminal backend chạy npm ci, npm run migration:run, npm run dev. Trong terminal frontend chạy npm ci, npm run dev -- --host 127.0.0.1.

Website http://localhost:5173, API http://localhost:3000/api/v1. Không chạy lại seed trên dữ liệu đang dùng. Xem deploy/DEPLOY_GUIDE.md để triển khai.

## Quy tắc và kiểm tra

Nước 15.000 đồng/phòng/tháng. Điện theo kWh, dịch vụ theo đơn vị đăng ký. Hóa đơn đã lập giữ snapshot. Khảo sát có 15 dòng giả lập và 3 dòng chưa xác minh. Nội quy và dữ liệu demo cần chủ trọ xác nhận.

Backend kiểm tra bằng npm test -- --runInBand và npm run build. Frontend dùng npm run lint và npm run build. Bản ngày 10/12/2026 được kiểm tra tại localhost, trạng thái hosting và giới hạn nghiệm thu ghi trong bàn giao.


## Cấu trúc thư mục

- backend/ — API NestJS, migration, seed, test và ảnh minh họa của ứng dụng.
- frontend/ — giao diện React, cấu hình Vite và tài nguyên giao diện.
- share-docs/ — mô tả bài toán, đặc tả API và CSDL dùng chung.
- report/chapters/ — nội dung bốn chương báo cáo.
- report/weekly/ — nội dung từng tuần và mockup.
- report/deliverables/ — bản Word và slide nộp/bảo vệ.
- report/images/ — sơ đồ, mockup và ảnh giao diện đã kiểm tra.
- report/scripts/ — công cụ xuất báo cáo, chạy được ở vị trí clone bất kỳ.
- report/sources/ — kế hoạch bổ sung và nguồn gốc lưu cục bộ.
- tasks/ — kế hoạch công việc, kết quả kiểm thử và bằng chứng chatbot.
- deploy/ — cấu hình và hướng dẫn triển khai.
- .local/ — công cụ hỗ trợ riêng trên máy, được Git bỏ qua.

Mô tả bài toán chính nằm tại [share-docs/MO_TA_BAI_TOAN.md](share-docs/MO_TA_BAI_TOAN.md). Công cụ agent không phải phụ thuộc chạy ứng dụng. Bản clone từ GitHub không cần thư mục .local. Bản PDF H01 và Excel khảo sát gốc giữ cục bộ để tránh đưa bản ghi cá nhân lên repository; kết quả tổng hợp nằm trong báo cáo đối chiếu.

Xuất báo cáo bằng python report/scripts/export-docx.py sau khi cài python-docx. Giấy phép và ghi nhận nguồn của mã nền được giữ nguyên trong backend và frontend.


## Làm đồ án theo tuần

Đọc [phỏng vấn mô phỏng](report/weekly/PHONG_VAN_MO_PHONG_VA_GIA_DINH.md), [hồ sơ tuần 2](report/weekly/TUAN_2_PHAN_TICH_YEU_CAU_VA_USE_CASE.md) và [sổ theo dõi cập nhật](tasks/theo-doi-cap-nhat-theo-tuan.md) trước mỗi tuần. Những mục đến hạn từ tuần trước phải được rà lại, có bằng chứng mới được đóng. Công cụ xuất tiến độ tuần 1/2 nằm trong report/scripts/build-week1.py và build-week2.py, dùng python-docx, Pillow và phông Noto Sans trong backend/assets/fonts.

### Tiến độ tuần 3

Đặc tả 5 UC và 36 ca kiểm tra: [hồ sơ tuần 3](report/weekly/TUAN_3_DAC_TA_USE_CASE.md). [Báo cáo tiến độ Word](report/deliverables/Bao_Cao_Tien_Do_Tuan_3_Nha_Tro_826.docx). PI 3.1–3.4 đã kiểm một phần và sửa nhánh duyệt yêu cầu; các phần còn mở theo [sổ TD](tasks/theo-doi-cap-nhat-theo-tuan.md).

### Tiến độ tuần 4

[Thiết kế dữ liệu, kiến trúc và AI](report/weekly/TUAN_4_THIET_KE_KIEN_TRUC_VA_CSDL.md), [từ điển schema](share-docs/DATABASE_DICTIONARY_WEEK4.md), [báo cáo Word](report/deliverables/Bao_Cao_Tien_Do_Tuan_4_Nha_Tro_826.docx). Sơ đồ hiện hành có nguồn DOT/SVG trong report/diagrams; thiết kế đích tách rõ phần chưa migration. Sửa hủy hóa đơn có khóa; 54 unit test đạt.
