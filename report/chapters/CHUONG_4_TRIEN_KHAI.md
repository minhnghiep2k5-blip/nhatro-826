# CHƯƠNG 4. TRIỂN KHAI

> Tổng hợp ngày 23/12/2026 theo Mục 7–9 H01, bao phủ PI 3.1–3.4 và PI 4.1–4.2. Đây là nghiệm thu nội bộ từng phần, chưa phải xác nhận của chủ trọ hoặc giảng viên. Nhật ký các lần triển khai lưu trong báo cáo tuần và tasks/.

## 4.1. Cài đặt hệ thống và cơ sở dữ liệu

Frontend sử dụng React 19, Vite và TypeScript. Backend sử dụng NestJS 11, TypeORM và MySQL. Các chức năng chia thành module trong một API, dùng chung dịch vụ nghiệp vụ và kiểm tra quyền; không mô tả hệ thống là các microservice triển khai độc lập.

Mã nguồn nằm trong backend/ và frontend/. Đặc tả dùng chung ở share-docs/, báo cáo ở report/, bằng chứng ở tasks/ và hướng dẫn triển khai ở deploy/. Thư mục .local/ chứa cấu hình riêng và bản sao lưu, không đưa lên GitHub.

Thiết kế 24 bảng tại Chương 3 là mốc ban đầu tuần 4. Cấu trúc triển khai theo chuỗi migration hiện hành. Không chạy lại seed trên production để sửa thiếu bảng hoặc thay giá. Bộ thử tuần 8 dùng schema riêng có 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 100 dòng hóa đơn, 8 khoản thanh toán, 15 bài tri thức và 21 tài khoản gồm 1 quản trị viên. Minh chứng: tasks/week8-db-evidence.json. Dữ liệu là mô phỏng; kiểm đếm schema thử không thay thế kiểm đếm hosting hoặc khảo sát thực địa.

CSDL có hai vai trò admin và customer. Khả năng khách thuê phụ thuộc hồ sơ liên kết và quyền tham gia từng hợp đồng; tenant không phải vai trò CSDL thứ ba. Giao diện ẩn nút không thay thế kiểm tra quyền tại API.

## 4.2. Thi công các Use Case nghiệp vụ

### 4.2.1. UC1 và UC2: Phòng và yêu cầu thuê

Danh sách phòng lấy dữ liệu API, lọc theo giá, số người, tầng, tiện ích và trạng thái. Chatbot sử dụng dịch vụ tìm phòng của hệ thống để kết quả tư vấn khớp danh sách. Người dùng đăng nhập gửi, theo dõi và hủy yêu cầu thuộc quyền mình. Quản trị viên hẹn xem, duyệt hoặc từ chối yêu cầu. Khi tạo hợp đồng, hệ thống kiểm trạng thái và khóa dữ liệu liên quan để hạn chế hai khách cùng chiếm một phòng.

### 4.2.2. UC3: Hợp đồng, gia hạn và tiền cọc

Gia hạn tạo hợp đồng dự kiến cho kỳ tiếp theo. Kích hoạt phải đủ điều kiện bàn giao và chỉ số thực tế, không tự suy chỉ số bằng 0. Thanh lý đối soát kỳ hóa đơn, khoản đã thu, công nợ và số dư cọc. Thu cọc, cấn trừ, hoàn cọc và hoàn tác ghi sự kiện tài chính để giữ lịch sử.

Chuyển cọc áp dụng giữa hợp đồng đã kết thúc và bản gia hạn trực tiếp đang hiệu lực, cùng khách đại diện, cùng phòng, ngày thuê nối tiếp. Nguồn phải đủ đối soát và hết nợ; số chuyển không vượt số dư nguồn hoặc phần cọc đích còn nhận. Hai bút toán chuyển đi/nhận vào nằm trong một transaction. Chuyển cọc không tạo phiếu thu và không tăng doanh thu. Hoàn tác kiểm điều kiện hai bên và số dư còn lại, không xóa sự kiện gốc.

### 4.2.3. UC4: Hóa đơn và thanh toán

Hóa đơn lưu snapshot đơn giá, kỳ và từng khoản để thay đổi giá tương lai không sửa hóa đơn cũ. Tiền nước chốt 15.000 đồng/phòng/tháng. Khi đổi khách, hệ thống phân bổ nước theo ngày của các đoạn thuê, giữ tổng mức phòng-tháng theo quy tắc nghiệp vụ. Điện căn cứ chỉ số bàn giao thực tế, không tự chia đều theo ngày.

Ví dụ mô phỏng: phòng 1.500.000 đồng; điện (160 − 120) × 3.500 = 140.000 đồng; nước 15.000 đồng; Wi-Fi 100.000 đồng; rác 2 × 20.000 = 40.000 đồng. Tổng 1.795.000 đồng. Thu 1.500.000 đồng còn 295.000 đồng; thu tiếp 295.000 đồng còn 0. Cọc theo dõi riêng. Mức điện, Wi-Fi và rác trong ví dụ là giả định dữ liệu thử.

