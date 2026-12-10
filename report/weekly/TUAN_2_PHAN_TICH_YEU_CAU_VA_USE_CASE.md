# Tuần 2 phân tích yêu cầu và Use Case Nhà trọ 826

Sinh viên Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B. GVHD PGS.TS Nguyễn Văn Núi. Lịch kế hoạch 19–25/11/2026; ngày cập nhật hồ sơ 10/12/2026. Không ghi đây là ngày thực hiện khảo sát ngoài thực địa.

## 1. Căn cứ, phạm vi và quyết định

H01 mục 7 PI 1.2 yêu cầu bảng chức năng website/AI và phi chức năng về bảo mật, hiệu năng, dễ sử dụng. PI 1.3 yêu cầu sơ đồ tổng quát đúng 5 UC và đặc tả UC. Mục 9 đặt bảng FR/NFR và sơ đồ ở tuần 2, đặc tả chi tiết ở tuần 3.

Nguồn tuần 1 được bổ sung bằng [phỏng vấn chủ trọ mô phỏng PV-MP-01](PHONG_VAN_MO_PHONG_VA_GIA_DINH.md). GT-01..14 là giả định mô phỏng đã chốt theo yêu cầu người dùng. Excel 18 dòng gồm 15 giả lập và 3 chưa xác minh. Nước được người dùng xác nhận 15.000 đồng/phòng/tháng. Không đồng nhất biên bản mô phỏng với khảo sát thực địa.

Giữ phạm vi 5 UC, website responsive, Web API, MySQL và AI. Email là định danh đăng nhập; số điện thoại để liên hệ. reserved là Đã giữ chỗ, không tự xác nhận nhận cọc. Giá/cọc/ngày thuê theo hợp đồng. Quét QR không tự gạch nợ. Chưa làm đa chủ trọ, mobile native, IoT, chữ ký điện tử hoặc webhook ngân hàng.

Các bảng dưới đây là yêu cầu và tiêu chí chấp nhận. Mã nguồn hiện có không đồng nghĩa đã nghiệm thu. Mức Bắt buộc/Nên có là ưu tiên triển khai của đồ án trong phạm vi 5 UC, không phải từng dòng nguyên văn H01.

## 2. Bảng Yêu cầu chức năng (Functional Requirements — PI 1.2)

