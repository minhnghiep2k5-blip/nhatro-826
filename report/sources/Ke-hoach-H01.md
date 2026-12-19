# Kế hoạch thực hiện đồ án H01 · Nhà trọ 826
**Thời gian theo đề cương 12/11/2026–21/01/2027 · Tài liệu làm việc cho sinh viên**

Đề tài xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho nhà trọ 826, phường Phan Đình Phùng, thành phố Thái Nguyên. Phạm vi gồm website cho khách, khu quản trị cho chủ trọ, Web API, MySQL và thành phần AI. Lịch dưới đây chia tuần từ thứ Năm đến thứ Tư và giữ ngày 21/01 làm mốc kết thúc. Quy tắc giá, đặt phòng, thu tiền và các số liệu khảo sát phải xác minh tại cơ sở.

## 1. Từ yêu cầu đến minh chứng

| PI | Trọng số | Minh chứng cần chuẩn bị |
|---|---:|---|
| 1.1 | 5% | Biểu mẫu đã ẩn thông tin cá nhân, biên bản khảo sát, BPMN và mô tả quy trình |
| 1.2 | 5% | Bảng yêu cầu chức năng và phi chức năng, mỗi dòng có tiêu chí kiểm tra |
| 1.3 | 10% | Sơ đồ Use Case tổng quát và đặc tả đủ 5 nhóm nghiệp vụ |
| 2.1 | 15% | Sơ đồ lớp thực thể, ERD, từ điển dữ liệu, khóa và quan hệ |
| 2.2 | 10% | UML kiến trúc hướng dịch vụ và sơ đồ tuần tự cho các luồng quan trọng |
| 2.3 | 5% | Mockup sáu màn hình chính và luồng chuyển màn hình |
| 3.1 | 5% | MySQL, tập lệnh tạo/cập nhật cấu trúc, khóa và ràng buộc |
| 3.2 | 5% | Website và API kết nối MySQL, chạy được trên máy tính và điện thoại |
| 3.3 | 20% | Demo đủ năm Use Case, gồm cả điện nước và ghi nhận thanh toán |
| 3.4 | 10% | Kết quả đo hiệu năng, kiểm tra quyền và đánh giá chatbot theo dữ liệu thật của bản thử nghiệm |
| 4.1 | 5% | Địa chỉ website/API ngoài môi trường phát triển, hướng dẫn cài đặt và cấu hình |
| 4.2 | 5% | Dữ liệu thử và kết quả chạy thử. H01 dự kiến 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn và 10 câu hỏi AI |

## 2. Lộ trình thực hiện

### Tuần 1 · 12–18/11 · Khảo sát thực tế
1. Hẹn chủ trọ, xin xem mẫu thông tin phòng, hợp đồng, hóa đơn. Ẩn thông tin định danh trước khi đưa vào báo cáo.
2. Theo dõi một vòng thuê. Ghi rõ ai đăng phòng, ai xác nhận yêu cầu, thời điểm phòng đổi trạng thái, cách chốt điện nước và đối soát tiền.
3. Vẽ BPMN hiện trạng với làn khách và chủ trọ, chỉ ra bước thủ công và các ngoại lệ. Ghi riêng những câu hỏi còn chờ xác nhận.

**Hoàn thành khi** có biểu mẫu, biên bản và một quy trình mà chủ trọ có thể đọc và đối chiếu. Viết phần khảo sát của Chương 2.

### Tuần 2 · 19–25/11 · Phân tích yêu cầu
1. Liệt kê tác nhân, quyền và năm Use Case chính. Xác định khách có phải đăng nhập để đăng ký thuê hay không theo khảo sát.
2. Đặt mã cho từng yêu cầu. Ghi tác nhân, đầu vào, kết quả mong đợi và tiêu chí nghiệm thu.
3. Đặt tiêu chí phi chức năng có thể kiểm tra. Ví dụ, khách không xem được hợp đồng người khác, trang danh sách dùng được ở chiều rộng 360 px. Nếu đặt mục tiêu thời gian phản hồi, ghi rõ bộ dữ liệu, môi trường và cách đo.

**Hoàn thành khi** sơ đồ UC và hai bảng yêu cầu chức năng/phi chức năng khớp nhau. Cập nhật Chương 2.

### Tuần 3 · 26/11–02/12 · Đặc tả Use Case
1. Viết mỗi đặc tả theo cùng cấu trúc gồm mục đích, tác nhân, tiền điều kiện, kích hoạt, luồng chính, luồng thay thế, hậu điều kiện và quy tắc nghiệp vụ.
2. Viết đủ quản lý phòng, yêu cầu thuê, khách thuê và hợp đồng, hóa đơn và thanh toán, chatbot tư vấn. Diễn giải điện nước trong đặc tả lập hóa đơn.
3. Đi thử các nhánh phòng vừa hết, hai yêu cầu cùng một phòng, chỉ số cuối thấp hơn đầu, hóa đơn đã thu và chatbot không tìm thấy phòng phù hợp.