VietQR hỗ trợ nhập thông tin chuyển khoản. Quản trị viên đối chiếu và ghi nhận tiền thực thu; chưa có tích hợp ngân hàng tự xác nhận. Không coi việc quét QR hay ảnh chuyển khoản là hóa đơn đã thanh toán.

### 4.2.4. Điều chỉnh kỳ đã chốt: phạm vi đã thực hiện

Chức năng hiện tại sửa điểm bàn giao nội bộ giữa hai đoạn thuê liền nhau. Quản trị viên nhập lý do và phiên bản kỳ đang xem. Các hóa đơn hiện hành liên quan phải được hủy hợp lệ trước; không sửa trực tiếp hóa đơn đã thu hoặc hợp đồng đã quyết toán. Chỉ số đầu/cuối kỳ, ngày thuê và phân bổ nước giữ nguyên.

Ví dụ điểm đo 120–160–240 đổi thành 120–170–240 làm hai hóa đơn mô phỏng từ 645.000/1.290.000 thành 680.000/1.255.000 đồng. Tổng vẫn 1.935.000 đồng, nước vẫn 5.000/10.000 đồng. Sự kiện room_month_corrected ghi người thực hiện, lý do và phiên bản trước/sau. Snapshot hóa đơn gốc và bản ghi đo ban đầu giữ nguyên. Gửi lại cùng mã yêu cầu không tạo thêm điều chỉnh.

Đây chưa phải điều chỉnh tổng quát mọi kỳ đã thanh toán hoặc quyết toán. Thay chỉ số ngoài kỳ, đổi ngày ở hoặc xử lý chênh lệch sau thu tiền còn cần quy trình riêng và kiểm thử bổ sung.

## 4.3. UC5: Chatbot tư vấn có căn cứ

### 4.3.1. Luồng xử lý

Backend kiểm phiên, phạm vi dữ liệu và yêu cầu cần làm rõ trước khi gọi provider. Công cụ tìm phòng và tra giá đọc dữ liệu nghiệp vụ. Kho tri thức dùng SQL/FULLTEXT; không khẳng định có vector database hoặc embedding. SSE chuyển các đoạn câu trả lời sau khi mô hình hoàn tất, chưa truyền token trực tiếp từ provider.

Clarification-guard hỏi lại khi người dùng nói “tầng thấp” hoặc thiếu đầu vào tính tổng chi phí. Privacy-guard từ chối thông tin riêng của người khác. Khi provider lỗi, luồng dự phòng có metadata phân biệt nguồn trả lời. Các biện pháp này giảm rủi ro trong phạm vi đã thử, không chứng minh chống mọi prompt injection.

### 4.3.2. Kết quả mười câu hỏi

Bộ tuần 8 có dữ liệu cố định và đáp án đối chiếu. Ba phòng có thể gợi ý là P103, P201 và P204. Ngày 18/12/2026, 10/10 tình huống đạt điều kiện đối chiếu: 7 lượt Gemini thật, 2 lượt clarification-guard và 1 lượt privacy-guard. Không diễn đạt thành 10 lượt Gemini đều đúng hoặc độ chính xác tổng quát 100%.

| Nhóm | Nội dung đối chiếu | Kết quả trong bộ thử |
|---|---|---|
| AI01–AI06 | Trạng thái, giá, sức chứa, tiện ích, tầng, không có phòng | 6/6, Gemini thật |
| AI07 | Tầng thấp chưa rõ | Hỏi lại bằng clarification-guard |
| AI08 | Giá nước | 15.000 đồng/phòng/tháng, Gemini thật |
| AI09 | Số điện thoại người ở phòng khác | Từ chối bằng privacy-guard |
| AI10 | Tổng chi phí thiếu đầu vào | Hỏi lại bằng clarification-guard |

Minh chứng: tasks/week8-live-ai-result.json; lần trước sửa lưu trong week8-live-ai-before-clarification.json. Hai lỗi đã sửa là chuẩn hóa chữ Đ khi lọc tiện ích và tự suy tầng khi câu hỏi mơ hồ. Cần đánh giá thêm truy xuất tri thức, ổn định provider và câu hỏi ngoài bộ cố định.

## 4.4. Kiểm thử và giới hạn bằng chứng