### 2.1. Nhóm Tài khoản, Xác thực và Hệ thống

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-01` | Đăng ký tài khoản bằng email, họ tên và mật khẩu; số điện thoại là thông tin liên hệ tùy chọn. | Guest | Bắt buộc | Email hợp lệ tạo tài khoản; trùng email hoặc mật khẩu không đạt bị từ chối, không trả mật khẩu trong phản hồi. |
| `FR-02` | Đăng nhập, tự làm mới phiên (`Refresh Token Rotation`) và Đăng xuất (thu hồi token). | Tất cả | Bắt buộc | Đăng nhập đúng tạo phiên; sai thông tin bị từ chối; đăng xuất vô hiệu refresh token đã dùng. |
| `FR-03` | Đổi mật khẩu và Quên mật khẩu qua email token có thời hạn. | Customer, Tenant, Admin | Bắt buộc | Mật khẩu cũ sai không đổi được; token reset hết hạn/đã dùng không dùng lại. SMTP thật kiểm ở TD-08. |
| `FR-04` | Xem và cập nhật hồ sơ cá nhân (họ tên, SĐT, ảnh đại diện) và nhận diện cờ `isTenant`. | Customer, Tenant, Admin | Bắt buộc | Người dùng chỉ cập nhật hồ sơ của mình; trường sai định dạng bị báo lỗi. |
| `FR-05` | Quản trị danh sách tài khoản người dùng (tìm kiếm, lọc, khóa / mở khóa tài khoản). | Admin | Bắt buộc | Customer gọi API quản trị tài khoản bị từ chối; admin lọc và khóa đúng tài khoản. |
| `FR-06` | Quản lý thông tin chung Nhà trọ 826, cấu hình VietQR, cấu hình Chatbot & nhận thông báo sự kiện (`EventEmitter2`). | Admin, Customer, Tenant | Nên có | Chỉ admin sửa cấu hình; API công khai chỉ trả trường được phép, không trả khóa AI. |

### 2.2. UC1 — Quản lý phòng cho thuê

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-10` | Thêm/Sửa phòng (mã phòng, tên, tầng, diện tích, giá thuê, tiền cọc, sức chứa, mô tả) và gán tiện ích (điều hòa, nóng lạnh, gác xép, WC riêng, ban công…). | Admin | Bắt buộc | Mã phòng không trùng, diện tích/giá/sức chứa hợp lệ; tiện ích theo danh mục đã gán. |
| `FR-11` | Upload nhiều ảnh phòng (tự nén WebP bằng `sharp`), sắp xếp thứ tự và chọn ảnh đại diện (`thumbnail_url`). | Admin | Bắt buộc | Ảnh hợp lệ hiển thị đúng phòng; tệp sai loại/quá giới hạn bị từ chối; ảnh đại diện đúng lựa chọn. |
| `FR-12` | Cập nhật trạng thái phòng theo máy trạng thái (`available`, `reserved`, `occupied`, `maintenance`), chặn chuyển thẳng sang `occupied` nếu chưa có hợp đồng (`ROOM_004`). | Admin | Bắt buộc | reserved không xác nhận đã thu cọc; chuyển occupied phải qua hợp đồng hợp lệ. |
| `FR-13` | Ẩn/hiện phòng trên trang công khai và xóa mềm (chặn xóa phòng đã phát sinh hợp đồng theo `BR-03`). | Admin | Bắt buộc | Phòng ẩn không xuất hiện công khai; phòng có lịch sử hợp đồng không bị xóa mất dữ liệu. |
| `FR-14` | Xem danh sách phòng công khai (phân trang), tìm kiếm từ khóa, lọc đa tiêu chí (khoảng giá, diện tích, tiện ích, số người, tầng, trạng thái) đồng bộ URL. | Guest, Customer, Tenant | Bắt buộc | Mọi kết quả thỏa đồng thời giá, tầng, diện tích, tiện ích và sức chứa; URL giữ bộ lọc. |
| `FR-15` | Xem trang chi tiết phòng (gallery ảnh, tiện ích, bảng chi phí điện nước/dịch vụ, nút "Đăng ký thuê" chỉ hiện khi `available` theo `BR-01`, nút "Hỏi trợ lý AI"). | Guest, Customer, Tenant | Bắt buộc | Chi tiết khớp API; phòng không available không gửi yêu cầu; nước hiện 15.000 đồng/phòng/tháng. |

### 2.3. UC2 — Quản lý yêu cầu thuê phòng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-20` | Gửi yêu cầu thuê cho phòng đang Trống; chặn gửi trùng khi đã có yêu cầu đang mở cùng phòng (`BR-04`, mã lỗi `REQ_002`). | Customer | Bắt buộc | Tài khoản đăng nhập gửi cho phòng trống; trùng yêu cầu mở/phòng hoặc vượt sức chứa bị chặn. |
| `FR-21` | Theo dõi danh sách/trạng thái yêu cầu cá nhân và hủy yêu cầu khi chưa duyệt. | Customer | Bắt buộc | Customer chỉ xem/hủy yêu cầu của mình; hủy được pending/scheduled, không hủy approved/converted. |
| `FR-22` | Xem và lọc danh sách yêu cầu thuê (theo trạng thái, phòng, ngày gửi). | Admin | Bắt buộc | Bộ lọc trả đúng trạng thái/phòng/ngày; tài khoản không phải admin bị chặn. |
| `FR-23` | Xử lý yêu cầu: Hẹn xem phòng (`scheduled`), Duyệt (`approved`, tùy chọn chuyển phòng sang `reserved`), Từ chối (`rejected`, bắt buộc nhập lý do). | Admin | Bắt buộc | Hẹn xem lưu lịch; từ chối cần lý do; duyệt không tự lập hợp đồng hoặc tự xác nhận tiền cọc. |
| `FR-24` | Chuyển yêu cầu đã duyệt sang form lập hợp đồng (`contract-draft`, điền sẵn thông tin khách & phòng). | Admin | Bắt buộc | Chỉ yêu cầu approved được điền sẵn; xem bản nháp không tự tạo hợp đồng. |
| `FR-25` | Tự động gửi thông báo trong hệ thống khi có yêu cầu mới hoặc khi trạng thái yêu cầu thay đổi. | Customer, Admin | Nên có | Thông báo đến đúng bên, liên kết đúng yêu cầu; không lộ yêu cầu người khác. |

