# Phỏng vấn mô phỏng chủ trọ và chốt giả định nghiệp vụ

Mã PV-MP-01 · phiên bản 1 · ngày lập 10/12/2026. Người hỏi là sinh viên xây dựng đồ án; vai chủ trọ do trợ lý AI mô phỏng theo yêu cầu người dùng. Không có cuộc phỏng vấn thực địa, chữ ký hay xác nhận của chủ trọ thật. Những câu trả lời bên dưới chốt phạm vi mô phỏng để làm đặc tả và kiểm thử; không thay thế dữ liệu gốc.

## Căn cứ

H01 mục 7 quy định PI 1.1–1.3 và 5 UC; mục 9 quy định tuần 2 lập bảng FR/NFR và sơ đồ UC, tuần 3 đặc tả UC. Hồ sơ tuần 1 cung cấp AS01–AS08, biểu mẫu và ngoại lệ. Excel có 15 dòng giả lập và 3 dòng chưa xác minh. Nước 15.000 đồng/phòng/tháng là xác nhận trực tiếp của người dùng, giữ ưu tiên khi nguồn khác mâu thuẫn.

## Nội dung phỏng vấn nhập vai

| Mã | Sinh viên hỏi | Chủ trọ mô phỏng trả lời | Quyết định dùng trong đồ án |
|---|---|---|---|
| GT-01 | Ai dùng hệ thống, quản lý mấy nhà trọ? | Tôi quản lý một Nhà trọ 826. Khách xem thông tin tự do, việc sửa giá, duyệt thuê và thu tiền thuộc quản trị. | Một cơ sở, hai role DB admin/customer; tenant là quyền theo hồ sơ/hợp đồng, không tạo role DB thứ ba. |
| GT-02 | Khách phải đăng nhập khi nào? | Xem phòng và hỏi AI không cần tài khoản. Muốn gửi và theo dõi yêu cầu thì đăng nhập bằng email. Số điện thoại dùng liên hệ. | Email là định danh đăng nhập. Không yêu cầu OTP hay đăng nhập số điện thoại ở bản này. |
| GT-03 | Khi nào phòng được coi đã giữ chỗ? | Tôi chủ động đánh dấu giữ chỗ sau khi trao đổi. Giữ chỗ chưa chứng minh đã nhận tiền cọc. | reserved hiển thị Đã giữ chỗ; chỉ active contract chuyển occupied. Chưa tự hủy giữ chỗ theo thời gian. |
| GT-04 | Một khách gửi nhiều yêu cầu được không? | Có thể quan tâm nhiều phòng, nhưng không gửi trùng yêu cầu đang mở cho cùng phòng. Khi chưa duyệt, khách được hủy. | Một yêu cầu mở/khách/phòng; khách chỉ đọc/hủy của mình, chủ trọ xử lý. |
| GT-05 | Duyệt yêu cầu có lập hợp đồng ngay không? | Không. Tôi kiểm tra hồ sơ, giá, ngày vào ở và cọc rồi mới lập; cũng có thể lập trực tiếp cho khách đến tận nơi. | UC2 chuẩn bị dữ liệu sang UC3; không coi UC3 luôn là extend/include của UC2. |
| GT-06 | Thời hạn thuê và cọc có bắt buộc cố định? | Tôi thỏa thuận từng hợp đồng. Trong ví dụ dùng sáu tháng và cọc một tháng, nhưng đó không phải giới hạn bắt buộc. | Ngày kết thúc sau ngày bắt đầu, cọc không âm, người ở không vượt sức chứa. Ví dụ không trở thành validation 6 tháng. |
| GT-07 | Chốt điện và tiền nước thế nào? | Ví dụ dùng điện 3.500 đồng/kWh; nước cả phòng 15.000 đồng mỗi tháng, không phụ thuộc số người hoặc công tơ nước. | Điện dùng hiệu số công tơ; nước lượng 1 cho kỳ tháng. Điện là giá demo có hiệu lực, nước theo xác nhận người dùng. |
| GT-08 | Dịch vụ và hạn trả tính thế nào? | Chỉ thu dịch vụ đã đăng ký. Wifi theo phòng, rác theo người, gửi xe theo xe. Ví dụ chốt ngày 05 và trả trong 5 ngày. | Đơn vị và lượng dịch vụ lưu theo hợp đồng. Ngày chốt/hạn trả là cấu hình, không ghi thành quy định thực địa. |
| GT-09 | Tháng đầu/cuối không đủ tháng xử lý ra sao? | Tôi chọn tiền phòng theo số ngày thực ở trong mô hình. Nước vẫn theo phòng/tháng; nếu đổi khách giữa kỳ cần đối chiếu để không thu trùng một phòng. | BR-09 là giả định mô phỏng đã chốt. Thiết kế phân bổ nước khi hai hợp đồng nối tiếp và quyết toán được theo dõi TD-03, không tuyên bố mã hiện tại đã xử lý. |
| GT-10 | Thanh toán và cọc có gộp không? | Cọc ghi riêng. Khách trả nhiều lần được; tôi chỉ ghi tiền đã kiểm tra nhận được. Quét QR không phải xác nhận thu tiền. | Tổng thu không vượt nợ; lưu lần thu. Chưa tích hợp tự động ngân hàng/webhook. |
| GT-11 | Gia hạn hoặc trả phòng cần gì? | Tôi muốn giữ lịch sử hợp đồng cũ, đối chiếu nợ và hoàn cọc trước khi trả phòng. | Có liên kết hợp đồng gia hạn; cần kiểm thử ngày chuyển tiếp, điện và công nợ. Quyết toán cuối kỳ phải được thiết kế/kiểm thử ở tuần 7–8. |
| GT-12 | Chatbot được hứa giữ phòng hoặc tiết lộ thông tin khách không? | Không. AI tra phòng, giá và nội quy đã nhập; chưa rõ thì hỏi thêm hoặc hướng dẫn liên hệ. Không đọc hợp đồng người khác. | BR-11..13; giá theo dữ liệu hiện hành; hỏi đủ điện/dịch vụ trước tổng chi phí; dữ liệu cá nhân theo JWT. |
| GT-13 | Có khẳng định khóa vân tay, cấm thú cưng hay khoảng cách ICTU không? | Tôi chưa cung cấp thông tin đó trong tình huống này. Đừng tự suy ra. | Để chưa xác minh. Không chèn vào kho kiến thức như thông tin cơ sở đã xác nhận. |
| GT-14 | Chức năng nào chưa cần? | Chưa cần quản lý nhiều chủ trọ, app điện thoại riêng, IoT, chữ ký điện tử hay tự động đối soát ngân hàng. | Ngoài phạm vi đợt này; giữ website responsive, API, MySQL và AI theo H01. |

