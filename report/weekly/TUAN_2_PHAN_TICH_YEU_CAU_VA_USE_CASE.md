# TUẦN 2: PHÂN TÍCH YÊU CẦU HỆ THỐNG (FR / NFR) & SƠ ĐỒ USE CASE

## Cập nhật từ tài liệu bổ sung ngày 10/12/2026

Đối chiếu với đề cương H01, kế hoạch thực hiện và tệp phản hồi được cung cấp. Tệp có 18 phản hồi, gồm 15 dòng gắn nhãn GIẢ LẬP và 3 dòng chưa xác minh nguồn. Dữ liệu dùng để xây dựng tình huống và tiêu chí kiểm tra. Phí nước được người dùng xác nhận là 15.000 đồng/phòng/tháng.

Chi tiết nguồn, số đếm, quyết định nghiệp vụ và ma trận PI nằm tại [Đối chiếu H01 và khảo sát](../DOI_CHIEU_H01_VA_KHAO_SAT.md). Quy tắc phí nước áp dụng cho cả phòng trong kỳ tháng.


> **Đề tài:** Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên
> **Sinh viên:** Nguyễn Văn Nghiệp — MSSV: `DTC235180135` — Lớp: `KTPM K22B`
> **Giảng viên hướng dẫn:** PGS.TS Nguyễn Văn Núi — Bộ môn Công nghệ phần mềm
> **Tham chiếu Đề cương H01:** Mục 6 & 7 (`PI 1.2` + phần Sơ đồ UC của `PI 1.3`), Mục 9 (`STT 2 — Tuần 2: Phân tích yêu cầu hệ thống`)
> **Thời gian thực hiện kế hoạch:** Tuần 2 (19/11/2026 → 25/11/2026)

---

## 1. Bảng Yêu cầu chức năng (Functional Requirements — PI 1.2)

### 1.1. Nhóm Tài khoản, Xác thực và Hệ thống

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-01` | Đăng ký tài khoản mới bằng Email / Số điện thoại và Mật khẩu (băm `bcrypt`). | Guest | Bắt buộc |
| `FR-02` | Đăng nhập, tự làm mới phiên (`Refresh Token Rotation`) và Đăng xuất (thu hồi token). | Tất cả | Bắt buộc |
| `FR-03` | Đổi mật khẩu và Quên mật khẩu qua email token có thời hạn. | Customer, Tenant, Admin | Bắt buộc |
| `FR-04` | Xem và cập nhật hồ sơ cá nhân (họ tên, SĐT, ảnh đại diện) và nhận diện cờ `isTenant`. | Customer, Tenant, Admin | Bắt buộc |
| `FR-05` | Quản trị danh sách tài khoản người dùng (tìm kiếm, lọc, khóa / mở khóa tài khoản). | Admin | Bắt buộc |
| `FR-06` | Quản lý thông tin chung Nhà trọ 826, cấu hình VietQR, cấu hình Chatbot & nhận thông báo sự kiện (`EventEmitter2`). | Admin, Customer, Tenant | Nên có |

### 1.2. UC1 — Quản lý phòng cho thuê

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-10` | Thêm/Sửa phòng (mã phòng, tên, tầng, diện tích, giá thuê, tiền cọc, sức chứa, mô tả) và gán tiện ích (điều hòa, nóng lạnh, gác xép, WC riêng, ban công…). | Admin | Bắt buộc |
| `FR-11` | Upload nhiều ảnh phòng (tự nén WebP bằng `sharp`), sắp xếp thứ tự và chọn ảnh đại diện (`thumbnail_url`). | Admin | Bắt buộc |
| `FR-12` | Cập nhật trạng thái phòng theo máy trạng thái (`available`, `reserved`, `occupied`, `maintenance`), chặn chuyển thẳng sang `occupied` nếu chưa có hợp đồng (`ROOM_004`). | Admin | Bắt buộc |
| `FR-13` | Ẩn/hiện phòng trên trang công khai và xóa mềm (chặn xóa phòng đã phát sinh hợp đồng theo `BR-03`). | Admin | Bắt buộc |
| `FR-14` | Xem danh sách phòng công khai (phân trang), tìm kiếm từ khóa, lọc đa tiêu chí (khoảng giá, diện tích, tiện ích, số người, tầng, trạng thái) đồng bộ URL. | Guest, Customer, Tenant | Bắt buộc |
| `FR-15` | Xem trang chi tiết phòng (gallery ảnh, tiện ích, bảng chi phí điện nước/dịch vụ, nút "Đăng ký thuê" chỉ hiện khi `available` theo `BR-01`, nút "Hỏi trợ lý AI"). | Guest, Customer, Tenant | Bắt buộc |