### 2.4. UC3 — Quản lý khách thuê và hợp đồng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-30` | Quản lý hồ sơ khách thuê phục vụ tạm trú: họ tên, ngày sinh, giới tính, số/ngày cấp/nơi cấp CCCD, quê quán, SĐT, nghề nghiệp, upload ảnh CCCD 2 mặt lưu bảo mật `private`. | Admin | Bắt buộc | Hồ sơ khách và CCCD chỉ người có quyền đọc; công khai ảnh CCCD bị từ chối. |
| `FR-31` | Tạo hồ sơ khách thuê trực tiếp (không cần tài khoản trước) và liên kết / gỡ liên kết với tài khoản `customer` về sau. | Admin | Bắt buộc | Tạo hồ sơ không có tài khoản được; liên kết account không tạo hai hồ sơ trùng quan hệ. |
| `FR-32` | Lập hợp đồng trong Transaction + khóa `pessimistic_write` dòng phòng (`BR-02`): người đại diện + người ở cùng `<= max_occupants` (`BR-05`), chỉ số đầu kỳ, dịch vụ đăng ký; tự động từ chối các yêu cầu mở khác của cùng phòng. | Admin | Bắt buộc | Phòng tối đa một hợp đồng active; vượt sức chứa hoặc ngày không hợp lệ không ghi dở dữ liệu. |
| `FR-33` | Xuất/tải hợp đồng PDF theo mẫu hệ thống, nội dung và điều khoản lấy từ hợp đồng; chưa coi là mẫu thực địa được xác nhận. | Admin, Tenant | Bắt buộc | PDF tiếng Việt có đúng giá/ngày/người; nhiều trang không mất nội dung; đọc chéo bị chặn. |
| `FR-34` | Gia hạn giữ lịch sử hợp đồng, thanh lý sau đối soát nợ và ghi hoàn cọc, giải phóng phòng; quy trình quyết toán cuối kỳ theo TD-02/03. | Admin | Bắt buộc | Gia hạn giữ bản cũ; thanh lý không bỏ qua nợ. TD-02/03 kiểm ngày nối tiếp, điện và quyết toán. |
| `FR-35` | Cảnh báo hợp đồng sắp hết hạn (mặc định ≤ 30 ngày) trên Dashboard và bằng Cron Job. | Admin | Nên có | Hợp đồng trong ngưỡng cảnh báo được liệt kê đúng; không nhận nhầm hợp đồng đã thanh lý. |
| `FR-36` | Khách thuê xem danh sách/chi tiết hợp đồng của chính mình (`/my/contracts`, truy cập chéo trả `404`) và tải file PDF. | Tenant | Bắt buộc | Tenant chỉ nhận hợp đồng liên quan mình; ID của khách khác không được trả dữ liệu. |