## Trạng thái chốt

Các GT-01..14 là đường cơ sở nghiệp vụ phiên bản 1 cho mô phỏng, được lập theo yêu cầu người dùng. Không có xác nhận ngoài đời. Thay đổi giả định phải sửa đồng thời FR/NFR, UC, thiết kế, mã nguồn và ca kiểm thử liên quan. Danh sách công việc nối tiếp tại [Theo dõi cập nhật](../../tasks/theo-doi-cap-nhat-theo-tuan.md).

Ví dụ chuẩn P101: 1.500.000 + (160 − 120) × 3.500 + 15.000 + 100.000 + 2 × 20.000 = 1.795.000 đồng. Thu 1.500.000, còn 295.000. Cọc 1.500.000 được ghi riêng.

## Bổ sung GT-11 ngày 15/12/2026 — mô phỏng

Khi khách gia hạn liên tục cùng phòng/người đại diện, quản trị được chủ động chuyển cọc còn dư sang hợp đồng kế tiếp đã kích hoạt sau khi đối chiếu đầy đủ công nợ hợp đồng cũ. Ghi giảm/tăng sổ cọc, không giả lập hoàn tiền rồi nhận tiền mới. Chỉ chuyển số được xác nhận; không chuyển tự động, không bỏ qua kỳ điện/nước chưa chốt. Đây là giả định nghiệp vụ phục vụ đồ án, không phải xác nhận thực địa.

## Bổ sung GT 11 ngày 18/12/2026 về sửa sai bàn giao mô phỏng

Quản trị được điều chỉnh phân bổ điện bàn giao nội kỳ khi đã đối chiếu hai bên, hủy hết hóa đơn chưa thu liên quan và chưa quyết toán. Giữ tổng điện, ngày ở, nước, snapshot cũ; ghi nhật ký và lập hóa đơn thay thế. Không cho phép sửa khoản đã thu/đã quyết toán qua luồng này. Đây là giả định mô phỏng phục vụ đồ án.