**Hoàn thành khi** mỗi UC có một ca thành công, ít nhất một ca ngoại lệ phù hợp và kết quả mong đợi. Chốt Chương 2.

### Tuần 4 · 03–09/12 · Kiến trúc, dữ liệu và AI
1. Vẽ UML thành phần thể hiện website, Web API, các dịch vụ nghiệp vụ, MySQL và bộ tích hợp mô hình AI. Với một sinh viên, có thể đóng gói các dịch vụ vào một ứng dụng API, mỗi dịch vụ có giao diện và trách nhiệm rõ ràng.
2. Vẽ sơ đồ lớp và ERD riêng. Chỉ ra phòng có nhiều hợp đồng theo thời gian, hợp đồng có nhiều hóa đơn theo kỳ. Chốt cách biểu diễn nhiều người ở cùng phòng nếu khảo sát có nghiệp vụ đó.
3. Vẽ sơ đồ tuần tự cho duyệt thuê và tư vấn. Chatbot nhận nhu cầu → API kiểm tra điều kiện → tra phòng còn trống → trả trường dữ liệu cho phép → AI diễn đạt kết quả. Chốt hợp đồng API giữa web và server.
4. Chốt công nghệ. Nếu quen JavaScript, có thể chọn React + TypeScript, NestJS và MySQL. H01 chỉ định MySQL, Web API và kiến trúc hướng dịch vụ. Framework là lựa chọn triển khai.

**Hoàn thành khi** giải thích được một lượt thuê đi qua thành phần nào, ghi vào bảng nào, và bot lấy giá phòng từ đâu. Viết bản đầu Chương 3.

### Tuần 5 · 10–16/12 · UI/UX và tích hợp giao diện
1. Dựng Figma cho danh sách phòng, chi tiết phòng, đăng ký thuê, quản lý hợp đồng, hóa đơn và chatbot. Bổ sung giao diện xử lý yêu cầu thuê để nối hai phía của quy trình.
2. Nối prototype từ tìm phòng đến gửi yêu cầu. Thiết kế riêng trạng thái đang tải, không có kết quả, lỗi nhập và gửi thành công.
3. Chuyển thiết kế thành giao diện web dùng dữ liệu mẫu theo đúng cấu trúc phản hồi API đã thống nhất. Thử trên điện thoại và máy tính.

**Hoàn thành khi** người thử tự tìm phòng và gửi yêu cầu qua prototype hoặc web, chủ trọ tìm được yêu cầu đó trong kịch bản mẫu. Lưu ảnh và lý do cho các quyết định UI vào Chương 3.

### Tuần 6 · 17–23/12 · MySQL, tài khoản, phòng và khách thuê
1. Tạo migration, khóa ngoại, dữ liệu khởi tạo và tài khoản demo theo vai trò. Chạy lại từ một cơ sở dữ liệu rỗng.
2. Làm đăng nhập quản trị, kiểm tra quyền ở API, quản lý phòng, khách thuê và danh sách phòng công khai. Quy định trường nào được phép trả về cho khách.
3. Thay dữ liệu mẫu của các màn hình đã có API. Kiểm tra việc thêm/sửa phòng phản ánh lên danh sách công khai và lưu lại sau khi tải trang.

**Hoàn thành khi** chủ trọ quản lý được tài khoản, phòng và khách thuê trên web kết nối MySQL. Khách không gọi được chức năng quản trị. Bắt đầu phần cài đặt của Chương 4.

### Tuần 7 · 24–30/12 · Hoàn thiện chuỗi nghiệp vụ và AI cơ bản
1. Nối đăng ký → tiếp nhận → duyệt/từ chối → lập hợp đồng → cập nhật trạng thái phòng tại bước đã xác minh. Dùng giao dịch khi một thao tác thay đổi đồng thời nhiều bảng.
2. Nhập chỉ số điện nước và đơn giá theo kỳ, lập hóa đơn, ghi nhận thanh toán và đối chiếu số còn phải thu. Dùng cách làm tròn và tính phí đã khảo sát.
3. Làm phiên bản chatbot cơ bản từ hợp đồng API tuần 4. Dùng lại dịch vụ tìm phòng của website để kết quả tư vấn và danh sách trên web thống nhất.

**Hoàn thành khi** demo liên tục từ đăng ký đến thu tiền trên cùng một phòng, rồi hỏi chatbot về tình trạng mới. Lưu ca thử số tiền có thể tính tay để đối chiếu.