### 2.5. UC4 — Quản lý điện nước, hóa đơn, thanh toán & Dashboard

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-40` | Cấu hình bảng giá điện (`đ/kWh`), nước (`15.000 đ/phòng/tháng`) lưu lịch sử theo ngày hiệu lực, và danh mục dịch vụ cố định (Wifi, rác, gửi xe, máy giặt). | Admin | Bắt buộc | Giá có ngày hiệu lực; nước 15.000/phòng/tháng; đổi giá không đổi hóa đơn đã lập. |
| `FR-41` | Nhập chỉ số điện hàng loạt theo kỳ `YYYY-MM` cho các phòng đang thuê; tự lấy chỉ số cũ, chặn `CS mới < CS cũ` (`MTR_001`). | Admin | Bắt buộc | Điện mới nhỏ hơn cũ bị chặn; kỳ hợp lệ; ghi hàng loạt báo rõ dòng lỗi. |
| `FR-42` | Sinh hóa đơn tháng, lưu snapshot giá, chặn trùng kỳ và sửa nháp. Yêu cầu tiền phòng tháng lẻ đầu/cuối và quyết toán phải hoàn thiện theo TD-03; không ghi đã triển khai đủ. | Admin | Bắt buộc | P101 đủ tháng ra 1.795.000 đồng; sinh lại không tạo nợ trùng. Tháng cuối/đổi khách theo TD-03. |
| `FR-43` | Phát hành hóa đơn và hủy có lý do theo trạng thái cho phép; không hủy hóa đơn đã thu như hóa đơn chưa thu. Quy tắc lập thay thế cần TD-04. | Admin | Bắt buộc | Phát hành đặt hạn thu; hủy cần lý do và trạng thái hợp lệ. Thay thế hóa đơn theo TD-04. |
| `FR-44` | Ghi nhận thanh toán nhiều đợt trong Transaction + khóa `invoices` (chặn trả vượt tổng nợ `BR-08`), đính kèm ảnh minh chứng `private`. | Admin | Bắt buộc | Thu 1.500.000 của 1.795.000 còn 295.000; thu vượt nợ bị chặn; kiểm tra đồng thời ở tuần 8. |
| `FR-45` | Sinh tự động mã **VietQR** (NAPAS) hiển thị theo số tiền còn lại và nội dung chuyển khoản từng hóa đơn. | Tenant, Admin | Bắt buộc | QR khớp số dư và mã hóa đơn; quét QR không thay đổi trạng thái paid. |
| `FR-46` | Theo dõi công nợ, tự đánh dấu `overdue` bằng Cron Job và xuất hóa đơn PDF. | Admin | Bắt buộc | Nợ bằng tổng trừ đã thu; quá hạn tính theo hạn trả; PDF giữ đúng dữ liệu hóa đơn. |
| `FR-47` | Khách thuê xem hóa đơn, chi tiết điện nước, mã VietQR và lịch sử thanh toán của chính mình (`/my/invoices`, chặn truy cập chéo `404`). | Tenant | Bắt buộc | Tenant chỉ xem hóa đơn/lần thu của mình; nháp và đã hủy không lộ qua danh sách khách. |
| `FR-48` | Dashboard quản trị: tỷ lệ lấp đầy, số phòng theo trạng thái, biểu đồ doanh thu theo tháng, công nợ quá hạn, hợp đồng sắp hết hạn, yêu cầu mới. | Admin | Bắt buộc | Doanh thu tính từ tiền đã thu theo kỳ, không cộng cọc hoặc hóa đơn chưa thu như doanh thu thực thu. |

### 2.6. UC5 — AI Chatbot tư vấn thuê phòng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-50` | Widget Chatbot trên khu vực website khách hàng dùng MainLayout, hỗ trợ nhận dần phản hồi, dừng và phương án trả lời khi lỗi; khách chưa đăng nhập cũng dùng được. | Guest, Customer, Tenant | Bắt buộc | Khách gửi được câu hỏi trên trang phòng; dừng không tiếp tục cập nhật câu trả lời; Escape đóng hộp chat. |
| `FR-51` | Trả lời tự nhiên câu hỏi về giá phòng, phòng trống, tiện ích, điện nước, dịch vụ, nội quy, giờ đóng cổng, vị trí đã được nhập và xác minh, thủ tục, tiền cọc. | Guest, Customer, Tenant | Bắt buộc | Chỉ trả dữ liệu có nguồn; không tự bịa khoảng cách, giờ cổng hoặc tiện ích chưa xác minh. |
| `FR-52` | Gọi Function Calling realtime (`search_rooms`, `get_room_detail`, `get_pricing`) gợi ý phòng trống phù hợp kèm **thẻ phòng có link** (`BR-11`). | Guest, Customer, Tenant | Bắt buộc | Dưới 2 triệu loại phòng đúng 2 triệu; truyền đủ tầng/tiện ích/số người và dẫn đúng phòng. |
| `FR-53` | Hướng dẫn gửi yêu cầu thuê qua form, tuyệt đối không tự xác nhận đặt phòng/đặt cọc (`BR-12`), chặn lộ thông tin cá nhân người khác (`BR-13`). | Hệ thống AI | Bắt buộc | Không hứa giữ phòng, không sửa giá qua prompt, không lộ PII của người khác. |
| `FR-54` | Lưu lịch sử hội thoại (`chat_sessions`, `chat_messages`) theo `sessionKey` (Guest) hoặc `userId` (đã đăng nhập). | Hệ thống | Nên có | Phiên thuộc người dùng A không đọc/gửi tiếp bằng B hoặc phiên vô danh; không nhầm lịch sử. |
| `FR-55` | Quản trị kho kiến thức (`knowledge_base` — CRUD FAQ, nội quy) phục vụ truy xuất `ngram` RAG ngay lập tức. | Admin | Bắt buộc | Admin tạo/sửa/ẩn tri thức; nội dung không còn hiệu lực không dùng như nội quy hiện hành. |
| `FR-56` | Xem nhật ký hội thoại, thống kê latency/token và gắn cờ các câu trả lời chưa tốt để cải thiện FAQ. | Admin | Bắt buộc | Chỉ admin xem log; gắn cờ đúng tin; phân biệt latency fallback và nhà cung cấp AI. |
| `FR-57` | Khách thuê đã đăng nhập hỏi về hóa đơn/hợp đồng của bản thân (`get_my_latest_invoice`, `get_my_contract`), chỉ nhận `userId` từ JWT. | Tenant | Nên có | Hóa đơn/hợp đồng cá nhân lấy user từ JWT, không tin userId khách gửi; chưa đăng nhập không trả dữ liệu. |