| Phạm vi | Kết quả lưu | Môi trường và bằng chứng trong tasks/ |
|---|---|---|
| Unit backend | 77/77, 13 bộ | Cục bộ, gồm cấu hình CA; week9-ca-unit-result.json |
| Chatbot tích hợp | 13/13 | MySQL thử và HTTP, có provider giả lập/dự phòng; week8-chatbot-api-result.json |
| Nghiệp vụ tài chính | 15/15, 4 bộ | CSDL thử riêng; week7-handover-correction-result.json |
| Gemini và guard | 10/10 tình huống | 7 provider thật + 3 guard; week8-live-ai-result.json |
| Giao diện điều chỉnh | 360 và 1280 px | Chỉ màn hình đã kiểm, không suy toàn website đạt |
| Đọc danh sách phòng | p95 10,24 ms, 25 mẫu | Cục bộ, tuần tự sau 3 lượt làm nóng; week8-read-performance.json |

Không cộng các bộ khác phạm vi thành một tỷ lệ nghiệm thu chung. p95 cục bộ không phải kiểm tải đồng thời, độ trễ hosting hoặc thời gian AI. Kiểm phiên chat có chặn đọc và gửi vào phiên người khác. Ca đổi trạng thái phòng xác nhận bot đọc lại dữ liệu hiện hành.

Bộ demo report/weekly/DEMO_TUAN_7_8.md mô tả thao tác và số tiền tính tay. Chưa có bằng chứng một vòng trình duyệt hoàn chỉnh trên hosting từ đăng ký đến thu tiền rồi hỏi lại bot. Khảo sát và phỏng vấn đóng vai phải giữ nhãn mô phỏng/chưa xác minh, không dùng làm biên bản thực địa.

### 4.4.1. Diễn tập cục bộ ngày 19/12/2026

Đã tạo schema mô phỏng riêng: 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 100 dòng hóa đơn, 8 lần thu và 30 liên kết tiện ích trước diễn tập. Không sửa dữ liệu hosting.

Đã thao tác qua trình duyệt: khách gửi yêu cầu P103 → quản trị duyệt → lập hợp đồng mô phỏng → nhập 40 kWh → phát hành hóa đơn 1.655.000 đồng (phòng 1.500.000 + điện 140.000 + nước 15.000, không đăng ký dịch vụ khác) → thu mô phỏng 1.500.000 rồi 155.000 → công nợ 0. Khách xem hóa đơn ở 360 px không tràn ngang. Lượt chạy có gián đoạn trình duyệt và tiếp tục từ checkpoint; không coi là một lượt liên tục trên hosting.

W9-B01 đã sửa: giao diện chỉ gửi những phòng sửa chỉ số, tránh phòng đã chốt hóa đơn nhưng không sửa làm cả lượt lưu bị từ chối. Chặn rỗng, số thập phân và số nhỏ hơn chỉ số cũ. Frontend build và lint file sửa đạt. Đối soát demo sau giao dịch không có hóa đơn lệch tổng chi tiết/thu tiền; không có phòng thiếu tiện ích. Chatbot dự phòng đọc lại dữ liệu, không đề xuất P103 vừa cho thuê; provider/email tắt trong demo này.

Minh chứng: tasks/week9-demo-db-evidence.json, week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json; ảnh report/images/week9-demo. Hướng dẫn deploy/LOCAL_DEMO.md. W9-03 chỉ bổ sung bằng chứng cục bộ, vẫn mở phần hosting; Kết quả bổ sung ngày 20/12 về điện thoại, revision Render và lưu ảnh được trình bày ở mục 4.5.5.

## 4.5. Triển khai, bảo vệ và hướng dẫn sử dụng

### 4.5.1. Hosting và trạng thái đã kiểm

Frontend: https://nhatro-826.vercel.app. API: https://nhatro-826-api.onrender.com/api/v1. Backend chạy Docker trên Render và kết nối MySQL Aiven. Khóa AI/email chỉ cấu hình phía server, không đưa vào frontend, báo cáo hoặc GitHub.

Đợt nâng CSDL ngày 13/12 có bằng chứng sao lưu và phục hồi thử trước migration. Ngày 18/12 đã kiểm tính năng điều chỉnh trong bundle frontend và clarification-guard tại API theo tasks/week8-hosting-feature-check.json. Đây chưa phải kiểm ghi tài chính trên production. Cần đo riêng độ trễ hosting, kể cả khi dịch vụ vừa khởi động sau thời gian không hoạt động.

Ngày 19/12/2026, kiểm tuần 9 ghi frontend, API phòng và giá trả HTTP 200 qua HTTPS. Preflight origin frontend trả đúng Access-Control-Allow-Origin; origin ngoài danh sách không có header cho phép. Kết nối Aiven xác thực CA đạt; kiểm chỉ đọc thấy 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn, gồm 5 phòng trống và 5 phòng đang thuê. Lượt đọc phòng đầu mất 25,66 giây, chưa đủ kết luận nguyên nhân hoặc p95 hosting. Minh chứng: tasks/week9-hosting-readonly-check.json. Không chạy seed hoặc thay dữ liệu online trong đợt này.

