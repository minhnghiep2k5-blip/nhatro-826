# Xử lý thiếu dữ liệu demo hosting — W9-03

## Kết quả đã xác minh

Bản sao Aiven ngày 19/12/2026 có 20 invoices nhưng 0 invoice_items, 0 payments, 0 room_amenities và 0 contract_services. Phục hồi 30 bảng vào schema riêng giữ số dòng khớp nguồn. 20 hóa đơn không đối soát được từ dòng chi tiết. Không có orphan contract.room_id trong phép kiểm này.

Số lượng 10 phòng/20 khách/20 hợp đồng/20 hóa đơn vẫn đúng, nhưng chưa đạt chất lượng dữ liệu để demo hóa đơn, thanh toán và lọc tiện ích. Không coi số tổng trên hóa đơn là chứng cứ tiền đã thu.

## Phương án thực hiện tiếp

1. Giữ dump hiện tại trong .local/backups, không chia sẻ bản dump chứa tài khoản/dữ liệu riêng.
2. Dùng bộ tuần 8 trong schema biệt lập làm đầu vào demo: 10/20/20/20, có 100 invoice_items, 8 payments và 30 room_amenities đã kiểm. Ghi rõ mọi khoản thu là mô phỏng.
3. Chuẩn bị môi trường demo riêng hoặc bộ bản ghi mới có mã nhận diện mô phỏng; không sửa trực tiếp 20 hóa đơn đã phát hành để làm khớp bằng số liệu suy đoán.
4. Với bản ghi đang dùng thực sự, chỉ phục hồi chi tiết từ nguồn gốc có thể đối chiếu hoặc lập quy trình điều chỉnh/huỷ hợp lệ. Không chạy seed trên DB hiện hành.
5. Trước demo: tổng dòng trừ giảm giá bằng total_amount; tổng khoản thu chưa hoàn tác và nghiệp vụ cọc liên quan khớp paid_amount; còn nợ đúng. Đối chiếu trạng thái phòng với kỳ hợp đồng, tiện ích phòng và đơn giá nước 15.000/phòng/tháng.
6. Diễn tập trình duyệt toàn vòng trên dữ liệu mô phỏng riêng, lưu ảnh và mốc kiểm. Chưa đánh dấu nghiệm thu hosting khi chỉ chạy API/test cục bộ.

## Trạng thái

Đã xác minh nguyên nhân từ seed cũ và hoàn thành bộ thay thế cục bộ. Hosting có bộ demo tài chính riêng đã kiểm API + đọc lại UI; chưa sửa 20 hóa đơn cũ. Không cần xóa dữ liệu hiện hành để diễn tập.

## Kết luận truy nguồn 21/12/2026

Cả 20 hóa đơn thiếu chi tiết khớp công thức seed cũ (commits 055234b, 563beca): tổng cố định 2.350.000, kỳ lặp tháng 1–12, trạng thái/đã thu theo vòng. Mã cũ chưa từng tạo invoice_items hoặc payments; đây là dữ liệu mô phỏng thiếu cấu trúc từ lúc tạo, không phải bằng chứng mất dòng khi chuyển hosting. Bộ seed hiện tại đã sửa nhưng không thể dùng để khôi phục hóa đơn cũ vì kỳ/tổng/chỉ số không khớp. Bằng chứng SELECT: tasks/legacy-invoice-source-audit.json.

**Quyết định:** giữ 20 hóa đơn cũ làm dấu vết dữ liệu thử, không dùng làm minh chứng hóa đơn/thu tiền đã đối soát. Không thêm dòng bù tổng hay phiếu thu giả để làm sạch số liệu. Dùng bộ mới trên schema riêng để diễn tập; hồ sơ online MP-W9-DEC20 tiếp tục là ví dụ online đã đối soát. Dữ liệu hệ thống trên dashboard hosting còn chứa số mô phỏng cũ, không dùng để kết luận doanh thu thực.

Lượt cục bộ mới không checkpoint hoàn tất 27 giây, đủ luồng yêu cầu → hợp đồng → hóa đơn → thu hai lần → khách xem nợ 0; chatbot fallback kiểm riêng ngay sau. 21 hóa đơn/103 dòng/10 khoản thu sau demo, mọi tổng khớp. Chưa phải diễn tập toàn vòng ghi bằng UI trên hosting hoặc buổi thuyết trình 8 phút.