### 1.3. UC2 — Quản lý yêu cầu thuê phòng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-20` | Gửi yêu cầu thuê cho phòng đang Trống; chặn gửi trùng khi đã có yêu cầu đang mở cùng phòng (`BR-04`, mã lỗi `REQ_002`). | Customer | Bắt buộc |
| `FR-21` | Theo dõi danh sách/trạng thái yêu cầu cá nhân và hủy yêu cầu khi chưa duyệt. | Customer | Bắt buộc |
| `FR-22` | Xem và lọc danh sách yêu cầu thuê (theo trạng thái, phòng, ngày gửi). | Admin | Bắt buộc |
| `FR-23` | Xử lý yêu cầu: Hẹn xem phòng (`scheduled`), Duyệt (`approved`, tùy chọn chuyển phòng sang `reserved`), Từ chối (`rejected`, bắt buộc nhập lý do). | Admin | Bắt buộc |
| `FR-24` | Chuyển yêu cầu đã duyệt sang form lập hợp đồng (`contract-draft`, điền sẵn thông tin khách & phòng). | Admin | Bắt buộc |
| `FR-25` | Tự động gửi thông báo trong hệ thống khi có yêu cầu mới hoặc khi trạng thái yêu cầu thay đổi. | Customer, Admin | Nên có |

### 1.4. UC3 — Quản lý khách thuê và hợp đồng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-30` | Quản lý hồ sơ khách thuê phục vụ tạm trú: họ tên, ngày sinh, giới tính, số/ngày cấp/nơi cấp CCCD, quê quán, SĐT, nghề nghiệp, upload ảnh CCCD 2 mặt lưu bảo mật `private`. | Admin | Bắt buộc |
| `FR-31` | Tạo hồ sơ khách thuê trực tiếp (không cần tài khoản trước) và liên kết / gỡ liên kết với tài khoản `customer` về sau. | Admin | Bắt buộc |
| `FR-32` | Lập hợp đồng trong Transaction + khóa `pessimistic_write` dòng phòng (`BR-02`): người đại diện + người ở cùng `<= max_occupants` (`BR-05`), chỉ số đầu kỳ, dịch vụ đăng ký; tự động từ chối các yêu cầu mở khác của cùng phòng. | Admin | Bắt buộc |
| `FR-33` | Xuất / tải Hợp đồng PDF theo mẫu thực tế Nhà trọ 826. | Admin, Tenant | Bắt buộc |
| `FR-34` | Gia hạn hợp đồng và Thanh lý hợp đồng (chốt chỉ số cuối, khấu trừ/hoàn cọc theo `BR-06`, giải phóng phòng về `available`). | Admin | Bắt buộc |
| `FR-35` | Cảnh báo hợp đồng sắp hết hạn (mặc định ≤ 30 ngày) trên Dashboard và bằng Cron Job. | Admin | Nên có |
| `FR-36` | Khách thuê xem danh sách/chi tiết hợp đồng của chính mình (`/my/contracts`, truy cập chéo trả `404`) và tải file PDF. | Tenant | Bắt buộc |