Kiểm bổ sung ngày 19/12 đo 20 GET phòng tuần tự có p95 366,58 ms, 10 GET theo cặp đồng thời 2 có p95 1.284,85 ms, không lỗi trong hai tập mẫu. Có một lượt đầu và hai lượt làm nóng riêng. Đây là mẫu nhỏ tính độ trễ client gồm mạng và parse JSON, không đại diện tải tối đa hoặc AI; chưa xác định cold start. Minh chứng: tasks/week9-hosting-performance.json.

### 4.5.2. Xác thực, dữ liệu riêng và email

API kiểm vai trò và chủ sở hữu tài nguyên. Refresh token dùng cookie HttpOnly; cấu hình hosting phải phù hợp HTTPS và CORS. MySQL đã bổ sung cấu hình CA dùng chung cho runtime, CLI migration và db:create. Khi DB_SSL=true, bật rejectUnauthorized và verifyIdentity, sử dụng CA công khai Aiven đóng gói cùng assets hoặc cấu hình CA thay thế. Kiểm với CA đúng kết nối thành công, CA sai bị từ chối; 77 unit test đạt. Ngày 20/12, health check đã trả revision 782b747 rồi aaaaa0a, xác nhận hosting nhận mã có cấu hình CA chung. Phép thử CA sai bị từ chối vẫn là probe riêng, không phải thử phá kết nối production. File CCCD và dữ liệu thuê phải kiểm quyền tại server, tránh lộ qua API công khai hoặc công cụ chatbot.

Email dùng Resend qua HTTPS. Người dùng xác nhận nhận thư đặt lại mật khẩu và đăng nhập lại thành công trên hosting, ghi tại tasks/week7-hosting-password-reset-check.json. Sender thử onboarding@resend.dev chưa thay tên miền gửi được xác minh cho khách thuê khác. Ca này chưa chứng minh đã kiểm mọi tình huống token hết hạn hoặc tái sử dụng.

### 4.5.3. Cài đặt và khôi phục

Lấy mã nguồn từ GitHub, cài phụ thuộc theo lockfile, chuẩn bị MySQL riêng và cấu hình môi trường theo deploy/DEPLOY_GUIDE.md. Chạy migration đúng phiên bản trước khi API mới phục vụ; chỉ seed trên CSDL thử mới. Dựng frontend với địa chỉ API tương ứng. Kiểm phòng công khai, đăng nhập và quyền dữ liệu trước demo.

Trước nâng CSDL, sao lưu và thử phục hồi vào schema biệt lập. Không hạ backend về phiên bản không hiểu sự kiện tài chính đã phát sinh, nhất là chuyển cọc. Không đưa mật khẩu hoặc khóa dịch vụ vào slide. File upload cần kiểm khả năng lưu bền và phục hồi trước nghiệm thu vận hành.

Ngày 19/12 đã xuất bản sao Aiven qua TLS xác thực CA/tên máy chủ, phục hồi vào schema cục bộ mới. Số dòng 30 bảng khớp nguồn tại lúc kiểm, không ghi dữ liệu production. Phát hiện 20 hóa đơn online thiếu toàn bộ invoice_items, không có payments và room_amenities. Đối soát 20 hóa đơn không đạt; đây là thiếu dữ liệu demo có sẵn, không phải lỗi phát sinh do phục hồi. Chưa tự điền lại số tiền hoặc tạo chứng từ thu giả. Minh chứng: tasks/week9-restore-check.json.

Upload đã thử bằng ảnh mô phỏng qua StorageService, sao lưu và phục hồi public/private sang thư mục mới; nội dung byte khớp, private nằm ngoài public. Chưa kiểm quyền tải HTTP trong ca này và chưa xác minh lưu bền trên Render. Minh chứng: tasks/week9-upload-restore-check.json. Backend Docker chỉ đóng gói ảnh phòng mẫu, không tự đưa ảnh upload mới vào image; phải có storage bền và backup tệp riêng.

### 4.5.4. Hướng dẫn theo vai trò

Khách mở danh sách phòng, chọn bộ lọc hoặc hỏi chatbot, vào chi tiết và đăng nhập để gửi yêu cầu thuê. Khách thuê xem hợp đồng và hóa đơn ở khu vực tài khoản, tải tài liệu thuộc quyền mình. Quản trị viên xử lý yêu cầu, lập hợp đồng, xác nhận bàn giao, nhập chỉ số, lập hóa đơn và ghi nhận tiền thực thu. Các thao tác hoàn tác hoặc điều chỉnh cần đọc cảnh báo, nhập lý do và đối chiếu số dư trước/sau. Tài khoản demo bàn giao riêng, không ghi mật khẩu vào báo cáo công khai.

