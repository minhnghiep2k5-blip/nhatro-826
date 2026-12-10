# Theo dõi nội dung cần cập nhật theo tuần

Ngày lập 10/12/2026. Đây là sổ theo dõi yêu cầu liên tuần, không phải lịch nhắc tự động. Mỗi khi bắt đầu một tuần, đọc các dòng đến hạn; khi kết thúc tuần, ghi kết quả, bằng chứng và tuần quay lại. Không đóng mục chỉ vì đã có tài liệu hoặc vì test của phần khác đã qua.

| Mã | Phát hiện ở tuần 1–3 | Liên quan | Tuần xử lý / kiểm chứng | Tiêu chí đóng | Trạng thái |
|---|---|---|---|---|---|
| TD-01 | Chi tiết nhánh lỗi và chuyển trạng thái 5 UC cần rà từng luồng | PI 1.3; toàn bộ FR | 3, kiểm thử lại 8 | Mỗi UC có tiền/hậu điều kiện, luồng chính, thay thế, lỗi và ca kiểm tra đúng API | Đã cập nhật đặc tả tuần 3 và 36 ca TC01..36; unit test 45/45 đạt toàn bộ suite, các ca CHỜ tiếp tục tuần 8 |
| TD-02 | Gia hạn tạo hợp đồng mới, nhưng cần xét ngày nối tiếp, sao chép chỉ số điện và truy cập hóa đơn cũ | FR-34/36/47, GT-11 | Thiết kế 4, thực hiện 7, kiểm thử 8 | Không chồng ngày, không thu điện trùng, giữ lịch sử và quyền xem đúng | Tuần 3 xác định lỗi ngày nối tiếp/chỉ số điện và kích hoạt sớm; TC19 chờ thiết kế tuần 4 |
| TD-03 | Hàm tiền phòng hiện xét ngày bắt đầu; chưa có luồng hóa đơn quyết toán hoàn chỉnh và phân bổ nước khi đổi khách giữa kỳ | FR-34/42, BR-09, GT-09 | Đặc tả 3, thiết kế 4, thực hiện 7, kiểm thử 8 | Tiền phòng theo ngày đầu/cuối; tổng nước cùng phòng/tháng không thu trùng; quyết toán có bằng chứng | Đã đặc tả QD-02/03 và TC20/27/28; bổ sung lỗi chọn giá hôm nay/hợp đồng active khi lập bù kỳ. Thiết kế tuần 4 |
| TD-04 | Hủy/lập lại hóa đơn phải khớp khóa duy nhất theo hợp đồng/kỳ; hóa đơn đã thu không được hủy như hóa đơn chưa thu | FR-42/43/44 | 3–4, thực hiện 7, kiểm thử 8 | Ca hủy nháp/chưa thu, chặn hủy đã thu, lập lại có vết và không tạo hai khoản phải thu | Đã kiểm DDL MySQL: active_flag NULL cho cancelled, khóa unique cho phép lập lại; QD-04/TC26 chờ E2E và tranh chấp hủy/thu |
| TD-05 | Bảng phòng và tiện ích demo chưa luôn khớp tên; không tự suy điều hòa từ tên | FR-10/14/52, GT-13 | 4, nhập dữ liệu 6, kiểm thử 8 | Mỗi phòng demo có bộ dữ liệu nhất quán; dữ liệu thực có nguồn xác nhận | Chờ đối chiếu dữ liệu, không sửa DB bằng giả định |
| TD-06 | Xác thực, kho riêng tư và quyền đọc cần kiểm thử toàn luồng; còn cảnh báo dependency | NFR-01..05/10 | 6–8, xác nhận hosting 9 | Test truy cập chéo, không truy cập static CCCD, phiên chat đúng chủ sở hữu, đánh giá audit | Có triển khai và một số unit test, chưa nghiệm thu toàn bộ |
| TD-07 | Mục tiêu hiệu năng chưa đo cùng môi trường chuẩn; thời gian fallback không đại diện LLM | NFR-06..09 | 5 kiểm UI, 8 đo, 9 đo lại hosting | Ghi bộ dữ liệu/máy/mạng, p95, lỗi và nguồn LLM; 360/768/1280px, bàn phím | Đã kiểm trang chủ/danh sách 360/768/1280px, không tràn; chưa kiểm đủ 6 màn hình/bàn phím/p95. SSE hiện chia câu trả lời hoàn tất |
| TD-08 | Quên mật khẩu/email cần SMTP, AI cần nhà cung cấp, hosting và backup cần môi trường thật | FR-03/52/57; NFR-11/12; PI 4.1 | 7–9 | Kiểm tra email, AI tool-call, HTTPS, cookie/CORS và phục hồi bản sao lưu | Chưa nghiệm thu môi trường triển khai |
| TD-09 | Chỉ mục 5 UC được giữ ở sơ đồ tổng quát; thiết kế chi tiết phải theo giả định mới | PI 2.1/2.2/2.3 | 4–5 | ERD/lớp/SOA và 6 mockup khớp FR/NFR, GT và quyền | Có bản cũ, cần cập nhật theo đường cơ sở tuần 2 |
| TD-10 | Nguồn khảo sát thực địa chưa xác nhận | PI 1.1, GT-01..14 | Khi có chứng từ; rà lại 9–10 | Mẫu đã ẩn danh và xác nhận chủ trọ; ghi ngày nhận thật | Chỉ chốt mô phỏng, không chốt khảo sát thực địa |

| TD-11 | Duyệt/giữ chỗ chưa nguyên tử, chưa có chủ sở hữu giữ chỗ, gửi trùng đồng thời và ngày quá khứ cần kiểm | FR-20..24; NFR-03/10 | Đã sửa một phần 3; thiết kế 4, thực hiện 6–7, kiểm thử 8 | Chặn phòng không phù hợp và ghi dở dang; một yêu cầu mở/khách/phòng dưới cạnh tranh; ngày hợp lệ | Tuần 3 sửa kiểm phòng trước duyệt, thêm 7 unit test; transaction/ownership/ngày tiếp tục tuần 4 |

## Trình tự cập nhật bắt buộc khi làm tuần tiếp theo

1. Đọc H01, bàn giao hiện hành, phỏng vấn mô phỏng và bảng này.
2. Lấy các TD có tuần đến hạn, kiểm tra tài liệu và mã trước khi sửa.
3. Ghi một quyết định thống nhất, cập nhật nơi định nghĩa chuẩn rồi sửa các bản dẫn chiếu.
4. Chạy ca kiểm tra tương ứng khi có triển khai; lưu kết quả vào acceptance-report.md.
5. Đóng TD chỉ khi tiêu chí đã đủ. Nếu còn phụ thuộc, ghi rõ thiếu gì và mốc kiểm tra lại; cập nhật báo cáo tuần, Chương 2–4 và HANDOFF.

## Kết quả tuần 3 ngày 10/12/2026

Đã hoàn thành đầu ra đặc tả PI 1.3, chưa đóng toàn bộ TD-01 vì còn ca CHỜ. PI 3.1 đã kiểm schema hiện hành; 3.2 build và kiểm UI công khai; 3.3 sửa nhánh duyệt yêu cầu; 3.4 kiểm lại unit test quyền/AI. Chi tiết tại report/weekly/TUAN_3_DAC_TA_USE_CASE.md và tasks/acceptance-report.md. Tuần 4 ưu tiên TD-02/03/04/09/11. Có thể triển khai sớm sau khi đủ thiết kế, không phải chờ cứng tới tuần ghi trong lịch.