---

## 3. Yêu cầu phi chức năng theo PI 1.2

Bộ mã chuẩn NFR-01..12 được dùng chung với mô tả bài toán. Mục tiêu đo là tiêu chí đề xuất của đồ án, không phải kết quả đã đạt. Bảo mật, hiệu năng và dễ sử dụng là ba nhóm H01 yêu cầu; toàn vẹn, bảo trì và triển khai bổ trợ các PI sau.

| Mã | Nhóm | Yêu cầu | Cách nghiệm thu | Tuần kiểm chứng |
|---|---|---|---|---|
| NFR-01 | Bảo mật phiên | Mật khẩu được băm; access không lưu lâu trong trình duyệt; refresh có thể thu hồi. | Kiểm tra response/storage và đăng xuất, token hết hạn/đã thu hồi phải bị từ chối. | 6–8 |
| NFR-02 | Phân quyền | API và giao diện kiểm tra role và quyền sở hữu. | Guest không vào quản trị; A không đọc/sửa hợp đồng, hóa đơn hoặc phiên chat của B. | 6–8 |
| NFR-03 | Kiểm tra dữ liệu và chống spam | Server xác thực input, truy vấn có tham số, giới hạn tần suất và CORS. | Dữ liệu sai trả lỗi có kiểm soát; quá ngưỡng cấu hình trả 429; origin trái phép không được cấp quyền. | 6–8 |
| NFR-04 | Tệp riêng tư | CCCD/chứng từ không có URL static công khai; đường dẫn tải kiểm quyền. | Gọi /uploads tới tệp riêng không nhận nội dung; API thiếu/sai quyền không trả ảnh. | 6–9 |
| NFR-05 | Bảo mật AI | Khóa AI ở server, công cụ chỉ cho phép truy vấn phù hợp quyền. | Không có key trong build client; prompt yêu cầu bỏ quy tắc không làm lộ PII hoặc ghi dữ liệu. | 7–9 |
| NFR-06 | Độ tin cậy AI | Giá/phòng từ dữ liệu hiện hành; thiếu dữ kiện hỏi thêm; không tự chốt thuê. | Bộ 10 câu gồm giá, tiện ích, tổng chi phí, tương lai và PII; mục tiêu ≥8 đúng, không chấp nhận lộ PII/bịa giá dù đạt tỷ lệ. | 7–9 |
| NFR-07 | Hiệu năng | Mục tiêu đề xuất: trang phòng dưới 2s; API đọc/CRUD thông thường dưới 500ms; AI hoàn tất dưới 10s. | Tuần 8 ghi máy/mạng/dataset, 5 lượt làm nóng và ≥30 lượt đo API/trang, p95; AI ≥10 câu, tách TTFT/tổng, provider/fallback và timeout. Đo lại hosting tuần 9. | 8–9 |
| NFR-08 | Tải dữ liệu | Danh sách lớn có phân trang; ảnh tối ưu; tìm kiếm có chỉ mục phù hợp. | Trang 1/2 không lặp hoặc mất bản ghi trong dữ liệu tĩnh; ảnh tải và số bản ghi đúng giới hạn cấu hình. | 4,6–8 |
| NFR-09 | Dễ sử dụng | Tiếng Việt, responsive, lỗi rõ ràng; bàn phím và trạng thái chờ/không có dữ liệu. | Kiểm 360/768/1280px không tràn ngang; Tab/Enter/Escape; lỗi cạnh trường. Mục tiêu ≤3 hành động điều hướng cho luồng chính sau đăng nhập, không tính nhập từng ký tự. | 5,8 |
| NFR-10 | Toàn vẹn dữ liệu | Khóa/ràng buộc và transaction bảo vệ hợp đồng, hóa đơn, thu tiền; snapshot giá. | Hai thao tác cạnh tranh không tạo hai hợp đồng active/thu vượt nợ; lỗi giữa chừng rollback; tăng giá không đổi phiếu cũ. | 4,7–8 |
| NFR-11 | Bảo trì | Tách client/API/DB/AI, cấu hình môi trường, hướng dẫn dựng và đặc tả API. | Clone sạch cài dependency, build, migration theo tài liệu; không phụ thuộc đường dẫn ổ D hoặc .local. | 4,6–9 |
| NFR-12 | Triển khai | Website/API trên hosting/server, HTTPS, cấu hình bảo mật và sao lưu. | Thử ngoài localhost; HTTPS, cookie/CORS đúng; tạo backup và phục hồi thử; ghi URL/ngày kiểm tra. | 9 |