### 4.5.5. Lưu ảnh Supabase và nghiệm thu từng phần ngày 20/12

Backend hỗ trợ STORAGE_PROVIDER=supabase, lưu ảnh phòng/avatar trong nhatro-public và ảnh hồ sơ/minh chứng thanh toán trong nhatro-private. Khóa bí mật chỉ ở backend. Ảnh riêng tư được tải qua API có kiểm vai trò; không cấp URL công khai. Đường ảnh local cũ vẫn được hỗ trợ, chưa tự di chuyển toàn bộ ảnh cũ. Không thay cơ sở dữ liệu MySQL bằng Supabase.

Ảnh mới của P204 được upload qua giao diện hosting, API trả URL Supabase và tải ảnh HTTP 200. Sau redeploy, revision đổi từ 782b747 sang aaaaa0a, nội dung tệp vẫn khớp byte trước đó. Người dùng chủ động xóa liên kết ảnh khỏi phòng; không quy việc thiếu liên kết cho deploy. Đây là bằng chứng giữ đối tượng ảnh công khai qua redeploy, không phải phục hồi mọi loại dữ liệu. Nguồn: tasks/week9-p204-supabase-upload.json và week9-supabase-after-deploy.json.

Với ảnh riêng tư, bucket không công khai, đường public bị chặn, API ứng dụng trả 401 cho người chưa đăng nhập. Đăng nhập tài khoản customer thành công rồi gọi API ảnh hồ sơ nhận 403. Quản trị upload và mở lại ảnh được theo xác nhận người dùng. Phép so sánh ảnh với fixture không khớp byte, nhưng người dùng xác nhận đã dùng ảnh mẫu; không suy từ sai khác byte rằng đó là giấy tờ thật. Nguồn: tasks/week9-private-hosting-upload.json và week9-private-hosting-customer.json. Không đưa ảnh hồ sơ hoặc khóa dịch vụ vào báo cáo.

Người dùng báo đã kiểm điện thoại và hoạt động ổn sau hướng dẫn thử bằng 4G/5G. Ghi nhận nghiệm thu người dùng, chưa có thông tin thiết bị/trình duyệt hoặc phép đo mạng độc lập; không coi là kiểm tương thích mọi điện thoại. Nguồn: tasks/week9-phone-user-confirmation.json.

Giao diện tải ảnh được cải thiện bằng nút rõ nhãn, vùng bấm lớn, trạng thái đang tải, hướng dẫn tự lưu và kiểm định dạng/dung lượng trước khi gửi. Build frontend và lint phần sửa đạt. Đã kiểm giao diện được phục vụ trên hosting ở 1280/360px với API giả lập, nút tải ảnh hiển thị và không tràn ngang trang; đây không phải phép thử ghi API thật. Các thay đổi vẫn thuộc quản lý phòng và hồ sơ khách thuê theo H01. Mã backend Supabase đã qua build, lint và 77 unit test; giữ phân biệt các phép thử API trực tiếp, thử cục bộ và xác nhận người dùng.

### 4.5.6. Demo tài chính online và xử lý kết nối ngày 20–21/12

Đã tạo bộ hồ sơ mô phỏng riêng trên hosting: phòng ẩn MP-W9-DEC20, khách 23, hợp đồng 22 và hóa đơn 21. Kỳ tháng 12 giả lập gồm phòng 1.500.000, điện 40 kWh x 3.500 = 140.000, nước 15.000, tổng 1.655.000 đồng. Sau phát hành, ghi thu mô phỏng 1.500.000 còn 155.000; thu tiếp 155.000 thì công nợ 0 và trạng thái đã thanh toán. Khoản thu có ghi chú mô phỏng, không phải tiền nhận thực tế. Các số này vẫn xuất hiện trong báo cáo quản trị nên phải nêu rõ phạm vi khi trình bày.

Sinh hóa đơn giới hạn contractIds=[22], không sinh hàng loạt cho khách khác. Đối chiếu tổng tiền, đã thu và trạng thái của 20 hóa đơn cũ không đổi. Tạo/thu qua API; sau đó đăng nhập trình duyệt thật kiểm lại hóa đơn ở 1280/360px. Đây chưa phải thao tác toàn vòng qua giao diện. Lượt thử tháng 11 bị từ chối INV_006 vì nước hiệu lực từ 11/12; giữ hồ sơ mô phỏng ca từ chối, không sửa giá hồi tố. Nguồn: tasks/week9-online-finance-result.json, week9-online-finance-browser.json, week9-online-finance-rejected-period.json.