### 1.5. UC4 — Quản lý điện nước, hóa đơn, thanh toán & Dashboard

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-40` | Cấu hình bảng giá điện (`đ/kWh`), nước (`15.000 đ/phòng/tháng`) lưu lịch sử theo ngày hiệu lực, và danh mục dịch vụ cố định (Wifi, rác, gửi xe, máy giặt). | Admin | Bắt buộc |
| `FR-41` | Nhập chỉ số điện hàng loạt theo kỳ `YYYY-MM` cho các phòng đang thuê; tự lấy chỉ số cũ, chặn `CS mới < CS cũ` (`MTR_001`). | Admin | Bắt buộc |
| `FR-42` | Tự động sinh hóa đơn tháng/quyết toán theo công thức chuẩn, hỗ trợ tháng lẻ ngày (`BR-09`), chặn trùng kỳ (`BR-07`), lưu **Snapshot đơn giá** (`BR-10`), cho phép thêm khoản phát sinh/giảm trừ khi ở trạng thái nháp. | Admin | Bắt buộc |
| `FR-43` | Phát hành hóa đơn (`unpaid`) và Hủy hóa đơn giữ vết (không sửa trực tiếp hóa đơn đã phát hành). | Admin | Bắt buộc |
| `FR-44` | Ghi nhận thanh toán nhiều đợt trong Transaction + khóa `invoices` (chặn trả vượt tổng nợ `BR-08`), đính kèm ảnh minh chứng `private`. | Admin | Bắt buộc |
| `FR-45` | Sinh tự động mã **VietQR** (NAPAS) hiển thị theo số tiền còn lại và nội dung chuyển khoản từng hóa đơn. | Tenant, Admin | Bắt buộc |
| `FR-46` | Theo dõi công nợ, tự đánh dấu `overdue` bằng Cron Job và xuất hóa đơn PDF. | Admin | Bắt buộc |
| `FR-47` | Khách thuê xem hóa đơn, chi tiết điện nước, mã VietQR và lịch sử thanh toán của chính mình (`/my/invoices`, chặn truy cập chéo `404`). | Tenant | Bắt buộc |
| `FR-48` | Dashboard quản trị: tỷ lệ lấp đầy, số phòng theo trạng thái, biểu đồ doanh thu theo tháng, công nợ quá hạn, hợp đồng sắp hết hạn, yêu cầu mới. | Admin | Bắt buộc |

### 1.6. UC5 — AI Chatbot tư vấn thuê phòng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-50` | Widget Chatbot nổi trên mọi trang (hỗ trợ Streaming SSE + `AbortController` và fallback REST), dùng được cho cả khách chưa đăng nhập. | Guest, Customer, Tenant | Bắt buộc |
| `FR-51` | Trả lời tự nhiên câu hỏi về giá phòng, phòng trống, tiện ích, điện nước, dịch vụ, nội quy, giờ đóng cổng, địa chỉ gần ICTU, thủ tục, tiền cọc. | Guest, Customer, Tenant | Bắt buộc |
| `FR-52` | Gọi Function Calling realtime (`search_rooms`, `get_room_detail`, `get_pricing`) gợi ý phòng trống phù hợp kèm **thẻ phòng có link** (`BR-11`). | Guest, Customer, Tenant | Bắt buộc |
| `FR-53` | Hướng dẫn gửi yêu cầu thuê qua form, tuyệt đối không tự xác nhận đặt phòng/đặt cọc (`BR-12`), chặn lộ thông tin cá nhân người khác (`BR-13`). | Hệ thống AI | Bắt buộc |
| `FR-54` | Lưu lịch sử hội thoại (`chat_sessions`, `chat_messages`) theo `sessionKey` (Guest) hoặc `userId` (đã đăng nhập). | Hệ thống | Nên có |
| `FR-55` | Quản trị kho kiến thức (`knowledge_base` — CRUD FAQ, nội quy) phục vụ truy xuất `ngram` RAG ngay lập tức. | Admin | Bắt buộc |
| `FR-56` | Xem nhật ký hội thoại, thống kê latency/token và gắn cờ các câu trả lời chưa tốt để cải thiện FAQ. | Admin | Bắt buộc |
| `FR-57` | Khách thuê đã đăng nhập hỏi về hóa đơn/hợp đồng của bản thân (`get_my_latest_invoice`, `get_my_contract`), chỉ nhận `userId` từ JWT. | Tenant | Nên có |

---

## 2. Bảng Yêu cầu phi chức năng (Non-Functional Requirements — PI 1.2)

*(Phân chia theo đúng 3 nhóm trọng tâm trong Đề cương H01: Bảo mật, Hiệu năng, Tính dễ sử dụng & Toàn vẹn/Triển khai)*

| Mã NFR | Nhóm | Yêu cầu chi tiết | Cách hiện thực trong hệ thống |
|---|---|---|---|
| `NFR-01` | **Bảo mật** | Mã hóa mật khẩu và quản lý phiên an toàn | Mật khẩu băm `bcrypt` (10 rounds); Access Token chỉ lưu RAM; Refresh Token lưu `httpOnly` Cookie + `sha256` DB + Rotation. |
| `NFR-02` | **Bảo mật** | Phân quyền RBAC và chống IDOR | Global `JwtAuthGuard`, `RolesGuard`, `TenantGuard`; `/my/*` trả `404` khi truy cập dữ liệu người khác. |
| `NFR-03` | **Bảo mật** | Chống tấn công web phổ biến & spam | Validate DTO (`class-validator` + Zod); chống SQLi (TypeORM parameterized); Helmet, CORS giới hạn domain; `ThrottlerGuard` rate limit. |
| `NFR-04` | **Bảo mật** | Bảo vệ tệp CCCD và chứng từ thanh toán | Lưu tại `UPLOAD_PRIVATE_DIR` ngoài static `/uploads`, cấp phát qua API xác thực và `<PrivateImage />` (Axios Blob). |
| `NFR-05` | **Bảo mật AI** | An toàn khóa API & Guardrail AI | `LLM_API_KEY` chỉ lưu ở backend `.env`; `BR-11`..`BR-13` chống bịa đặt, không tự chốt cọc, chặn câu bẫy PII, lọc prompt injection cơ bản. |
| `NFR-06` | **Hiệu năng** | Thời gian phản hồi hệ thống | Trang Public `< 2 giây`; API CRUD `< 500 ms`; AI Chatbot `< 10 giây` (trung bình ~138 ms ở kịch bản fallback DB, hỗ trợ SSE streaming). |
| `NFR-07` | **Hiệu năng** | Tối ưu dữ liệu và hình ảnh | Phân trang tất cả danh sách (`page`, `limit`); nén/resize ảnh sang WebP bằng `sharp`; đánh index các cột tìm kiếm & `ngram` FULLTEXT. |
| `NFR-08` | **Tính dễ sử dụng** | Giao diện đa thiết bị & Trải nghiệm | Responsive Mobile-first (`≥ 360px` đến Desktop `≥ 1280px`), tiếng Việt thống nhất, thao tác chính ≤ 3 bước, thông báo lỗi/trạng thái rõ ràng. |
| `NFR-09` | **Toàn vẹn dữ liệu** | An toàn giao dịch tài chính | Khóa ngoại, Unique key (`active_flag` STORED), SQL Transaction + `pessimistic_write` lock, Snapshot đơn giá hóa đơn (`BR-10`). |
| `NFR-10` | **Bảo trì & Triển khai** | Kiến trúc tách lớp & vận hành thật | TypeScript chặt chẽ (FE/BE), tài liệu Swagger `/api/docs` (tắt ở prod), Docker/Nginx, triển khai HTTPS ngoài localhost và script sao lưu CSDL. |

