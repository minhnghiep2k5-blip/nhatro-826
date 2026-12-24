# Cải thiện tổng quan và công nợ — 24/12/2026

Người dùng phản ánh số nợ 18 triệu làm dashboard thiếu thực tế. Đọc API hosting xác nhận 9 hóa đơn cũ có tổng số dư 18.150.000 đồng: id 3,4,5,9,10,11,15,16,17. Đây là nhóm seed lịch sử đã truy nguồn thiếu chi tiết; không tạo thanh toán giả, không xóa hoặc giảm tiền để làm đẹp tổng quan.

## Thay đổi

- KPI chuyển thành “Cần thu · đủ dữ liệu”, có đường dẫn đến hồ sơ chờ kiểm tra. Không dùng số đỏ nổi bật cho số dư chưa đủ chứng từ.
- Khu công nợ có hai nhóm Đủ dữ liệu/Chờ kiểm tra, hiển thị số lượng, lý do, kỳ và hạn, số dư cần đối chiếu, liên kết mở hóa đơn. Giao diện dạng từng hồ sơ dùng được ở 360 px.
- Số dư 18.150.000 vẫn tồn tại và được hiển thị ở nhóm chờ kiểm tra. Kết quả 0 ở nhóm đủ dữ liệu không có nghĩa tổng nợ bằng 0 hoặc khách đã trả tiền.
- API đối chiếu tổng dòng, giảm giá và phiếu thu chưa đảo; không hardcode các id lịch sử. Hóa đơn mới hợp lệ tự xuất hiện ở nhóm đủ dữ liệu; hóa đơn sai khác được đưa vào kiểm tra.
- Trường hợp lỗi tải công nợ/biểu đồ được báo rõ, không ngầm thay bằng số 0. Mẫu vận hành vẫn là chế độ minh họa riêng, không ghi DB.

## Kiểm tra

Bảy điều kiện trên bảng tạm MySQL cục bộ đạt, gồm hóa đơn nhiều dòng có giảm giá, thiếu dòng, lệch tổng/thu, trạng thái sai, loại nháp/hủy và phiếu đã đảo. Lượt đầu phát hiện alias SQL trùng từ khóa MySQL; sửa trước khi triển khai. Backend/frontend build và lint đạt. Browser local xác nhận 9 hồ sơ chờ/18.150.000, nhóm đủ dữ liệu 0, mở hóa đơn, 360 px không tràn và lỗi tải có thông báo. Minh chứng tasks/dashboard-debt-quality-test.json, dashboard-quality-local.json.

Hosting revision 357883f đã xác minh qua Chrome: 9 hồ sơ chờ/18.150.000, đủ dữ liệu 0; xem đủ lý do, mở hóa đơn được, 360 px không tràn và không pageerror. tasks/dashboard-quality-hosting.json; không nâng schema hoặc sửa dữ liệu tài chính. Tính đủ dữ liệu không tự xác nhận chứng từ thực địa, ngân hàng hay phân biệt hồ sơ demo.