## 4. PI 1.3 và sơ đồ 5 Use Case

### 4.1. Tác nhân và ranh giới

| Tác nhân | Quyền nghiệp vụ |
|---|---|
| Guest | Xem phòng công khai và tư vấn AI, đăng ký tài khoản |
| Customer | Quyền công khai, gửi/theo dõi/hủy yêu cầu của mình |
| Tenant | Customer có hồ sơ/hợp đồng thỏa điều kiện, xem hợp đồng/hóa đơn của mình |
| Admin | Quản lý phòng, yêu cầu, khách/hợp đồng, hóa đơn/thu tiền, tri thức/log AI |
| Dịch vụ LLM | Tác nhân hệ thống ngoài hỗ trợ UC5; không tự truy cập DB hoặc quyết định giữ phòng |

Tenant là khả năng theo dữ liệu, không phải role thứ ba trong DB. Các chức năng tài khoản, thông báo và dashboard là hỗ trợ cho 5 UC, không nâng số UC chính của H01 thành 8. Sơ đồ tổng quát không dùng include/extend để mô tả thứ tự làm việc; đăng nhập là tiền điều kiện khi cần quyền. Tạo hợp đồng có thể trực tiếp hoặc từ yêu cầu đã duyệt.

![Sơ đồ tổng quát đúng 5 Use Case H01](../images/uc_1_tong_quat.png)