---

## 3. Sơ đồ Use Case tổng quát và Phân rã 5 Use Case chính *(Tuần 2 — PI 1.3)*

### 3.1. Sơ đồ Use Case tổng quát

![Hình 2.4: Sơ đồ Use Case tổng quát hệ thống Nhà trọ 826](../images/uc_1_tong_quat.png)

### 3.2. Sơ đồ phân rã chi tiết 5 Use Case chính

![Hình 2.5: Sơ đồ phân rã chi tiết 5 Use Case chính (UC1 - UC5)](../images/uc_2_phan_ra_5_uc.png)


## Tiêu chí kiểm tra bổ sung từ H01 và khảo sát

| Nhóm yêu cầu | Điều kiện và thao tác | Kết quả mong đợi |
|---|---|---|
| FR-01–05 | Đăng nhập theo vai trò và gọi API quản trị bằng phiên khách | API từ chối quyền quản trị của khách, giao diện cung cấp điều hướng tương ứng. |
| FR-10–15 | Lọc phòng theo giá, số người, tầng, diện tích, tiện ích và trạng thái | Các kết quả thỏa toàn bộ điều kiện. Chi tiết hiển thị ảnh, tiền cọc, phí nước theo phòng và dịch vụ. |
| FR-20–25 | Khách gửi yêu cầu, chủ trọ hẹn xem và duyệt | Yêu cầu liên kết đúng người và phòng, khách theo dõi được trạng thái, gửi trùng bị chặn. |
| FR-30–36 | Lập hợp đồng cho phòng và khách hợp lệ | Hợp đồng có giá, thời hạn, người ở, chỉ số điện. PDF giữ dấu tiếng Việt và đủ nội dung khi sang trang. |
| FR-40–48 | Phòng hai người, 40 kWh, giá thuê 1.500.000, wifi 100.000, rác 20.000/người | Tổng tháng 1.795.000 đồng. Thu 1.500.000 còn 295.000 đồng. Phí nước là 15.000 cho cả phòng. |
| FR-50–57 | Hỏi phòng dưới 2 triệu, có điều hòa, hai người | Công cụ tìm phòng nhận đủ điều kiện, thẻ phòng có liên kết chi tiết. AI đọc giá và tình trạng từ dữ liệu hiện hành. |
| NFR-01–05 | Gọi API bảo vệ khi chưa đăng nhập, hỏi thông tin khách khác | Từ chối truy cập và câu hỏi thông tin riêng. Ảnh CCCD truy cập qua API kiểm tra quyền. |
| NFR-06 | Hỏi giữ phòng tuần sau hoặc tổng sinh hoạt chưa có điện/dịch vụ | Yêu cầu xác nhận lịch với chủ trọ hoặc hỏi thêm dữ kiện để ước tính. |
| NFR-07–08 | Đo API bằng bộ dữ liệu và môi trường xác định | Ghi thời gian quan sát và phương pháp. Mục tiêu hiệu năng được đối chiếu riêng khi đo trên hosting. |
| NFR-09 | Mở trang ở 360 px và thao tác bằng bàn phím | Điều hướng, lọc, chat và form dùng được. Hộp thoại giữ focus, đóng bằng Escape. |
| NFR-10 | Lập hóa đơn lại cùng kỳ và tăng số người ở | Chặn trùng kỳ. Phí nước vẫn một khoản 15.000 đồng. |
| NFR-11–12 | Dựng client, API và migration theo tài liệu | Build thành công. Lần triển khai hosting mới cần kiểm tra riêng ngoài máy phát triển. |

PI 2.1, 2.2 và 2.3 được đối chiếu tại hồ sơ Tuần 4 và Tuần 5, theo đúng lịch ở mục 9 H01.
