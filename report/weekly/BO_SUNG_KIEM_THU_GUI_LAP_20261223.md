# Kiểm thu tiền chống gửi lặp — 23/12/2026

Phạm vi H01 UC4 / PI 4.2; dữ liệu kiểm thử mô phỏng, không chuyển tiền ngân hàng.

- 9/9 E2E MySQL đạt: tuần tự, đồng thời, nội dung khác, hai mã, trả đủ, quyền khách, hoàn tác/hủy, ảnh chỉ upload một lần, tương thích client cũ và giữ lịch sử khi rollback.
- 7 kiểm sessionStorage đạt; 15/15 hồi quy tài chính đạt; build/lint backend/frontend đạt.
- Browser cục bộ: máy chủ thật ghi 100.000 nhưng cố ý bỏ phản hồi; reload rồi xác nhận lại cùng mã trả phiếu cũ. Ba yêu cầu đồng thời 200.000 tạo một phiếu. Hoàn tác cả hai và hủy hóa đơn, replay không thu lại; 78 hóa đơn có trước không đổi.
- Lượt E2E đầu dùng tổng tiền cố định sai do đơn giá bộ hồi quy đã đổi. Sửa fixture theo tổng thực tế, không sửa thuật toán tiền để ép kiểm đạt. Lượt browser đầu sai độ dài mã CCCD mô phỏng, sau đó kỳ vọng sai câu toast; giữ bằng chứng cục bộ, không ghi hosting trong các lượt này.
- Backup Aiven và phục hồi 30 bảng khớp số dòng. Nâng migration additive, giữ nguyên 24 hóa đơn/5 khoản thu; chạy lần hai không đổi. 20 hóa đơn seed cũ thiếu chi tiết vẫn là hạn chế riêng.
- Hosting revision 6e146fe đã kiểm Chrome thật: mất phản hồi sau commit, reload và replay cùng phiếu; 3 POST đồng thời chỉ ghi một lần. Hai phiếu thử hoàn tác, hóa đơn 25 hủy, thu hợp lệ 0; 24 hóa đơn cũ không đổi. Nguồn tasks/payment-idempotency-hosting-browser.json.

Giới hạn: idempotencyKey tùy chọn cho client cũ; chỉ web mới có cơ chế giữ mã trong cùng tab. Mã khác nhau được coi là lần thu khác. Không tuyên bố chống trùng mọi giao dịch hoặc nghiệm thu toàn bộ H01.


Word 66 trang và slide 14 trang đã xuất lại; kiểm render trang Word 62–66 và toàn bộ slide, không tràn chữ. Bằng chứng tasks/artifacts-idempotency-20261223.json.
