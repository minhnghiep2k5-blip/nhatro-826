# Kế hoạch tuần 9 theo H01

Bắt đầu sớm 19/12/2026. Lịch chính 07–13/01/2027.

- [x] W9-01 Kiểm chỉ đọc HTTPS, API công khai, CORS và TLS Aiven; lưu bằng chứng.
- [x] W9-02 Kiểm đếm hosting đủ 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn; không seed lại.
- [x] W9-03 Chuỗi UI hosting trên bộ mô phỏng riêng đã đạt ngày 21/12; xem W9-03d. Không áp chất lượng bộ mới cho 20 hóa đơn seed lịch sử. Phần dữ liệu cũ được giữ nguyên và theo dõi riêng.
- [x] W9-04 Người dùng báo đã thử điện thoại ổn sau hướng dẫn 4G/5G; nguồn xác nhận người dùng, không có phép đo hoặc quan sát độc lập. tasks/week9-phone-user-confirmation.json.
- [x] W9-05 Đạt phạm vi diễn tập ứng dụng trên bản phục hồi cục bộ ngày 24/12; chi tiết DIEN_TAP_PHUC_HOI_20261224.md. Lịch sử trước đó: đã phục hồi 30 bảng vào schema mới, thử backup/restore upload cục bộ và sửa CA (77 unit đạt, CA sai bị từ chối). Đã kiểm quyền tải ảnh sau phục hồi tệp cục bộ: admin 200, customer 403, anonymous 401, public 404. Đã xác minh revision Render 782b747 ngày 20/12; đã upload P204 qua hosting vào Supabase và đọc ảnh 200; đã xác minh tệp Supabase còn nguyên sau redeploy (người dùng chủ động xóa liên kết khỏi phòng); đã kiểm private online: anonymous 401, customer 403, bucket chặn public; admin mở lại theo xác nhận người dùng.
- [x] W9-06 Đã đo đọc hosting có giới hạn: 20 lượt tuần tự, 10 lượt đồng thời 2, lưu p95/lỗi; chưa kiểm sức tải tối đa hoặc AI.

Nguồn: report/weekly/TUAN_9_TRIEN_KHAI_THUC_TE.md và tasks/week9-hosting-readonly-check.json. Bắt đầu tuần 9 không đóng các mục chưa xong của tuần 7–8.

- [x] W9-03a Demo cục bộ qua UI với checkpoint, thu hai lần, kiểm công nợ và chatbot fallback; sửa W9-B01. Không thay thế W9-03 hosting. Xem tasks/week9-demo-browser.json và deploy/LOCAL_DEMO.md.

- [x] W9-05a Ảnh Supabase: public giữ byte qua redeploy; private chặn public/anonymous/customer; admin mở lại theo xác nhận người dùng. Chưa đại diện toàn bộ phục hồi hệ thống.

- [x] W9-03b Demo tài chính online trên bản ghi mô phỏng riêng: API tạo/thu hai lần và UI đăng nhập thật đọc lại nợ 0. Không sửa 20 hóa đơn cũ thiếu chi tiết.

- [x] W9-03c Ngày 21/12: diễn tập cục bộ mới liên tục không checkpoint, khách đến thanh toán đủ; đối soát 21 hóa đơn/103 dòng/10 khoản thu không lệch. Truy nguồn 20 hóa đơn hosting khớp seed cũ chỉ tạo tổng, không có dòng gốc để phục hồi. Giữ dữ liệu cũ, không giả tạo dòng bù; phần UI toàn vòng hosting vẫn mở.

- [x] W9-03d Ngày 21/12: toàn chuỗi UC1–UC4 qua UI hosting trên MP-UI-DEC21, không checkpoint; sinh một hợp đồng, thu hai lần, khách xem ở360px. Đối soát giữ nguyên21 hóa đơn trước. UC5 kiểm riêng widget thật trả giá nước, xác minh nguồn llm. Xem tasks/hosted-ui-cycle-dec21.json, hosted-ui-cycle-consistency.json và hosted-ui-chat-dec21.json. Đây là một tình huống, không đóng chất lượng20 hóa đơn seed cũ hoặc toàn bộ kiểm sâu.

- [x] W9-03e Ngày 23/12: 13 phép kiểm API ngoại lệ tài chính online; đọc lại lịch sử trên UI desktop/mobile, hoàn tác thu thử và hủy hóa đơn thử, giữ nguyên 22 hóa đơn trước. Không chứng minh idempotency cho thu từng phần.

- [x] W9-03f Ngày 23/12: kiểm gửi lặp thu từng phần thật trên hosting, gồm mất phản hồi/reload và 3 POST đồng thời. Cùng mã không tạo thêm phiếu; đã hoàn tác/hủy mẫu, không sửa 24 hóa đơn cũ. tasks/payment-idempotency-hosting-browser.json.

Rà ngày 24/12: W9-05 còn mở phạm vi phục hồi toàn hệ thống; các kiểm số dòng/ảnh/quyền đã đạt không tự suy thành một lượt khôi phục đầu-cuối. 20 hóa đơn lịch sử thiếu dòng là hạn chế dữ liệu đã truy nguồn, không phải yêu cầu dựng chứng từ bù.

- [x] W9-05b Ngày 24/12: 30 bảng + 31 ảnh tham chiếu phục hồi vào vùng mới; API local kiểm số tiền, quyền ảnh và replay sau restore không thu lại. Browser local đọc hai phiếu thu hóa đơn 22 tại 1280/360px. Không ghi hosting. Đây là phạm vi chốt W9-05, không phải khôi phục toàn cloud hoặc kiểm tệp mồ côi.