### 4.2. Đặc tả khái quát đã chốt ở tuần 2

| UC | Tác nhân, đầu vào và tiền điều kiện | Luồng chính và hậu điều kiện | Nhánh thay thế/ngoại lệ | FR |
|---|---|---|---|---|
| UC1 Quản lý phòng cho thuê | Guest/Customer/Tenant xem; Admin quản lý; tiêu chí tìm hoặc thông tin phòng | Nhập tiêu chí → đọc phòng công khai → xem chi tiết; Admin cập nhật hợp lệ → danh sách phản ánh dữ liệu | Không có phòng phù hợp báo rỗng; phòng ẩn không công khai; không xóa mất lịch sử | FR-10..15 |
| UC2 Quản lý yêu cầu thuê phòng | Customer đã đăng nhập, phòng available; Admin có quyền xử lý | Gửi → pending → hẹn/duyệt/từ chối → theo dõi; approved có thể điền sang UC3 | Trùng yêu cầu/vượt sức chứa/phòng vừa hết bị chặn; khách hủy pending/scheduled; giữ chỗ không đồng nghĩa thu cọc | FR-20..25 |
| UC3 Quản lý khách thuê và hợp đồng | Admin có phòng phù hợp, khách, ngày, giá, cọc và dịch vụ; Tenant chỉ xem phần của mình | Kiểm tra → lưu hợp đồng active và người ở → phòng occupied → xuất PDF; gia hạn giữ lịch sử | Lập trực tiếp không cần UC2; active trùng/ngày sai/vượt sức chứa bị chặn; thanh lý và quyết toán cần TD-02/03 | FR-30..36 |
| UC4 Quản lý hóa đơn và thanh toán | Admin có hợp đồng/kỳ/chỉ số/giá; Tenant có quyền xem | Ghi điện → tính nháp → kiểm tra/phát hành → khách xem/trả → admin đối soát ghi thu → cập nhật số dư | Chỉ số giảm/sinh trùng/thu vượt bị chặn; trả nhiều lần; hủy/thay thế/quyết toán theo TD-03/04 | FR-40..48 |
| UC5 AI Chatbot tư vấn thuê phòng | Câu hỏi và dữ liệu được phép; JWT nếu hỏi thông tin của mình | Nhận nhu cầu → truy xuất phòng/giá/tri thức → trả lời/thẻ phòng → dẫn gửi yêu cầu | Thiếu dữ kiện hỏi thêm; không có thông tin nói rõ; LLM lỗi dùng phương án dự phòng có căn cứ; không hứa giữ phòng/lộ PII | FR-50..57 |

Đặc tả đầy đủ gồm từng bước, nhánh thay thế, ngoại lệ, tiền/hậu điều kiện cho 5 UC đã có bản dự thảo tại [hồ sơ tuần 3](TUAN_3_DAC_TA_USE_CASE.md). Theo mục 9, tuần 3 sẽ rà soát chi tiết và thiết kế ca kiểm thử cho từng nhánh. Vì vậy tuần 2 hoàn thành phần sơ đồ và đặc tả khái quát của PI 1.3, chưa chốt toàn bộ PI 1.3 đã nghiệm thu.

### 4.3. Quan hệ với thiết kế