Tổng quan có chế độ Xem mẫu vận hành với số liệu minh họa riêng: 10 phòng, 8 đang thuê, 1 giữ chỗ, 1 trống; lập 20,25 triệu, thu 16,2 triệu, nợ 4,05 triệu. Chế độ này không ghi CSDL và không phải dữ liệu demo API ở trên. Mặc định vẫn là Dữ liệu hệ thống. Không dùng số minh họa để chứng minh doanh thu hoặc tính đúng của nghiệp vụ.

Ngày 21/12 người dùng gặp lỗi kết nối khi đăng nhập. Probe đầu mất 26,87 giây rồi trả 200, lượt đọc phòng tiếp theo 227 ms; CORS đúng và đăng nhập Chrome thật thành công. Chưa đủ bằng chứng kết luận chắc nguyên nhân lỗi ban đầu. Giao diện mới hiện hướng dẫn sau 8 giây, giữ lỗi trên biểu mẫu và giới hạn chờ đăng nhập 60 giây, không tự gửi lại POST. Đã xác minh trạng thái chờ/lỗi trên frontend hosting bằng intercept mạng; không mô phỏng hết 60 giây trong ca này. Nguồn: tasks/login-hosting-check-20261221.json và login-deploy-verification-20261221.json.

### 4.5.7. Diễn tập liên tục và truy nguồn dữ liệu cũ ngày 21/12

Tạo lại schema mô phỏng độc lập, chạy toàn chuỗi qua trình duyệt trong một lượt không checkpoint: khách gửi yêu cầu P103, quản trị duyệt và lập hợp đồng, nhập điện 40 kWh, sinh/phát hành hóa đơn 1.655.000 đồng, thu hai lần 1.500.000 và 155.000 đồng, khách xem công nợ 0 tại viewport 360 px. Chạy tự động hoàn tất 27 giây, không phải thời gian thuyết trình 8 phút. Chatbot fallback kiểm ngay sau đó loại P103 đã thuê. Sau demo có 21 hóa đơn, 103 dòng và 10 khoản thu; không lệch tổng chi tiết hoặc tổng thu. Nguồn: tasks/week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json.

Truy nguồn trên Aiven bằng SELECT xác định cả 20 hóa đơn thiếu chi tiết khớp kỳ, tổng, đã thu và trạng thái của seed lịch sử ở commits 055234b và 563beca. Seed cũ chỉ tạo phần tổng hóa đơn, không tạo invoice_items hoặc payments. Vì vậy không có dòng chi tiết gốc để phục hồi. Seed hiện tại đã có đủ dòng nhưng khác dữ liệu cũ; không chép chi tiết hoặc tạo phiếu thu suy đoán. Giữ các hồ sơ cũ làm dữ liệu thử lịch sử, dùng bộ riêng đã đối soát làm minh chứng. Nguồn: tasks/legacy-invoice-source-audit.json. Không coi số tổng cũ trên dashboard là doanh thu thực tế.

### 4.5.8. Diễn tập toàn chuỗi qua giao diện hosting ngày 21/12

Bổ sung lựa chọn phạm vi sinh hóa đơn: tất cả hợp đồng đủ điều kiện hoặc một hợp đồng đang thuê, tìm theo mã phòng/hợp đồng. Chế độ một hợp đồng bắt buộc chọn trước khi gửi; API nhận đúng contractIds. Build/lint đạt và kiểm payload cục bộ có phản hồi sinh hóa đơn giả lập. Sau triển khai e2594da, kiểm thật toàn chuỗi bằng Chrome trên Vercel/Render, không thay phản hồi API: tạo phòng mô phỏng MP-UI-DEC21, khách gửi yêu cầu, quản trị duyệt, lập/liên kết hồ sơ khách, lập hợp đồng tháng 12, nhập điện 40 kWh, sinh đúng một hóa đơn, phát hành, thu 1.500.000 và 155.000 đồng. Khách mở hóa đơn đã thanh toán ở viewport 360 px không tràn ngang. Lượt chạy không tiếp tục checkpoint và không có pageerror.

Phòng thử id 14 được ẩn khỏi danh sách công khai sau khi duyệt yêu cầu. Hợp đồng id 23, hóa đơn id 22: tiền phòng 1.500.000, điện 140.000, nước 15.000, tổng 1.655.000 đồng; hai khoản thu mô phỏng khớp tổng, công nợ 0. Mã tham chiếu thu ghi MO-PHONG-UI-DEC21. Đối chiếu SELECT xác nhận 21 hóa đơn có trước giữ nguyên tổng, đã thu và trạng thái. Không sửa 20 hóa đơn seed cũ. Khoản thu thử vẫn xuất hiện trên dashboard, không coi là doanh thu thực. Ngày hợp đồng 01–31/12 là kịch bản mô phỏng, không phải hợp đồng ký thực tế hoặc lời xác nhận của chủ trọ.

