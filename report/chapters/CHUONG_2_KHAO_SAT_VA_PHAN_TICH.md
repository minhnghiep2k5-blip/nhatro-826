# CHƯƠNG 2. KHẢO SÁT VÀ PHÂN TÍCH HỆ THỐNG

> **Phạm vi chương theo Mục 7 & Mục 8 Đề cương H01:** Bao phủ trọn vẹn chuẩn năng lực **CLO 1** gồm **PI 1.1** (Khảo sát, form mẫu, BPMN — Tuần 1), **PI 1.2** (Bảng yêu cầu chức năng & phi chức năng — Tuần 2) và **PI 1.3** (Sơ đồ Use Case & Đặc tả chi tiết 5 UC — Tuần 2 & 3).

---

## 2.1. Khảo sát hiện trạng và quy trình nghiệp vụ tại Nhà trọ 826 *(Tuần 1 — PI 1.1)*

### 2.1.1. Thông tin phòng và bảng giá trong khảo sát mô phỏng

Phần này sử dụng bộ dữ liệu mô phỏng nghiệp vụ Nhà trọ 826. Các biểu mẫu và sơ đồ dùng để phân tích quy trình. Bản khảo sát thực địa và bảng giá do chủ trọ xác nhận còn cần bổ sung.
- **Địa bàn theo H01:** Nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên.
- **Quy mô mô phỏng:** Khu nhà trọ 3 tầng gồm **10 phòng cho thuê khép kín** (`P101`–`P302`), diện tích từ `16,5 m²` đến `28,0 m²`, giá thuê `1.300.000 đ` – `2.900.000 đ/tháng`, tiền cọc bằng 01 tháng tiền phòng, sức chứa 1–3 người/phòng; sân để xe máy có mái che, camera 24/7, khóa vân tay, giờ đóng cổng `23:00`.

| Mã phòng | Tên / Đặc điểm phòng | Tầng | Diện tích (m²) | Giá thuê (VNĐ/tháng) | Tiền cọc (VNĐ) | Tối đa | Trạng thái mẫu |
|---|---|---:|---:|---:|---:|---:|---|
| `P101` | Phòng 101 - Tầng 1 khép kín | 1 | 18,0 | 1.500.000 | 1.500.000 | 2 | Đang thuê |
| `P102` | Phòng 102 - Tầng 1 thoáng mát | 1 | 20,0 | 1.700.000 | 1.700.000 | 2 | Đang thuê |
| `P103` | Phòng 103 - Có điều hòa | 1 | 20,0 | 1.900.000 | 1.900.000 | 2 | Trống |
| `P104` | Phòng 104 - Gần sân để xe | 1 | 16,5 | 1.300.000 | 1.300.000 | 1 | Bảo trì |
| `P201` | Phòng 201 - Có gác xép & điều hòa | 2 | 22,5 | 2.000.000 | 2.000.000 | 3 | Trống |
| `P202` | Phòng 202 - Ban công rộng | 2 | 24,0 | 2.200.000 | 2.200.000 | 3 | Đang thuê |
| `P203` | Phòng 203 - Đầy đủ nội thất | 2 | 25,0 | 2.500.000 | 2.500.000 | 3 | Đang thuê |
| `P204` | Phòng 204 - Có gác xép | 2 | 20,0 | 1.800.000 | 1.800.000 | 2 | Trống |
| `P301` | Phòng 301 - Tầng 3 yên tĩnh | 3 | 22,0 | 2.100.000 | 2.100.000 | 2 | Đang thuê |
| `P302` | Phòng 302 - Studio cao cấp | 3 | 28,0 | 2.900.000 | 2.900.000 | 3 | Đã cọc |

- **Đơn giá minh họa theo bộ dữ liệu mẫu:** Điện `3.500 đ/kWh` (chốt ngày 05 hằng tháng); Nước `15.000 đ/phòng/tháng`; Wifi `100.000 đ/phòng/tháng`; Vệ sinh/rác thải `20.000 đ/người/tháng`; Gửi xe máy `50.000 đ/xe/tháng`; Máy giặt chung `50.000 đ/người/tháng`.

### Dữ liệu phản hồi bổ sung

Tệp “Khảo sát nhu cầu thuê và quản lý phòng trọ – Nhà trọ 826 (Responses).xlsx” được bổ sung ngày 10/12/2026 có 18 dòng trả lời. Trong đó 15 dòng ghi rõ nhãn GIẢ LẬP, 3 dòng còn lại chưa được xác minh nguồn gốc. Nhóm giả lập cung cấp tình huống về tìm phòng, phí sinh hoạt, lịch xem, giữ phòng và tra cứu công nợ. Các kết quả đếm phản ánh nội dung tệp và cần được đối chiếu thêm khi kết luận về người thuê thực tế.

Trong câu hỏi ưu tiên chức năng, tệp có 5 lựa chọn tìm phòng trống, 4 lựa chọn tra cứu điện nước và thanh toán, 3 lựa chọn theo dõi khách thuê và hợp đồng, 3 lựa chọn theo dõi yêu cầu thuê và 3 lựa chọn hỏi đáp tư vấn. Website tổ chức chức năng tương ứng năm Use Case của H01. Khi chatbot thiếu thông tin, các phương án được chọn gồm thông báo và liên hệ chủ trọ (8), gợi ý phòng có thông tin (7), hỏi làm rõ nhu cầu (3).

Quy tắc phí nước được người thực hiện xác nhận trực tiếp là 15.000 đồng/phòng/tháng. Công thức trên hóa đơn và bộ ước tính chi phí sử dụng quy tắc này. Các nội dung giả lập về tính nước theo người được ghi nhận trong dữ liệu nguồn để truy vết.

### 2.1.2. Hạn chế của quy trình quản lý thủ công hiện tại (AS-IS)
1. **Thông tin phòng phân tán:** Đăng rải rác qua Facebook, Zalo, biển hiệu; khách phải gọi điện/đến tận nơi mới biết phòng còn hay đã cọc.
2. **Tư vấn lặp lại tốn thời gian:** Chủ trọ phải trả lời nhiều tin nhắn giống nhau về giá phòng, điện nước, tiền cọc, giờ đóng cổng, đường tới ICTU.
3. **Quản lý hợp đồng & tạm trú thủ công:** Hợp đồng bản giấy khó tra cứu ngày hết hạn; ảnh CCCD lưu rời rạc tiềm ẩn rủi ro lộ dữ liệu cá nhân.
4. **Dễ sai sót điện nước & công nợ:** Ghi sổ tay và tính bằng Excel dễ nhầm chỉ số cũ/mới, sai lệch tháng lẻ ngày hoặc khi đổi bảng giá điện nước.
5. **Thiếu thống kê điều hành:** Không có báo cáo tức thời về tỷ lệ lấp đầy, doanh thu theo tháng và danh sách phòng nợ quá hạn.