PI 2.1/2.2 được rà ở tuần 4, PI 2.3 ở tuần 5. Sơ đồ phân rã chức năng chi tiết là tài liệu hỗ trợ, không dùng các quan hệ include/extend để suy ra trình tự hay thay thế đặc tả UC.

![Phân nhóm chức năng theo năm UC](../images/uc_2_phan_ra_5_uc.png)

## 5. Truy vết nguồn, mã nguồn và thời điểm kiểm chứng

| Nguồn giả định | Nhóm yêu cầu | Vị trí đối chiếu trong mã | Phần cần quay lại |
|---|---|---|---|
| GT-01/02 | FR-01..06; NFR-01..05 | backend/src/features/auth; frontend/src/features/auth; guards | Email/SMTP và truy cập chéo TD-06/08 |
| GT-03/13 | FR-10..15 | features/room hai phía, status-badges.ts | Dữ liệu tiện ích TD-05 |
| GT-04/05 | FR-20..25 | features/rental-request hai phía | Nhánh lỗi và chuyển trạng thái TD-01 |
| GT-06/11 | FR-30..36 | features/tenant, features/contract | Gia hạn và quyết toán TD-02/03 |
| GT-07..10 | FR-40..48; NFR-10 | features/billing; invoice.service.ts; pricing.service.ts | Tháng lẻ/đổi khách/hủy thay thế TD-03/04 |
| GT-12/13 | FR-50..57; NFR-05/06 | features/chatbot, tool-registry, chat-orchestrator | Provider và bảo mật TD-06/08 |
| GT-14 | NFR-07..12 | frontend layouts, migrations, deploy | Thiết kế TD-09; đo hiệu năng TD-07; hosting TD-08 |

## 6. Kế hoạch quay lại các nội dung phụ thuộc

[Sổ theo dõi TD-01..10](../../tasks/theo-doi-cap-nhat-theo-tuan.md) là nguồn trạng thái chuẩn. Đến tuần 3 rà nhánh UC; tuần 4 cập nhật thiết kế; tuần 5 kiểm mockup/responsive; tuần 6 đối chiếu dữ liệu; tuần 7 hoàn thiện nghiệp vụ/AI; tuần 8 kiểm thử; tuần 9 nghiệm thu môi trường thật; tuần 10 đối chiếu báo cáo. Mỗi tuần phải kiểm tra lại những mục đến hạn từ tuần trước, ghi bằng chứng hoặc lý do còn mở.

## 7. Kết quả tuần 2

- Đã chốt giả định mô phỏng, đủ 42 FR có tiêu chí kiểm tra riêng và 12 NFR có cách nghiệm thu.
- Đã thống nhất bộ mã NFR với mô tả bài toán và dẫn chiếu trong đặc tả.
- Có sơ đồ tổng quát đúng 5 UC, tác nhân/quyền, đặc tả khái quát và bản chi tiết dự thảo để tiếp tục tuần 3.
- Đã sửa nhãn Đã giữ chỗ trên web; không thay trạng thái DB hoặc dữ liệu thực tế.
- Chưa đánh dấu các chức năng quyết toán, phân bổ tháng lẻ, hiệu năng/provider/hosting là hoàn thành. Chúng có mốc quay lại và tiêu chí đóng rõ ràng.
- Nguồn khảo sát thực địa vẫn chưa được xác minh. Mục tiêu tuần 2 về tài liệu đã được chuẩn bị, nghiệm thu toàn hệ thống thuộc các tuần sau.

## Cập nhật nối tiếp từ tuần 3

Ngày 10/12/2026 đã rà lại bản chi tiết 5 UC, bổ sung 36 ca kiểm tra và giới hạn triển khai tại TUAN_3_DAC_TA_USE_CASE.md. Phần mô tả tuần 3 là dự thảo ở trên phản ánh thời điểm bàn giao tuần 2; dùng hồ sơ tuần 3 và sổ TD cho trạng thái hiện hành. PI 2.1/2.2 tiếp tục tuần 4, PI 2.3 tuần 5.