### Tuần 8 · 31/12–06/01 · Hoàn thành AI, kiểm thử và sửa lỗi
1. Chuẩn bị 10 câu hỏi AI có đáp án đối chiếu với một bộ dữ liệu cố định. Bao phủ giá, tiện ích, trạng thái, tổ hợp điều kiện, yêu cầu mơ hồ, không tìm được phòng và hỏi dữ liệu riêng tư.
2. Chạy kiểm thử tích hợp cho năm UC, kiểm tra quyền, hiển thị di động, truy vấn danh sách phòng và lỗi khi dịch vụ AI gián đoạn. Ghi môi trường, kết quả thực tế và bằng chứng.
3. Sửa lỗi theo mức ảnh hưởng, chạy lại ca lỗi và các bước liên quan. Đổi trạng thái một phòng rồi chạy lại câu hỏi “phòng nào còn trống?” để phát hiện câu trả lời cũ.

**Hoàn thành khi** mọi yêu cầu chính có kết quả đạt/chưa đạt, lỗi còn lại có mô tả và ảnh hưởng rõ ràng. Viết phần thử nghiệm Chương 4 bằng số liệu đã đo.

### Tuần 9 · 07–13/01 · Triển khai thực tế
1. Triển khai web và API lên hosting/server, cấu hình HTTPS, kết nối MySQL và biến môi trường phía server cho khóa AI.
2. Nạp 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn theo bộ số liệu dự kiến. Phân bổ hợp đồng lịch sử và hiện tại hợp lý, giữ phòng trống để demo tư vấn.
3. Từ điện thoại dùng mạng khác, kiểm tra web, API, đăng nhập, hóa đơn và chatbot. Lưu địa chỉ truy cập, tài khoản demo phù hợp, ảnh và hướng dẫn dựng lại.

**Hoàn thành khi** người khác dùng được website ngoài máy lập trình và tái hiện được một vòng nghiệp vụ trên bộ dữ liệu thử.

### Tuần 10 · 14–20/01 · Nghiệm thu và báo cáo
1. Đối chiếu từng PI với sơ đồ, chức năng, ca thử và vị trí trong báo cáo. Sửa phần mô tả đã lệch so với bản chạy thật.
2. Hoàn thiện bốn chương đúng H01. Chương 1 trình bày công nghệ thực sự dùng. Chương 2 ghi khảo sát và phân tích. Chương 3 giải thích thiết kế. Chương 4 gồm cài đặt, bảo vệ hệ thống, thử nghiệm và hướng dẫn sử dụng.
3. Chuẩn bị slide, bản mã nguồn được đánh dấu phiên bản, dữ liệu demo và bản sao lưu. Diễn tập từ đầu với dữ liệu có thể khôi phục. Soát mẫu trường, chính tả, trích dẫn và bản quyền. Sinh viên tự viết và giải thích kết quả.

**Hoàn thành khi** demo lặp lại được, số liệu báo cáo khớp hệ thống và mỗi PI có minh chứng. Ngày 21/01 là mốc kết thúc đề cương, đối chiếu thông báo của khoa về thủ tục và giờ nộp.

## 3. Ba ca nghiệm thu có thể dùng khi bảo vệ

| Tình huống | Cách thực hiện | Dấu hiệu đạt |
|---|---|---|
| Hai khách chọn cùng phòng | Tạo hai yêu cầu, thử kích hoạt hai hợp đồng có kỳ thuê trùng nhau cho phòng cho thuê nguyên căn | Chỉ một hợp đồng có hiệu lực cho kỳ đó, yêu cầu còn lại có kết quả xử lý rõ ràng |
| Đối soát hóa đơn | Ví dụ minh họa: tiền phòng 2.000.000 đ, điện 30 × 3.500 đ, nước 15.000 đ/phòng/tháng, không phụ phí | Tổng 2.120.000 đ, ghi nhận thu đủ thì còn 0 đ. Mức giá trong ví dụ là giả lập |
| AI bám dữ liệu | Hỏi phòng trống theo ngân sách, lập hợp đồng cho phòng vừa được gợi ý rồi hỏi lại | Danh sách mới loại phòng đã thuê, mỗi phòng còn lại đúng giá và điều kiện. Khi không có kết quả, bot báo rõ và có thể hỏi khách muốn nới tiêu chí nào |

Mỗi tuần nên lưu một phiên bản mã nguồn hoặc tài liệu, một minh chứng kiểm tra và các quyết định đã xác nhận với giảng viên. Có thể dùng một bảng theo dõi với các cột PI, mã yêu cầu, Use Case, minh chứng thiết kế, ca thử, kết quả và mục báo cáo.