### 2.1.3. Biểu mẫu nghiệp vụ trong hồ sơ mô phỏng
*(Phiếu thông tin phòng cùng bốn biểu mẫu chuẩn hóa gồm: Hợp đồng thuê phòng trọ, Phiếu báo/Hóa đơn tiền phòng hằng tháng, Phiếu đăng ký/Yêu cầu thuê phòng, và Hồ sơ khách thuê khai báo tạm trú — được trình bày đầy đủ tại **Phụ lục 1** cuối quyển báo cáo và file hồ sơ Tuần 1 `TUAN_1_KHAO_SAT_VA_BPMN.md`.)*

Ví dụ xuyên suốt dùng phòng P101, hợp đồng MP-HĐ-01 và phiếu báo tháng 10/2026. Hai người sử dụng 40 kWh điện. Phí nước của cả phòng là 15.000 đồng/tháng. Cộng tiền thuê, wifi và vệ sinh, tổng phiếu là 1.795.000 đồng. Sau lần thu 1.500.000 đồng, số dư còn 295.000 đồng.

### 2.1.4. Sơ đồ quy trình nghiệp vụ chuẩn BPMN 2.0 và mô tả chi tiết

![Hình 2.1: Sơ đồ BPMN hiện trạng quản lý thủ công tại Nhà trọ 826 (AS-IS)](../images/bpmn_1_as_is_hien_trang.png)

**Mô tả quy trình AS-IS (Hình 2.1):** Khách tìm thông tin trên mạng xã hội/biển hiệu, gọi điện hoặc nhắn tin hỏi chủ trọ; chủ trọ trả lời lặp lại thủ công. Khi khách đồng ý thuê, hai bên viết tay hợp đồng giấy và lưu ảnh CCCD rời rạc. Hằng tháng chủ trọ đi ghi tay chỉ số điện vào sổ, nhập Excel tính tiền, phát phiếu giấy và đối chiếu thu tiền thủ công.

![Hình 2.2: Sơ đồ BPMN Tìm phòng, Tư vấn AI Chatbot và Tiếp nhận yêu cầu thuê (TO-BE)](../images/bpmn_2_tim_phong_yeu_cau_ai.png)

**Mô tả quy trình Tìm phòng, Tư vấn AI & Yêu cầu thuê — TO-BE (Hình 2.2):**
1. Khách truy cập Website Nhà trọ 826, có thể lọc phòng trực tiếp hoặc trò chuyện với AI Chatbot 24/7.
2. AI Chatbot áp dụng Guardrail bảo mật (`BR-13`), gọi công cụ truy vấn phòng trống/giá realtime từ MySQL (`BR-11`) kết hợp kho kiến thức FAQ/nội quy (`ngram` RAG) để tư vấn và hiển thị thẻ phòng phù hợp (không tự chốt cọc — `BR-12`).
3. Khách đăng nhập gửi Yêu cầu thuê phòng cho phòng `available` (`BR-01`); hệ thống chặn gửi trùng (`BR-04`), lưu trạng thái `pending` và thông báo Chủ trọ. Chủ trọ hẹn xem (`scheduled`), sau đó Duyệt (`approved`) hoặc Từ chối (`rejected` kèm lý do).

![Hình 2.3: Sơ đồ BPMN Hợp đồng, Chốt điện nước, Hóa đơn và Thanh toán VietQR (TO-BE)](../images/bpmn_3_hop_dong_hoa_don_vietqr.png)

**Mô tả quy trình Hợp đồng, Điện nước, Hóa đơn & VietQR — TO-BE (Hình 2.3):**
1. Chủ trọ tạo hồ sơ khách thuê (ảnh CCCD lưu vùng `private`) và lập hợp đồng trong SQL Transaction kèm khóa `pessimistic_write` dòng phòng (`BR-02`), kiểm tra sức chứa (`BR-05`), tự từ chối các yêu cầu mở khác và xuất Hợp đồng PDF.
2. Ngày 05 hằng tháng, Chủ trọ nhập chỉ số điện hàng loạt (`CS mới >= CS cũ`); hệ thống sinh hóa đơn lưu Snapshot đơn giá (`BR-10`), hỗ trợ tháng lẻ ngày (`BR-09`), chặn trùng kỳ (`BR-07`) và tạo mã **VietQR** tự động.
3. Khách thuê xem hóa đơn và quét VietQR thanh toán; Chủ trọ ghi nhận thanh toán nhiều đợt trong Transaction khóa `invoices` (`BR-08`). Cron Job tự cảnh báo hợp đồng sắp hết hạn (≤ 30 ngày) và đánh dấu hóa đơn quá hạn; khi trả phòng thực hiện thanh lý hoàn cọc (`BR-06`).

---

## 2.2. Phân tích yêu cầu hệ thống *(Tuần 2 — PI 1.2: Bảng Yêu cầu chức năng & Phi chức năng)*

### 2.2.1. Bảng Yêu cầu chức năng (Functional Requirements)

#### A. Nhóm Tài khoản, Xác thực và Hệ thống

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-01` | Đăng ký tài khoản mới bằng Email / Số điện thoại và Mật khẩu (băm `bcrypt`). | Guest | Bắt buộc |
| `FR-02` | Đăng nhập, tự làm mới phiên (`Refresh Token Rotation`) và Đăng xuất (thu hồi token). | Tất cả | Bắt buộc |
| `FR-03` | Đổi mật khẩu và Quên mật khẩu qua email token có thời hạn. | Customer, Tenant, Admin | Bắt buộc |
| `FR-04` | Xem và cập nhật hồ sơ cá nhân (họ tên, SĐT, ảnh đại diện) và nhận diện cờ `isTenant`. | Customer, Tenant, Admin | Bắt buộc |
| `FR-05` | Quản trị danh sách tài khoản người dùng (tìm kiếm, lọc, khóa / mở khóa tài khoản). | Admin | Bắt buộc |
| `FR-06` | Quản lý cấu hình Nhà trọ 826, thông số VietQR, Chatbot và nhận thông báo qua `EventEmitter2`. | Admin, Customer, Tenant | Nên có |

#### B. Nhóm UC1 — Quản lý phòng cho thuê

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-10` | Thêm/Sửa phòng (mã, tên, tầng, diện tích, giá thuê, tiền cọc, sức chứa, mô tả) và gán tiện ích. | Admin | Bắt buộc |
| `FR-11` | Upload nhiều ảnh phòng (tự nén WebP bằng `sharp`), sắp xếp thứ tự và chọn ảnh đại diện. | Admin | Bắt buộc |
| `FR-12` | Cập nhật trạng thái phòng (`available`, `reserved`, `occupied`, `maintenance`) theo máy trạng thái. | Admin | Bắt buộc |
| `FR-13` | Ẩn/hiện phòng trên trang công khai và xóa mềm (chặn xóa phòng đã có hợp đồng `BR-03`). | Admin | Bắt buộc |
| `FR-14` | Xem danh sách phòng công khai (phân trang), tìm kiếm từ khóa, lọc giá/diện tích/tiện ích/số người/trạng thái đồng bộ URL. | Guest, Customer, Tenant | Bắt buộc |
| `FR-15` | Xem chi tiết phòng (gallery ảnh, tiện ích, bảng chi phí, nút "Đăng ký thuê" khi `available` `BR-01`, nút "Hỏi trợ lý AI"). | Guest, Customer, Tenant | Bắt buộc |

