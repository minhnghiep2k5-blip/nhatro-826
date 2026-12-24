# Câu hỏi ôn bảo vệ Nhà trọ 826

Chuẩn bị ngày 24/12/2026. Đây là gợi ý dựa trên bản triển khai, không phải lời xác nhận của hội đồng. Sinh viên nên trả lời bằng lời của mình và mở mã nguồn/minh chứng khi cần.

| Câu hỏi | Ý trả lời và điểm cần chứng minh |
|---|---|
| Em đã khảo sát thật chưa? | Tách khảo sát chưa xác minh và phỏng vấn chủ trọ mô phỏng. Không nhận mô phỏng là thực địa. Nêu các giả định trong PHONG_VAN_MO_PHONG_VA_GIA_DINH.md. |
| Vì sao chọn kiến trúc này? | React cho giao diện, NestJS chia module nghiệp vụ, MySQL lưu quan hệ và transaction, AI qua adapter phía server. Quy mô một đồ án dùng một ứng dụng API; không cần gọi là microservices. |
| Có bao nhiêu vai trò? | Hai role DB admin/customer. Quyền khách thuê dựa vào hồ sơ và quan hệ hợp đồng, kiểm ở server; ẩn nút không thay thế phân quyền. |
| Vì sao ERD có 24 bảng nhưng backup có 30? | 24 là thiết kế ban đầu. Các migration bổ sung nghiệp vụ làm schema tăng. Trình bày đúng phiên bản, không dùng sơ đồ cũ để khẳng định schema hiện hành. |
| Khi hai người cùng thuê một phòng thì sao? | Kiểm điều kiện hợp đồng trong transaction và khóa phòng. Yêu cầu thuê không tự động đồng nghĩa phòng đã giao; chỉ chuyển trạng thái ở bước nghiệp vụ quy định. |
| Công thức tính hóa đơn? | Demo hóa đơn 22: phòng 1.500.000 + điện 40 × 3.500 + nước 15.000 = 1.655.000. Không đăng ký wifi/rác trong hồ sơ này. Ví dụ slide có dịch vụ khác phải giải thích riêng. |
| Nước có tính theo người không? | Không. Quy ước người dùng xác nhận là 15.000 đồng/phòng/tháng. Kỳ đổi khách có phân bổ theo mô hình bàn giao để tránh thu trùng. |
| Giá thay đổi có sửa hóa đơn cũ không? | Giá và lượng được chụp lại trong dòng hóa đơn. Thay bảng giá không cập nhật hồi tố chứng từ đã lập. |
| Quét VietQR là đã trả tiền chưa? | Chưa. QR hỗ trợ thông tin chuyển khoản; chủ trọ kiểm nhận tiền rồi ghi thu. Chưa tích hợp webhook ngân hàng tự đối soát. |
| Mất mạng sau bấm thu tiền có bị thu hai lần? | Web lưu UUID trước POST, giữ qua reload trong cùng tab. Cùng hóa đơn/mã/nội dung trả phiếu cũ; khác nội dung trả 409. Transaction khóa hóa đơn và unique index. Hai mã khác nhau vẫn là hai lần thu; client cũ không gửi mã chưa có bảo đảm này. |
| Vì sao không xóa phiếu thu nhầm? | Hoàn tác giữ lịch sử, lý do và người thực hiện; số tiền hợp lệ loại khoản đã đảo. Đây là sửa sổ ứng dụng, không tự hoàn tiền ngân hàng. |
| AI lấy giá từ đâu, có tự bịa không? | Dịch vụ tra phòng và đơn giá đọc MySQL, kho tri thức SQL/FULLTEXT; thiếu dữ liệu thì hỏi lại, provider lỗi có dự phòng. Guardrail giảm sai lệch nhưng không bảo đảm mọi câu hỏi đều đúng. |
| 10/10 câu hỏi có nghĩa AI chính xác 100%? | Không. Chỉ là đạt đáp án trong bộ cố định: 7 lượt Gemini, 2 lượt làm rõ, 1 lượt chặn dữ liệu riêng. Cần đánh giá rộng hơn mới kết luận tổng quát. |
| Ảnh CCCD được bảo vệ thế nào? | Bucket riêng và API kiểm quyền trước khi trả nội dung. Secret chỉ ở backend. Kiểm anonymous 401/customer 403; không đưa giấy tờ thật lên màn chiếu. |
| Backup thành công thì hệ thống khôi phục hoàn toàn chưa? | Đã phục hồi schema/dữ liệu và đối chiếu số dòng trong phạm vi kiểm. Cần kiểm cả tệp lưu trữ và luồng nghiệp vụ sau phục hồi; 20 hóa đơn lịch sử thiếu chi tiết vẫn thiếu. |
| Hạn chế quan trọng nhất là gì? | Hồ sơ khảo sát mô phỏng, dữ liệu lịch sử chưa đủ, tải/AI mới kiểm theo phạm vi giới hạn, chưa có ngân hàng tự động. Đưa bằng chứng đã đạt và kế hoạch kiểm tiếp, không nói hoàn thành 100%. |

## Cách tự luyện

Chọn ngẫu nhiên năm câu, trả lời mỗi câu 45–60 giây, sau đó mở đúng tệp hoặc màn hình chứng minh. Chỗ chưa giải thích được phải đọc lại mã nguồn, không học thuộc câu trả lời mà không hiểu. Không điền thời gian diễn tập nếu chưa thực hiện.