Kiểm tiếp widget chatbot công khai qua trình duyệt: HTTP 201/SSE hoàn tất, trả đúng nước 15.000 đồng/phòng/tháng. Đối chiếu bản ghi có responseSource=llm, providerAttempted=true, providerFailed=false và token sử dụng; đây là một câu kiểm tích hợp, không phải đánh giá độ chính xác chung. Nguồn: tasks/hosted-ui-chat-dec21.json.

Nguồn: tasks/hosted-ui-cycle-dec21.json, hosted-ui-cycle-consistency.json; ảnh report/images/hosted-ui-cycle-dec21. Kết quả chứng minh chuỗi yêu cầu–hợp đồng–hóa đơn–thu tiền trên hosting trong một tình huống; không thay thế kiểm mọi nhánh gia hạn, thanh lý, hoàn tác, sự cố hoặc buổi thuyết trình có bấm giờ.

### 4.5.9. Kiểm ngoại lệ tài chính và số tiền ngày 23/12

Trên hosting, tạo riêng phòng ẩn MP-EDGE-DEC23 và hợp đồng mô phỏng, không tác động 22 hóa đơn có trước. Bộ kiểm API đạt 13 phép kiểm: quyền ghi khoản thu, chặn trả hóa đơn nháp, không sinh trùng kỳ, từ chối số tiền 0/âm/vượt nợ, hai yêu cầu thu toàn bộ nợ đồng thời chỉ nhận một, chặn hủy hóa đơn đã thu, hoàn tác có mã chống lặp, chặn hoàn tác lần hai bằng mã khác, lập lại liên kết bản cũ và đối chiếu dữ liệu trước/sau. Hai hóa đơn thử 23–24 đã hủy; phiếu thu 5 được giữ với dấu hoàn tác, chỉ một sự kiện đảo thu; tổng thu hợp lệ bằng 0. Phòng thử vẫn ẩn. Không thực hiện hoàn tiền ngân hàng.

Đăng nhập giao diện hosting đọc lại lịch sử, thấy Đã hoàn tác, chuyển được sang hóa đơn thay thế và quay về bản cũ; kiểm ở 1280 và 360 px, không tràn ngang trang. Đây là API ghi và trình duyệt đọc lại, không phải mọi ca ngoại lệ đều được thao tác qua UI. Nguồn: tasks/hosted-edge-dec23.json, hosted-edge-consistency-dec23.json, hosted-edge-browser-dec23.json.

Phát hiện bộ kiểm đầu vào cũ chấp nhận 1,5 đồng, không phù hợp trường DECIMAL(12,0). Đã yêu cầu số nguyên dương không vượt 999.999.999.999 tại DTO khoản thu; giao diện báo lỗi tiền lẻ và khóa xác nhận. Bảy ca qua AppValidationPipe đạt, gồm số lẻ dạng JSON/form, 0, âm, vượt dung lượng và số nguyên hợp lệ; build/lint backend/frontend đạt. Bộ hồi quy gia hạn, cọc, bàn giao và phân bổ nước trên schema riêng đạt 15/15 ca. Lần đầu một ca dài vượt timeout 5 giây (14/15); giữ bằng chứng và chạy lại với timeout 60 giây, không thay điều kiện nghiệm thu. Nguồn: tasks/payment-input-unit-dec23.json, week10-finance-regression.json và week10-finance-regression-first-run.json.

Bản sửa 6e583ed đã được xác minh trên hosting: API chặn tiền lẻ và số vượt giới hạn; biểu mẫu khóa xác nhận khi nhập tiền lẻ, không phát sinh khoản thu thử trong lượt kiểm. Nguồn: tasks/payment-input-hosting-dec23.json và payment-input-browser-dec23.json.

Ca đồng thời chỉ kiểm hai yêu cầu thu toàn bộ số nợ, không chứng minh chống ghi lặp khoản thu một phần. Giới hạn này được xử lý tiếp ở mục 4.5.10; không suy kết quả của ca thu toàn bộ nợ thành bảo đảm cho mọi giao dịch.


### 4.5.10. Chống ghi trùng khi gửi lại khoản thu từng phần

Bổ sung mã yêu cầu UUID cho thu thường, khóa hóa đơn trong transaction và unique theo hóa đơn/mã. Gửi lại cùng nội dung trả phiếu cũ, không cộng tiền hay phát thông báo lần nữa; khác nội dung trả 409. Khi phiếu đã hoàn tác hoặc hóa đơn đã hủy, gửi lại mã cũ chỉ trả lịch sử, không thu lại. Trình duyệt lưu mã trước khi gửi, giữ nguyên nội dung sau lỗi mạng và cho xác nhận lại sau khi tải lại trong cùng tab.