#### C. Nhóm UC2 — Quản lý yêu cầu thuê phòng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-20` | Gửi yêu cầu thuê cho phòng trống; chặn gửi trùng khi đã có yêu cầu đang mở cùng phòng (`BR-04`). | Customer | Bắt buộc |
| `FR-21` | Xem trạng thái yêu cầu của bản thân và hủy yêu cầu khi chưa duyệt. | Customer | Bắt buộc |
| `FR-22` | Xem và lọc danh sách yêu cầu thuê (theo trạng thái, phòng, ngày gửi). | Admin | Bắt buộc |
| `FR-23` | Xử lý yêu cầu: Hẹn xem (`scheduled`), Duyệt (`approved`, tùy chọn giữ chỗ), Từ chối (`rejected`, bắt buộc lý do). | Admin | Bắt buộc |
| `FR-24` | Chuyển yêu cầu đã duyệt sang form lập hợp đồng (`contract-draft`, tự điền thông tin). | Admin | Bắt buộc |
| `FR-25` | Gửi thông báo trong hệ thống khi phát sinh yêu cầu mới hoặc khi thay đổi trạng thái yêu cầu. | Customer, Admin | Nên có |

#### D. Nhóm UC3 — Quản lý khách thuê và hợp đồng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-30` | Quản lý hồ sơ tạm trú khách thuê (CCCD, quê quán, SĐT, nghề nghiệp) và upload ảnh CCCD 2 mặt lưu `private`. | Admin | Bắt buộc |
| `FR-31` | Tạo hồ sơ khách thuê không cần tài khoản trước và liên kết / gỡ liên kết tài khoản `customer`. | Admin | Bắt buộc |
| `FR-32` | Lập hợp đồng trong Transaction + khóa `rooms` (`BR-02`): người ở `<= max_occupants` (`BR-05`), tự từ chối yêu cầu mở khác. | Admin | Bắt buộc |
| `FR-33` | Xuất / tải Hợp đồng PDF theo mẫu thực tế Nhà trọ 826. | Admin, Tenant | Bắt buộc |
| `FR-34` | Gia hạn hợp đồng và Thanh lý hợp đồng (chốt chỉ số cuối, khấu trừ/hoàn cọc `BR-06`, trả phòng về `available`). | Admin | Bắt buộc |
| `FR-35` | Cảnh báo hợp đồng sắp hết hạn (≤ 30 ngày) trên Dashboard và qua Cron Job. | Admin | Nên có |
| `FR-36` | Khách thuê xem chi tiết hợp đồng của mình (`/my/contracts`, chặn truy cập chéo `404`) và tải PDF. | Tenant | Bắt buộc |

#### E. Nhóm UC4 — Quản lý điện nước, hóa đơn, thanh toán & Dashboard

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-40` | Cấu hình lịch sử đơn giá điện, nước (15.000 đ/phòng/tháng) và danh mục dịch vụ cố định. | Admin | Bắt buộc |
| `FR-41` | Nhập chỉ số điện hàng loạt theo kỳ `YYYY-MM`; tự lấy chỉ số cũ, chặn `CS mới < CS cũ`. | Admin | Bắt buộc |
| `FR-42` | Sinh hóa đơn tháng/quyết toán theo công thức chuẩn + tháng lẻ ngày (`BR-09`), chặn trùng kỳ (`BR-07`), lưu Snapshot (`BR-10`). | Admin | Bắt buộc |
| `FR-43` | Phát hành hóa đơn (`unpaid`) và Hủy hóa đơn giữ vết; thêm khoản phát sinh/giảm trừ khi ở nháp. | Admin | Bắt buộc |
| `FR-44` | Ghi nhận thanh toán nhiều đợt trong Transaction + khóa `invoices` (`BR-08`), đính kèm ảnh minh chứng `private`. | Admin | Bắt buộc |
| `FR-45` | Sinh tự động mã **VietQR** (NAPAS) hiển thị số tiền còn lại và nội dung chuyển khoản từng hóa đơn. | Tenant, Admin | Bắt buộc |
| `FR-46` | Danh sách công nợ, Cron đánh dấu `overdue` khi quá hạn và xuất hóa đơn PDF. | Admin | Bắt buộc |
| `FR-47` | Khách thuê xem hóa đơn, chỉ số điện, mã VietQR và lịch sử thanh toán của mình (`/my/invoices`, chặn truy cập chéo `404`). | Tenant | Bắt buộc |
| `FR-48` | Dashboard quản trị: tỷ lệ lấp đầy, số phòng theo trạng thái, doanh thu theo tháng, công nợ quá hạn, HĐ sắp hết hạn. | Admin | Bắt buộc |

#### F. Nhóm UC5 — AI Chatbot tư vấn thuê phòng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên |
|---|---|---|---|
| `FR-50` | Widget Chatbot nổi trên mọi trang (hỗ trợ Streaming SSE + fallback REST), dùng được khi chưa đăng nhập. | Guest, Customer, Tenant | Bắt buộc |
| `FR-51` | Trả lời tự nhiên câu hỏi về giá phòng, phòng trống, tiện ích, điện nước, dịch vụ, nội quy, giờ giấc, vị trí gần ICTU, thủ tục, cọc. | Guest, Customer, Tenant | Bắt buộc |
| `FR-52` | Gọi Function Calling realtime gợi ý phòng trống phù hợp kèm **thẻ phòng có link** (`BR-11`). | Guest, Customer, Tenant | Bắt buộc |
| `FR-53` | Hướng dẫn đăng ký thuê qua form, không tự xác nhận đặt phòng (`BR-12`), chặn lộ PII người khác (`BR-13`). | Hệ thống AI | Bắt buộc |
| `FR-54` | Lưu lịch sử hội thoại theo phiên/user (`chat_sessions`, `chat_messages`). | Hệ thống | Nên có |
| `FR-55` | Quản trị kho kiến thức (`knowledge_base` — CRUD FAQ, nội quy) làm ngữ cảnh cho Chatbot. | Admin | Bắt buộc |
| `FR-56` | Xem log câu hỏi, thống kê latency/token và gắn cờ câu trả lời chưa tốt để cải thiện FAQ. | Admin | Bắt buộc |
| `FR-57` | Khách thuê đã đăng nhập hỏi về hóa đơn/hợp đồng của chính mình (`get_my_latest_invoice`, `get_my_contract`), lấy `userId` từ JWT. | Tenant | Nên có |

### 2.2.2. Bảng Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã NFR | Nhóm | Yêu cầu chi tiết | Cách hiện thực trong hệ thống |
|---|---|---|---|
| `NFR-01` | **Bảo mật** | Mã hóa mật khẩu và quản lý phiên | Mật khẩu băm `bcrypt`; Access Token lưu RAM; Refresh Token lưu `httpOnly` Cookie + `sha256` DB + Rotation. |
| `NFR-02` | **Bảo mật** | Phân quyền RBAC và chống IDOR | Global `JwtAuthGuard`, `RolesGuard`, `TenantGuard`; `/my/*` trả `404` khi truy cập bản ghi không thuộc sở hữu. |
| `NFR-03` | **Bảo mật** | An toàn đầu vào & chống spam | Validate DTO phía server (`class-validator` + Zod), ORM chống SQLi, Helmet, CORS, `ThrottlerGuard`. |
| `NFR-04` | **Bảo mật** | Bảo vệ tệp nhạy cảm (CCCD, minh chứng) | Lưu tại `UPLOAD_PRIVATE_DIR` ngoài `/uploads`, stream qua API có xác thực và `<PrivateImage />` (Axios Blob). |
| `NFR-05` | **Bảo mật AI** | An toàn API key & Guardrail AI | API key chỉ đặt ở backend `.env`; `BR-11`..`BR-13` chống bịa giá/phòng, chặn câu bẫy PII, lọc prompt injection cơ bản. |
| `NFR-06` | **Hiệu năng** | Thời gian phản hồi nhanh | Trang phòng `< 2s`; API CRUD `< 500ms`; AI Chatbot `< 10s` (hỗ trợ SSE streaming và Fallback DB nội bộ). |
| `NFR-07` | **Hiệu năng** | Tối ưu truy vấn & hình ảnh | Phân trang danh sách; nén WebP bằng `sharp`; đánh index tìm kiếm và `ngram` FULLTEXT cho kho kiến thức. |
| `NFR-08` | **Tính dễ sử dụng** | Giao diện Responsive & thân thiện | Mobile-first (`≥ 360px` đến Desktop), tiếng Việt thống nhất, thao tác chính ≤ 3 bước, thông báo rõ ràng. |
| `NFR-09` | **Toàn vẹn dữ liệu** | An toàn giao dịch & Snapshot tài chính | FK, `active_flag` STORED, SQL Transaction + `pessimistic_write` lock, Snapshot đơn giá hóa đơn (`BR-10`). |
| `NFR-10` | **Bảo trì & Triển khai** | Kiến trúc tách lớp & vận hành thật | TypeScript chặt chẽ, tài liệu Swagger `/api/docs`, Docker/Nginx, HTTPS ngoài localhost và script backup định kỳ. |

---

## 2.3. Sơ đồ Use Case tổng quát và Đặc tả Use Case *(Tuần 2 & 3 — PI 1.3)*

### 2.3.1. Sơ đồ Use Case tổng quát (5 Use Case chính và các Use Case hỗ trợ)

![Hình 2.4: Sơ đồ Use Case tổng quát hệ thống Quản lý và Tư vấn thuê phòng trọ Nhà trọ 826](../images/uc_1_tong_quat.png)

**Giải thích các tác nhân và quan hệ trong Sơ đồ Use Case tổng quát:**
- **Hệ thống phân cấp tác nhân người thuê (`Tenant → Customer → Guest`):** *Khách hàng (Customer)* kế thừa các quyền xem/lọc phòng và hỏi Chatbot của *Khách vãng lai (Guest)*; *Khách thuê (Tenant)* kế thừa *Customer* và bổ sung quyền xem hợp đồng, hóa đơn, VietQR của chính mình.
- **Chủ trọ / Quản trị (`Admin`):** Có quyền quản trị toàn diện cả 5 UC chính (`UC1`–`UC5`) và các UC hỗ trợ (`UC0` Tài khoản, `UC6` Thông báo/Cấu hình, `UC7` Thống kê Dashboard).
- **Tác nhân ngoài (`<<system>> Dịch vụ LLM API`):** Giao tiếp với `UC5` qua API bảo mật từ Backend để sinh câu trả lời ngôn ngữ tự nhiên dựa trên kết quả truy vấn DB thật.
- **Quan hệ phụ thuộc:** `UC2` (`<<include>>` `UC0` đăng nhập trước khi gửi yêu cầu); `UC3` (`<<extend>>` quy trình tạo hợp đồng từ yêu cầu đã duyệt của `UC2` và `<<include>>` `UC6` gửi thông báo); `UC4` (`<<include>>` `UC7` cập nhật doanh thu/công nợ lên Dashboard).

### 2.3.2. Sơ đồ phân rã chi tiết 5 Use Case chính

![Hình 2.5: Sơ đồ phân rã chi tiết 5 Use Case chính (UC1 - UC5)](../images/uc_2_phan_ra_5_uc.png)

### 2.3.3. Đặc tả chi tiết 5 Use Case chính và các Use Case hỗ trợ *(Tuần 3 — PI 1.3)*

#### A. Ma trận truy vết Use Case — Tác nhân — FR — Quy tắc nghiệp vụ

| Mã UC | Tên Use Case | Tác nhân tham gia | Nhóm FR | Quy tắc nghiệp vụ & NFR chính |
|---|---|---|---|---|
| **UC1** | Quản lý phòng cho thuê | `Guest`, `Customer`, `Tenant`, `Admin` | `FR-10` → `FR-15` | `BR-01`, `BR-03`, `NFR-06`, `NFR-07`, `NFR-08` |
| **UC2** | Quản lý yêu cầu thuê phòng | `Customer`, `Admin` | `FR-20` → `FR-25` | `BR-01`, `BR-04`, `NFR-02`, `NFR-03` |
| **UC3** | Quản lý khách thuê và hợp đồng | `Tenant`, `Admin` | `FR-30` → `FR-36` | `BR-02`, `BR-03`, `BR-05`, `BR-06`, `NFR-02`, `NFR-04`, `NFR-09` |
| **UC4** | Quản lý hóa đơn và thanh toán | `Tenant`, `Admin` | `FR-40` → `FR-48` | `BR-07`, `BR-08`, `BR-09`, `BR-10`, `NFR-02`, `NFR-04`, `NFR-09` |
| **UC5** | AI Chatbot tư vấn thuê phòng | `Guest`, `Customer`, `Tenant`, `Admin`, `LLM API` | `FR-50` → `FR-57` | `BR-11`, `BR-12`, `BR-13`, `NFR-03`, `NFR-05`, `NFR-06`, `NFR-07` |
| **UC0, UC6, UC7** | Tài khoản, Thông báo/Cấu hình, Dashboard *(Hỗ trợ)* | `Guest`, `Customer`, `Tenant`, `Admin` | `FR-01` → `FR-06`, `FR-48` | `NFR-01`, `NFR-02`, `NFR-06`, `NFR-10` |

#### B. Đặc tả UC1 — Quản lý phòng cho thuê

| Thuộc tính | Nội dung đặc tả chi tiết |
|---|---|
| **Mã & Tên UC** | **UC1 — Quản lý phòng cho thuê** |
| **Mô tả tóm tắt** | Cho phép Khách truy cập tìm kiếm, lọc đa tiêu chí và xem chi tiết phòng công khai; đồng thời cho phép Chủ trọ (`Admin`) thêm/sửa phòng, gán tiện ích, tải nhiều ảnh nén WebP, chuyển trạng thái, ẩn/hiện và xóa mềm phòng. |
| **Tác nhân** | Chính: `Guest`, `Customer`, `Tenant`, `Admin` — Phụ: Dịch vụ nén ảnh WebP (`sharp`). |
| **Tiền điều kiện** | - Khách xem phòng: Không yêu cầu đăng nhập (`Public`).<br>- Chủ trọ quản trị: Đã đăng nhập vai trò `admin` (`JwtAuthGuard` + `RolesGuard`). |
| **Hậu điều kiện** | - Thành công: Khách xem đúng phòng thỏa `is_visible = true` và `is_active = true`; thay đổi quản trị (thông tin, ảnh, tiện ích, trạng thái) lưu nhất quán trong MySQL.<br>- Thất bại: Dữ liệu không thay đổi, trả thông báo lỗi chuẩn. |
| **Luồng sự kiện chính (Main Flow)** | **A. Luồng Khách xem, tìm kiếm và lọc phòng:**<br>1. Khách truy cập `/` hoặc `/rooms`; hệ thống hiển thị danh sách phòng công khai có phân trang (mặc định ưu tiên phòng `available`).<br>2. Khách nhập từ khóa và chọn bộ lọc (giá, diện tích, tầng, số người, tiện ích, trạng thái) hoặc sắp xếp (`price`, `area`, `created_at`); hệ thống đồng bộ bộ lọc lên URL và cập nhật danh sách.<br>3. Khách chọn một phòng (`/rooms/:slug`); hệ thống hiển thị gallery ảnh, tiện ích, bảng đơn giá điện/nước/dịch vụ hiện hành, nút **"Đăng ký thuê"** (chỉ hiển thị khi phòng `available` theo `BR-01`) và nút **"Hỏi trợ lý AI"**. |
| **Luồng rẽ nhánh (Alternative Flows)** | **B. Luồng Chủ trọ quản trị phòng (`/admin/rooms`):**<br>- **B1 (Thêm/Sửa phòng):** Admin nhập mã phòng, tên, tầng, diện tích, giá thuê, tiền cọc, sức chứa tối đa, mô tả và danh sách tiện ích.<br>- **B2 (Upload & sắp xếp ảnh):** Admin tải tối đa 10 ảnh (`JPEG/PNG/WebP`, ≤ 5MB/ảnh); hệ thống nén WebP (rộng tối đa `1600px`) lưu tại `/uploads/rooms/...`, cho phép sắp xếp thứ tự và chọn ảnh đại diện.<br>- **B3 (Đổi trạng thái & Ẩn/Hiện):** Admin chuyển `available ↔ reserved` hoặc `available ↔ maintenance`, hoặc bật/tắt `is_visible`.<br>- **B4 (Xóa mềm):** Admin xóa phòng chưa từng có hợp đồng/hóa đơn (`is_active = false`, `BR-03`). |
| **Luồng ngoại lệ (Exception Flows)** | - `ROOM_001 (404)`: Phòng không tồn tại hoặc đã ẩn/xóa.<br>- `ROOM_002 (409)`: Trùng mã phòng khi tạo/cập nhật.<br>- `ROOM_004 (400)`: Admin cố đổi trực tiếp trạng thái sang `occupied` khi chưa có hợp đồng.<br>- `ROOM_005 (400)`: Không cho xóa phòng đã phát sinh hợp đồng/hóa đơn (`BR-03`). |
| **Quy tắc & NFR** | `BR-01`, `BR-03`; `NFR-06` (`< 2s`), `NFR-07` (phân trang, WebP), `NFR-08` (Responsive). |

#### C. Đặc tả UC2 — Quản lý yêu cầu thuê phòng

| Thuộc tính | Nội dung đặc tả chi tiết |
|---|---|
| **Mã & Tên UC** | **UC2 — Quản lý yêu cầu thuê phòng** |
| **Mô tả tóm tắt** | Cho phép Khách hàng (`Customer`) gửi yêu cầu thuê phòng Trống, theo dõi trạng thái và hủy yêu cầu; cho phép Chủ trọ (`Admin`) hẹn xem phòng, duyệt, từ chối kèm lý do hoặc chuyển thành hợp đồng. |
| **Tác nhân** | Chính: `Customer`, `Admin` — Phụ: Hệ thống thông báo nội bộ (`UC6 — EventEmitter2`). |
| **Tiền điều kiện** | Khách hàng đã đăng nhập (`<<include>> UC0`); phòng mục tiêu đang ở trạng thái `available` (`BR-01`); Chủ trọ đăng nhập vai trò `admin`. |
| **Hậu điều kiện** | - Thành công: Yêu cầu chuyển trạng thái hợp lệ (`pending → scheduled → approved → converted` hoặc `rejected`/`cancelled`), thông báo được gửi cho bên liên quan.<br>- Thất bại: Không tạo hoặc không đổi trạng thái yêu cầu. |
| **Luồng sự kiện chính (Main Flow)** | 1. Khách hàng bấm **"Đăng ký thuê"** tại trang chi tiết phòng `available`.<br>2. Hệ thống mở form (tự điền họ tên, SĐT nếu có); khách nhập ngày dự kiến vào ở (`>= hôm nay`), số người ở, thời hạn thuê (≥ 6 tháng), lịch hẹn xem phòng (tùy chọn), ghi chú và bấm **Gửi yêu cầu**.<br>3. Hệ thống kiểm tra phòng `available`, `occupants <= max_occupants`, chưa có yêu cầu mở cùng phòng (`BR-04`), lưu trạng thái `pending` và thông báo cho Chủ trọ.<br>4. Chủ trọ xem yêu cầu tại `/admin/rental-requests`, chọn **Hẹn xem phòng** (`scheduled`, nhập thời gian hẹn).<br>5. Chủ trọ chọn **Duyệt yêu cầu** (`approved`, tùy chọn chuyển phòng sang `reserved` giữ chỗ); hệ thống thông báo cho Khách.<br>6. Chủ trọ bấm **"Tạo hợp đồng từ yêu cầu"** để nạp dữ liệu sang `UC3`; khi hợp đồng lưu thành công, yêu cầu chuyển `converted`. |
| **Luồng rẽ nhánh (Alternative Flows)** | - **A1 (Khách hủy yêu cầu):** Ở trạng thái `pending` hoặc `scheduled`, Khách vào `/my/rental-requests` bấm **Hủy yêu cầu** (`cancelled`).<br>- **A2 (Chủ trọ từ chối):** Ở trạng thái `pending`/`scheduled`/`approved`, Chủ trọ bấm **Từ chối** và nhập lý do bắt buộc (`rejected`), hệ thống thông báo kèm lý do cho Khách.<br>- **A3 (Từ chối tự động):** Khi một yêu cầu được chuyển thành hợp đồng (`UC3`), mọi yêu cầu mở khác của cùng phòng tự động chuyển `rejected` với lý do `"Phòng đã có người thuê"`. |
| **Luồng ngoại lệ (Exception Flows)** | - `ROOM_003 (400)`: Phòng không còn ở trạng thái `available`.<br>- `REQ_002 (409)`: Khách đã có yêu cầu đang mở cho cùng phòng (`BR-04`).<br>- `REQ_004 (400)`: Số người ở vượt `max_occupants`.<br>- `REQ_003 (400)` / `REQ_005 (400)`: Chuyển trạng thái không hợp lệ hoặc từ chối nhưng thiếu lý do. |
| **Quy tắc & NFR** | `BR-01`, `BR-04`; `NFR-02` (ownership check), `NFR-03` (validate input). |

#### D. Đặc tả UC3 — Quản lý khách thuê và hợp đồng

| Thuộc tính | Nội dung đặc tả chi tiết |
|---|---|
| **Mã & Tên UC** | **UC3 — Quản lý khách thuê và hợp đồng** |
| **Mô tả tóm tắt** | Quản lý hồ sơ tạm trú khách thuê (CCCD 2 mặt bảo mật private), liên kết tài khoản web, lập hợp đồng mới (trực tiếp hoặc từ yêu cầu duyệt), xuất hợp đồng PDF chuẩn Nhà trọ 826, gia hạn, thanh lý quyết toán cọc và cảnh báo sắp hết hạn; Khách thuê xem và tải PDF hợp đồng của mình. |
| **Tác nhân** | Chính: `Admin`, `Tenant` — Phụ: Dịch vụ PDF (`pdf.service.ts`), Kho lưu trữ Private, Cron Job hết hạn, Thông báo (`UC6`). |
| **Tiền điều kiện** | Chủ trọ đăng nhập `admin`; phòng lập hợp đồng ở trạng thái `available` hoặc `reserved` và chưa có hợp đồng `active`; Khách thuê đăng nhập có liên kết hồ sơ `tenants` (`TenantGuard`). |
| **Hậu điều kiện** | - Lập HĐ thành công: HĐ ở trạng thái `active`, phòng chuyển `occupied`, lưu snapshot `monthly_rent`, từ chối các yêu cầu mở khác.<br>- Thanh lý thành công: HĐ chuyển `terminated`/`ended`, ghi chỉ số cuối (tùy chọn sinh hóa đơn quyết toán), giải phóng phòng về `available`. |
| **Luồng sự kiện chính (Main Flow)** | 1. Chủ trọ tạo/cập nhật hồ sơ khách thuê (`/admin/tenants`): thông tin cá nhân, số/ngày cấp/nơi cấp CCCD, quê quán, ảnh CCCD 2 mặt lưu vào `UPLOAD_PRIVATE_DIR`, và liên kết với tài khoản `customer` (nếu có).<br>2. Chủ trọ mở **Lập hợp đồng** trực tiếp hoặc chuyển tiếp từ `UC2` (`<<extend>>`, prefill thông tin).<br>3. Chủ trọ chọn phòng, chọn 01 người đại diện và người ở cùng, nhập ngày bắt đầu/kết thúc, giá thuê chốt, tiền cọc, ngày chốt điện nước, chỉ số đầu kỳ, dịch vụ đăng ký và điều khoản.<br>4. Backend mở SQL Transaction + khóa `pessimistic_write` dòng `rooms` (`BR-02`), kiểm tra không trùng hợp đồng `active`, kiểm tra `occupants <= max_occupants` (`BR-05`), lưu hợp đồng `active`, chuyển phòng sang `occupied`, cập nhật yêu cầu thuê sang `converted` và gửi thông báo.<br>5. Chủ trọ hoặc Khách thuê (`/my/contracts`) xem chi tiết và bấm **Tải hợp đồng PDF**. |
| **Luồng rẽ nhánh (Alternative Flows)** | - **A1 (Gia hạn hợp đồng):** Tạo hợp đồng kỳ mới nối tiếp và chuyển hợp đồng cũ sang `ended`.<br>- **A2 (Thanh lý hợp đồng):** Chủ trọ nhập ngày thanh lý, chỉ số điện cuối kỳ, tiền khấu trừ/hoàn cọc (`BR-06`) và tùy chọn tạo hóa đơn quyết toán (`settlement`); hệ thống thực thi trong 1 Transaction và trả phòng về `available`.<br>- **A3 (Cảnh báo hết hạn & Ảnh CCCD private):** Cron Job cảnh báo hợp đồng còn `<= 30 ngày` lên Dashboard; ảnh CCCD chỉ hiển thị qua API stream có xác thực (`<PrivateImage />`). |
| **Luồng ngoại lệ (Exception Flows)** | - `CON_002 (409)` / `ROOM_003 (400)`: Phòng đã có hợp đồng `active` hoặc không khả dụng (`BR-02`).<br>- `CON_003 (400)` / `CON_004 (400)` / `CON_006 (400)`: Ngày kết thúc `<=` ngày bắt đầu, số người đại diện `!= 1`, hoặc vượt quá `max_occupants` (`BR-05`).<br>- `TEN_002 (409)` / `MTR_001 (400)`: Trùng số CCCD hoặc chỉ số cuối khi thanh lý nhỏ hơn kỳ trước.<br>- `404 Not Found`: Khách thuê truy cập chéo hợp đồng của người khác. |
| **Quy tắc & NFR** | `BR-02`, `BR-03`, `BR-05`, `BR-06`; `NFR-02`, `NFR-04` (private CCCD), `NFR-09` (Transaction + Lock). |

#### E. Đặc tả UC4 — Quản lý hóa đơn và thanh toán

| Thuộc tính | Nội dung đặc tả chi tiết |
|---|---|
| **Mã & Tên UC** | **UC4 — Quản lý hóa đơn và thanh toán** |
| **Mô tả tóm tắt** | Cấu hình lịch sử đơn giá điện/nước và dịch vụ cố định, nhập chỉ số điện hàng loạt hằng tháng, tự sinh hóa đơn (hỗ trợ tháng lẻ ngày và lưu snapshot đơn giá), phát hành kèm mã VietQR, ghi nhận thanh toán nhiều đợt, quản lý công nợ quá hạn và cập nhật Dashboard (`UC7`); Khách thuê xem chỉ số, hóa đơn, VietQR và tải PDF. |
| **Tác nhân** | Chính: `Admin`, `Tenant` — Phụ: VietQR NAPAS 247, Dịch vụ PDF, Cron Job quá hạn, Dashboard (`<<include>> UC7`). |
| **Tiền điều kiện** | Chủ trọ đăng nhập `admin`, đã cấu hình đơn giá hiệu lực và có hợp đồng `active`; Khách thuê đăng nhập quyền `Tenant`. |
| **Hậu điều kiện** | - Thành công: Chỉ số điện hợp lệ được lưu; mỗi hợp đồng chỉ có tối đa 01 hóa đơn tiền phòng/kỳ (`BR-07`) với đơn giá snapshot (`BR-10`); thanh toán cập nhật đúng `paid_amount`, trạng thái và KPI Dashboard.<br>- Thất bại: Ngăn chặn trả vượt nợ (`BR-08`) hoặc trùng kỳ, đảm bảo toàn vẹn tài chính. |
| **Luồng sự kiện chính (Main Flow)** | 1. Chủ trọ cấu hình đơn giá điện (`đ/kWh`), nước (`15.000 đ/phòng/tháng`) theo ngày hiệu lực và danh mục dịch vụ cố định (`/admin/pricing`).<br>2. Ngày 05 hằng tháng, Chủ trọ mở **Nhập chỉ số hàng loạt** (`/admin/meter-readings?period=YYYY-MM`), nhập chỉ số mới cho các phòng đang thuê (hệ thống nạp sẵn chỉ số cũ và kiểm tra `CS mới >= CS cũ`).<br>3. Chủ trọ bấm **Sinh hóa đơn tháng**; hệ thống tính tiền phòng (theo ngày nếu tháng lẻ `BR-09`), tiền điện, nước, dịch vụ, lưu **Snapshot đơn giá** vào `invoice_items` (`BR-10`) ở trạng thái `draft`.<br>4. Chủ trọ kiểm tra/thêm khoản phát sinh hoặc giảm trừ trên bản nháp, rồi bấm **Phát hành** (`draft → unpaid`) và gửi thông báo cho Khách thuê.<br>5. Khách thuê vào `/my/invoices` xem chi tiết điện nước, tải PDF và quét mã **VietQR** (tự điền số tiền còn lại & nội dung CK).<br>6. Chủ trọ bấm **Ghi nhận thanh toán** (tiền mặt/chuyển khoản + ảnh minh chứng `private`); Backend khóa dòng `invoices` trong Transaction (`BR-08`), cộng dồn `paid_amount`, đổi trạng thái `partially_paid`/`paid` và cập nhật Dashboard (`<<include>> UC7`). |
| **Luồng rẽ nhánh (Alternative Flows)** | - **A1 (Thanh toán nhiều đợt):** Hóa đơn chuyển `partially_paid`, mã VietQR tự động cập nhật theo số tiền `remainingAmount` còn thiếu.<br>- **A2 (Hủy hóa đơn & Xóa thanh toán nhầm):** Hóa đơn đã phát hành chỉ được phép **Hủy** (nhập lý do, giữ vết `cancelled`) để lập lại; xóa thanh toán nhập nhầm tự tính lại `paid_amount`.<br>- **A3 (Cron Job quá hạn):** Lúc `00:05` hằng ngày, hệ thống chuyển hóa đơn quá `due_date` chưa thanh toán đủ sang `overdue` và đưa vào báo cáo công nợ. |
| **Luồng ngoại lệ (Exception Flows)** | - `MTR_001 (400)` / `MTR_002 (409)`: Chỉ số mới nhỏ hơn chỉ số cũ hoặc chỉ số đã bị khóa do hóa đơn phát hành.<br>- `INV_002 (409)` / `INV_003 (400)` / `INV_006 (400)`: Trùng hóa đơn cùng kỳ (`BR-07`), thiếu chỉ số điện hoặc thiếu đơn giá hiệu lực.<br>- `INV_004 (400)` / `PAY_001 (400)` / `PAY_002 (400)`: Sửa hóa đơn không ở trạng thái `draft`; số tiền nộp vượt số nợ còn lại (`BR-08`); thanh toán hóa đơn `draft`/`paid`/`cancelled`.<br>- `404 Not Found`: Khách thuê truy cập chéo hóa đơn của người khác. |
| **Quy tắc & NFR** | `BR-07`, `BR-08`, `BR-09`, `BR-10`; `NFR-02`, `NFR-04`, `NFR-09` (Transaction + Snapshot). |

#### F. Đặc tả UC5 — AI Chatbot tư vấn thuê phòng

| Thuộc tính | Nội dung đặc tả chi tiết |
|---|---|
| **Mã & Tên UC** | **UC5 — AI Chatbot tư vấn thuê phòng** |
| **Mô tả tóm tắt** | Cung cấp Widget chat nổi 24/7 trên mọi trang web (hỗ trợ cả Guest và user đăng nhập) để hỏi đáp tự nhiên, gợi ý phòng trống realtime kèm thẻ phòng có link dựa trên Function Calling + RAG `knowledge_base`; hỗ trợ Tenant tra cứu hóa đơn/hợp đồng của chính mình và Admin quản trị FAQ/log hội thoại. |
| **Tác nhân** | Chính: `Guest`, `Customer`, `Tenant`, `Admin` — Phụ: Dịch vụ `LLM API` (`Gemini`/`OpenAI` — `<<system>>`), `knowledge_base` (`ngram` FULLTEXT), 7 Chatbot Tools truy vấn MySQL. |
| **Tiền điều kiện** | Người dùng mở Widget Chatbot trên website; tra cứu hóa đơn/hợp đồng cá nhân yêu cầu đã đăng nhập tài khoản `Tenant` có JWT hợp lệ; Backend cấu hình sẵn `LLM_API_KEY` (hoặc chế độ Fallback DB grounded) và `knowledge_base`. |
| **Hậu điều kiện** | - Thành công: Người dùng nhận câu trả lời chính xác theo dữ liệu DB/KB tại thời điểm hỏi (kèm thẻ phòng gợi ý), lưu lịch sử & metadata (`functionCalls`, `suggestedRoomIds`, `latency`, `tokens`).<br>- Ngoài phạm vi / Lỗi: Không bịa đặt, không lộ PII người khác, trả lời "chưa có thông tin" hoặc fallback kèm SĐT/Zalo Chủ trọ (`0912345678`). |
| **Luồng sự kiện chính (Main Flow)** | 1. Người dùng mở **Widget Chatbot AI** (hoặc bấm "Hỏi trợ lý AI" trên trang chi tiết phòng); hệ thống khởi tạo/khôi phục phiên (`sessionKey` với Guest hoặc `user_id` với user đã đăng nhập) và hiển thị câu hỏi gợi ý.<br>2. Người dùng nhập câu hỏi tiếng Việt (1–1000 ký tự) và gửi (`POST /chat/messages/stream` SSE hoặc fallback REST).<br>3. Backend kiểm tra rate limit (`10 tin/phút/session`, `100 tin/ngày/IP`), nạp 10 tin nhắn gần nhất, kiểm tra **Guardrail đầu vào** (chống lộ PII `BR-13` và prompt injection cơ bản).<br>4. Backend gửi `system_prompt` + lịch sử + danh sách **Function Calling Tools** tới LLM API; khi LLM gọi tool (`search_rooms`, `get_room_detail`, `get_pricing`, `search_knowledge`, `get_house_info`), Backend truy vấn realtime từ MySQL (`BR-11`) và trả dữ liệu cho LLM tổng hợp.<br>5. Hệ thống lưu hội thoại vào `chat_messages` và stream câu trả lời kèm danh sách `suggestedRooms` dạng **thẻ phòng có link** tới trang chi tiết / đăng ký thuê (không tự chốt đặt phòng — `BR-12`). |
| **Luồng rẽ nhánh (Alternative Flows)** | - **A1 (Tra cứu cá nhân của Tenant):** Với `Tenant` đã đăng nhập, khi hỏi về hóa đơn/hợp đồng bản thân, Backend gọi `get_my_latest_invoice` / `get_my_contract` dùng `userId` lấy từ **JWT** (không bao giờ nhận `userId` từ LLM).<br>- **A2 (Chặn câu bẫy PII & Ngoài phạm vi):** Nếu hỏi SĐT/CCCD khách ở phòng khác hoặc chủ đề ngoài nhà trọ, hệ thống từ chối lịch sự (`BR-13`) và gợi ý liên hệ Chủ trọ.<br>- **A3 (Fallback DB grounded):** Khi LLM API lỗi/timeout (`15s`), bộ xử lý fallback truy vấn trực tiếp DB/KB hoặc trả thông tin liên hệ Chủ trọ.<br>- **A4 (Quản trị KB & Log):** Chủ trọ vào `/admin/knowledge-base` cập nhật FAQ/nội quy (áp dụng ngay cho `ngram` RAG) và vào `/admin/chat-logs` xem log, **gắn cờ (`is_flagged`)** câu trả lời chưa tốt. |
| **Luồng ngoại lệ (Exception Flows)** | - `CHAT_001 (404)`: Phiên chat không tồn tại hoặc không thuộc quyền sở hữu.<br>- `CHAT_002 (429)` / `SYS_004 (429)`: Vượt giới hạn số tin nhắn/phút hoặc ngày.<br>- `CHAT_003 (400)`: Tin nhắn rỗng hoặc vượt quá `1000` ký tự.<br>- `CHAT_004 (503)`: LLM API gián đoạn khi không có fallback phù hợp → hiển thị câu hướng dẫn liên hệ Chủ trọ (`0912345678`). |
| **Quy tắc & NFR** | `BR-11`, `BR-12`, `BR-13`; `NFR-03`, `NFR-05` (bảo mật API key & Guardrail), `NFR-06` (`< 10s`, SSE), `NFR-07` (`ngram` FULLTEXT). |

#### G. Tóm tắt các Use Case hỗ trợ (`UC0`, `UC6`, `UC7`)

| Mã & Tên UC | Tác nhân | Chức năng cốt lõi |
|---|---|---|
| **UC0 — Đăng ký, Đăng nhập & Tài khoản** | `Guest`, `Customer`, `Tenant`, `Admin` | Đăng ký (`bcrypt`), Đăng nhập cấp Access Token (RAM) + Refresh Token (`httpOnly` cookie + `sha256` Rotation), Quên/Đổi mật khẩu, Cập nhật hồ sơ, Admin khóa/mở khóa tài khoản (`FR-01`..`FR-05`). |
| **UC6 — Thông báo & Cấu hình Nhà trọ** | `Customer`, `Tenant`, `Admin` | Event-driven notification (`EventEmitter2`) khi thay đổi yêu cầu thuê, hợp đồng, hóa đơn, thanh toán; quản lý thông báo chưa đọc và cấu hình chung Nhà trọ 826 (`FR-06`, `FR-25`). |
| **UC7 — Thống kê & Dashboard quản trị** | `Admin` | Tổng hợp tức thời số phòng theo trạng thái, tỷ lệ lấp đầy, doanh thu tháng (`payments.paid_at`), công nợ quá hạn, hợp đồng sắp hết hạn, yêu cầu mới và log AI gắn cờ (`FR-48`). |