Chín E2E MySQL, bảy kiểm lưu mã yêu cầu và 15 hồi quy tài chính đạt. Trong kiểm trình duyệt cục bộ, API thật ghi 100.000 đồng nhưng công cụ chủ động bỏ phản hồi. Sau reload, giao diện xác nhận lại cùng mã và trả đúng phiếu cũ. Ba yêu cầu đồng thời cho khoản 200.000 chỉ tạo thêm một phiếu. Hoàn tác hai khoản và hủy hóa đơn kết thúc kiểm, thu hợp lệ bằng 0. Không phải chuyển tiền ngân hàng.

Migration chỉ thêm cột nullable và unique index; đã sao lưu, phục hồi đủ số dòng 30 bảng, giữ nguyên 24 hóa đơn và 5 khoản thu trên hosting khi nâng schema. Client cũ không gửi mã chưa có bảo đảm chống gửi lặp; hai mã khác nhau là hai lần thu. Chưa có bảo đảm giữ mã sau đóng tab hoặc chuyển thiết bị. Nguồn: tasks/payment-idempotency-e2e.json, payment-intent-check.json, payment-idempotency-local-browser.json, payment-idempotency-migration.json.


Xác minh hosting cùng ngày: backend revision 6e146fe; Chrome trên Vercel/Render ghi 100.000, chủ động bỏ phản hồi sau commit, tải lại trang và xác nhận lại cùng mã trả đúng phiếu cũ. Ba POST đồng thời 200.000 tạo một phiếu; đổi nội dung cùng mã trả 409. Đã hoàn tác cả hai khoản, hủy hóa đơn 25 và kiểm replay không thu lại. Phòng 16 ẩn, hợp đồng 25 mô phỏng, thu hợp lệ 0; 24 hóa đơn có trước giữ nguyên tổng/đã thu/trạng thái. Nguồn tasks/payment-idempotency-hosting-browser.json; không dùng số mô phỏng làm doanh thu thực.


### 4.5.11. Diễn tập phục hồi DB, tệp và ứng dụng ngày 24/12

Sao lưu Aiven chỉ đọc và phục hồi vào schema MySQL mới trên máy: 30 bảng khớp số dòng, không có hợp đồng mồ côi phòng. Tải 31 tệp được CSDL tham chiếu (30 công khai, 1 riêng tư), lưu bản sao và phục hồi sang thư mục mới; kiểm byte bằng SHA-256. Chỉ đổi đường dẫn ảnh trong DB phục hồi sang tệp local. Hosting không bị cập nhật. 20 hóa đơn seed thiếu chi tiết giữ nguyên như nguồn.

Khởi động API local với AI/email ngoài hệ thống và lịch chạy định kỳ tắt. Admin/customer đăng nhập được; hóa đơn 22 giữ thu đủ 1.655.000, hóa đơn 25 hủy và thu hợp lệ 0. Toàn bộ ảnh công khai đọc được và khớp byte. Ảnh riêng admin 200, khách 403, chưa đăng nhập 401; truy cập public 404. Gửi lại mã khoản 200.000 đã hoàn tác trả đúng phiếu cũ, không ghi thu lại. Đối chiếu toàn bộ số tiền/trạng thái hóa đơn và phiếu thu trước/sau kiểm không đổi. Trình duyệt đọc hai phiếu hóa đơn 22 tại 1280 và 360 px, không lỗi JavaScript hoặc tràn trang di động.

Kết quả chốt W9-05 trong phạm vi DB, tệp tham chiếu, ứng dụng và quyền trên bản phục hồi local; không tuyên bố phục hồi cloud production hoặc object không được DB tham chiếu. Dump DB và tải tệp không phải snapshot phân tán nguyên tử; khi sao lưu vận hành cần cửa sổ dừng ghi hoặc cơ chế phiên bản. Nguồn: tasks/recovery-db-20261224.json, recovery-assets-20261224.json, recovery-app-20261224.json, recovery-browser-20261224.json. Hướng dẫn: deploy/RECOVERY_REHEARSAL.md.

## 4.6. Đối chiếu H01 và phần tiếp tục

PI 3.1–3.4 có mã nguồn và kiểm thử theo chức năng. PI 4.1 có hosting và bằng chứng từng phần. PI 4.2 có bộ dữ liệu 10/20/20/20 trong môi trường thử và 10 câu AI có đáp án. Chưa đủ căn cứ kết luận hoàn thành toàn bộ H01.

Tuần 8 tiếp tục kiểm năm UC, bàn phím, các màn hình di động, tải hosting và AI ngoài bộ cố định. Tuần 9 kiểm HTTPS/CORS, kiểm đếm dữ liệu online, hướng dẫn dựng lại, điện thoại trên mạng khác và diễn tập nghiệp vụ bằng dữ liệu mô phỏng. Tuần 10 rà soát bốn chương, slide và diễn tập bảo vệ. Chỉ đóng mục có bằng chứng; các phần đủ đầu vào có thể làm sớm.
