# CHƯƠNG 2. KHẢO SÁT VÀ PHÂN TÍCH HỆ THỐNG

> **Phạm vi chương theo Mục 7 & Mục 8 Đề cương H01:** Bao phủ trọn vẹn chuẩn năng lực **CLO 1** gồm **PI 1.1** (Khảo sát, form mẫu, BPMN — Tuần 1), **PI 1.2** (Bảng yêu cầu chức năng & phi chức năng — Tuần 2) và **PI 1.3** (Sơ đồ Use Case & Đặc tả chi tiết 5 UC — Tuần 2 & 3).

---

## 2.1. Khảo sát hiện trạng và quy trình nghiệp vụ tại Nhà trọ 826 *(Tuần 1 — PI 1.1)*

### 2.1.1. Thông tin phòng và bảng giá trong khảo sát mô phỏng

Phần này sử dụng bộ dữ liệu mô phỏng nghiệp vụ Nhà trọ 826. Các biểu mẫu và sơ đồ dùng để phân tích quy trình. Bản khảo sát thực địa và bảng giá do chủ trọ xác nhận còn cần bổ sung.
- **Địa bàn theo H01:** Nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên.
- **Quy mô mô phỏng:** Khu nhà trọ 3 tầng gồm **10 phòng cho thuê khép kín** (`P101`–`P302`), diện tích từ `16,5 m²` đến `28,0 m²`, giá thuê `1.300.000 đ` – `2.900.000 đ/tháng`, tiền cọc bằng 01 tháng tiền phòng, sức chứa 1–3 người/phòng. Các tiện ích chung và nội quy chưa được xác minh tại cơ sở.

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
| `P302` | Phòng 302 - Studio cao cấp | 3 | 28,0 | 2.900.000 | 2.900.000 | 3 | Đã giữ chỗ |

- **Đơn giá minh họa theo bộ dữ liệu mẫu:** Điện `3.500 đ/kWh` (chốt ngày 05 hằng tháng); Nước `15.000 đ/phòng/tháng`; Wifi `100.000 đ/phòng/tháng`; Vệ sinh/rác thải `20.000 đ/người/tháng`; Gửi xe máy `50.000 đ/xe/tháng`; Máy giặt chung `50.000 đ/người/tháng`.

### Dữ liệu phản hồi bổ sung

Tệp “Khảo sát nhu cầu thuê và quản lý phòng trọ – Nhà trọ 826 (Responses).xlsx” được bổ sung ngày 10/12/2026 có 18 dòng trả lời. Trong đó 15 dòng ghi rõ nhãn GIẢ LẬP, 3 dòng còn lại chưa được xác minh nguồn gốc. Nhóm giả lập cung cấp tình huống về tìm phòng, phí sinh hoạt, lịch xem, giữ phòng và tra cứu công nợ. Các kết quả đếm phản ánh nội dung tệp và cần được đối chiếu thêm khi kết luận về người thuê thực tế.

Trong câu hỏi ưu tiên chức năng, tệp có 5 lựa chọn tìm phòng trống, 4 lựa chọn tra cứu điện nước và thanh toán, 3 lựa chọn theo dõi khách thuê và hợp đồng, 3 lựa chọn theo dõi yêu cầu thuê và 3 lựa chọn hỏi đáp tư vấn. Website tổ chức chức năng tương ứng năm Use Case của H01. Khi chatbot thiếu thông tin, các phương án được chọn gồm thông báo và liên hệ chủ trọ (8), gợi ý phòng có thông tin (7), hỏi làm rõ nhu cầu (3).

Quy tắc phí nước được người thực hiện xác nhận trực tiếp là 15.000 đồng/phòng/tháng. Công thức trên hóa đơn và bộ ước tính chi phí sử dụng quy tắc này. Các nội dung giả lập về tính nước theo người được ghi nhận trong dữ liệu nguồn để truy vết.

### 2.1.2. Hạn chế của quy trình thủ công trong mô hình AS-IS

Các nhận định dưới đây là giả thuyết phân tích từ H01 và hồ sơ mô phỏng, cần chủ trọ đối chiếu trước khi kết luận về hiện trạng thực địa.
1. **Thông tin phòng phân tán:** Đăng rải rác qua Facebook, Zalo, biển hiệu; khách phải gọi điện/đến tận nơi mới biết phòng còn hay đã cọc.
2. **Tư vấn lặp lại tốn thời gian:** Chủ trọ phải trả lời nhiều tin nhắn giống nhau về giá phòng, điện nước, tiền cọc, giờ đóng cổng, đường tới ICTU.
3. **Quản lý hợp đồng & tạm trú thủ công:** Hợp đồng bản giấy khó tra cứu ngày hết hạn; ảnh CCCD lưu rời rạc tiềm ẩn rủi ro lộ dữ liệu cá nhân.
4. **Dễ sai sót điện nước & công nợ:** Ghi sổ tay và tính bằng Excel dễ nhầm chỉ số cũ/mới, sai lệch tháng lẻ ngày hoặc khi đổi bảng giá điện nước.
5. **Thiếu thống kê điều hành:** Không có báo cáo tức thời về tỷ lệ lấp đầy, doanh thu theo tháng và danh sách phòng nợ quá hạn.

### 2.1.3. Biểu mẫu nghiệp vụ trong hồ sơ mô phỏng
*(Phiếu thông tin phòng cùng bốn biểu mẫu chuẩn hóa gồm: Hợp đồng thuê phòng trọ, Phiếu báo/Hóa đơn tiền phòng hằng tháng, Phiếu đăng ký/Yêu cầu thuê phòng, và Hồ sơ khách thuê khai báo tạm trú — được trình bày đầy đủ tại **Phụ lục 1** cuối quyển báo cáo và file hồ sơ Tuần 1 `TUAN_1_KHAO_SAT_VA_BPMN.md`.)*

Ví dụ xuyên suốt dùng phòng P101, hợp đồng MP-HĐ-01 và phiếu báo tháng 10/2026. Hai người sử dụng 40 kWh điện. Phí nước của cả phòng là 15.000 đồng/tháng. Cộng tiền thuê, wifi và vệ sinh, tổng phiếu là 1.795.000 đồng. Sau lần thu 1.500.000 đồng, số dư còn 295.000 đồng.

### 2.1.4. Sơ đồ quy trình nghiệp vụ và mô tả chi tiết

Sơ đồ AS-IS là mô hình giả định dùng một pool, hai lane và luồng tuần tự nét liền. Sơ đồ TO-BE trình bày phương án đề xuất. Phiếu KS-BB-01, nguồn KS-01 đến KS-05 và ngoại lệ AS01–AS08 được ghi trong hồ sơ tuần 1. Khoảng 12–18/11 là lịch kế hoạch; cập nhật bổ sung diễn ra ngày 10/12/2026.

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

Phỏng vấn mô phỏng PV-MP-01 ngày 10/12/2026 chốt GT-01..14 để phân tích yêu cầu. Vai chủ trọ do AI mô phỏng theo yêu cầu người dùng, không phải xác nhận thực địa. Quy tắc và phụ thuộc được theo dõi tại tasks/theo-doi-cap-nhat-theo-tuan.md; tuần 3–9 phải quay lại các TD đến hạn.

## 2.2. Bảng Yêu cầu chức năng (Functional Requirements — PI 1.2)

### 2.2.1. Nhóm Tài khoản, Xác thực và Hệ thống

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-01` | Đăng ký tài khoản bằng email, họ tên và mật khẩu; số điện thoại là thông tin liên hệ tùy chọn. | Guest | Bắt buộc | Email hợp lệ tạo tài khoản; trùng email hoặc mật khẩu không đạt bị từ chối, không trả mật khẩu trong phản hồi. |
| `FR-02` | Đăng nhập, tự làm mới phiên (`Refresh Token Rotation`) và Đăng xuất (thu hồi token). | Tất cả | Bắt buộc | Đăng nhập đúng tạo phiên; sai thông tin bị từ chối; đăng xuất vô hiệu refresh token đã dùng. |
| `FR-03` | Đổi mật khẩu và Quên mật khẩu qua email token có thời hạn. | Customer, Tenant, Admin | Bắt buộc | Mật khẩu cũ sai không đổi được; token reset hết hạn/đã dùng không dùng lại. SMTP thật kiểm ở TD-08. |
| `FR-04` | Xem và cập nhật hồ sơ cá nhân (họ tên, SĐT, ảnh đại diện) và nhận diện cờ `isTenant`. | Customer, Tenant, Admin | Bắt buộc | Người dùng chỉ cập nhật hồ sơ của mình; trường sai định dạng bị báo lỗi. |
| `FR-05` | Quản trị danh sách tài khoản người dùng (tìm kiếm, lọc, khóa / mở khóa tài khoản). | Admin | Bắt buộc | Customer gọi API quản trị tài khoản bị từ chối; admin lọc và khóa đúng tài khoản. |
| `FR-06` | Quản lý thông tin chung Nhà trọ 826, cấu hình VietQR, cấu hình Chatbot & nhận thông báo sự kiện (`EventEmitter2`). | Admin, Customer, Tenant | Nên có | Chỉ admin sửa cấu hình; API công khai chỉ trả trường được phép, không trả khóa AI. |

### 2.2.2. UC1 — Quản lý phòng cho thuê

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-10` | Thêm/Sửa phòng (mã phòng, tên, tầng, diện tích, giá thuê, tiền cọc, sức chứa, mô tả) và gán tiện ích (điều hòa, nóng lạnh, gác xép, WC riêng, ban công…). | Admin | Bắt buộc | Mã phòng không trùng, diện tích/giá/sức chứa hợp lệ; tiện ích theo danh mục đã gán. |
| `FR-11` | Upload nhiều ảnh phòng (tự nén WebP bằng `sharp`), sắp xếp thứ tự và chọn ảnh đại diện (`thumbnail_url`). | Admin | Bắt buộc | Ảnh hợp lệ hiển thị đúng phòng; tệp sai loại/quá giới hạn bị từ chối; ảnh đại diện đúng lựa chọn. |
| `FR-12` | Cập nhật trạng thái phòng theo máy trạng thái (`available`, `reserved`, `occupied`, `maintenance`), chặn chuyển thẳng sang `occupied` nếu chưa có hợp đồng (`ROOM_004`). | Admin | Bắt buộc | reserved không xác nhận đã thu cọc; chuyển occupied phải qua hợp đồng hợp lệ. |
| `FR-13` | Ẩn/hiện phòng trên trang công khai và xóa mềm (chặn xóa phòng đã phát sinh hợp đồng theo `BR-03`). | Admin | Bắt buộc | Phòng ẩn không xuất hiện công khai; phòng có lịch sử hợp đồng không bị xóa mất dữ liệu. |
| `FR-14` | Xem danh sách phòng công khai (phân trang), tìm kiếm từ khóa, lọc đa tiêu chí (khoảng giá, diện tích, tiện ích, số người, tầng, trạng thái) đồng bộ URL. | Guest, Customer, Tenant | Bắt buộc | Mọi kết quả thỏa đồng thời giá, tầng, diện tích, tiện ích và sức chứa; URL giữ bộ lọc. |
| `FR-15` | Xem trang chi tiết phòng (gallery ảnh, tiện ích, bảng chi phí điện nước/dịch vụ, nút "Đăng ký thuê" chỉ hiện khi `available` theo `BR-01`, nút "Hỏi trợ lý AI"). | Guest, Customer, Tenant | Bắt buộc | Chi tiết khớp API; phòng không available không gửi yêu cầu; nước hiện 15.000 đồng/phòng/tháng. |

### 2.2.3. UC2 — Quản lý yêu cầu thuê phòng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-20` | Gửi yêu cầu thuê cho phòng đang Trống; chặn gửi trùng khi đã có yêu cầu đang mở cùng phòng (`BR-04`, mã lỗi `REQ_002`). | Customer | Bắt buộc | Tài khoản đăng nhập gửi cho phòng trống; trùng yêu cầu mở/phòng hoặc vượt sức chứa bị chặn. |
| `FR-21` | Theo dõi danh sách/trạng thái yêu cầu cá nhân và hủy yêu cầu khi chưa duyệt. | Customer | Bắt buộc | Customer chỉ xem/hủy yêu cầu của mình; hủy được pending/scheduled, không hủy approved/converted. |
| `FR-22` | Xem và lọc danh sách yêu cầu thuê (theo trạng thái, phòng, ngày gửi). | Admin | Bắt buộc | Bộ lọc trả đúng trạng thái/phòng/ngày; tài khoản không phải admin bị chặn. |
| `FR-23` | Xử lý yêu cầu: Hẹn xem phòng (`scheduled`), Duyệt (`approved`, tùy chọn chuyển phòng sang `reserved`), Từ chối (`rejected`, bắt buộc nhập lý do). | Admin | Bắt buộc | Hẹn xem lưu lịch; từ chối cần lý do; duyệt không tự lập hợp đồng hoặc tự xác nhận tiền cọc. |
| `FR-24` | Chuyển yêu cầu đã duyệt sang form lập hợp đồng (`contract-draft`, điền sẵn thông tin khách & phòng). | Admin | Bắt buộc | Chỉ yêu cầu approved được điền sẵn; xem bản nháp không tự tạo hợp đồng. |
| `FR-25` | Tự động gửi thông báo trong hệ thống khi có yêu cầu mới hoặc khi trạng thái yêu cầu thay đổi. | Customer, Admin | Nên có | Thông báo đến đúng bên, liên kết đúng yêu cầu; không lộ yêu cầu người khác. |

### 2.2.4. UC3 — Quản lý khách thuê và hợp đồng

| Mã FR | Mô tả yêu cầu chức năng | Tác nhân | Ưu tiên | Tiêu chí kiểm tra |
|---|---|---|---|---|
| `FR-30` | Quản lý hồ sơ khách thuê phục vụ tạm trú: họ tên, ngày sinh, giới tính, số/ngày cấp/nơi cấp CCCD, quê quán, SĐT, nghề nghiệp, upload ảnh CCCD 2 mặt lưu bảo mật `private`. | Admin | Bắt buộc | Hồ sơ khách và CCCD chỉ người có quyền đọc; công khai ảnh CCCD bị từ chối. |
| `FR-31` | Tạo hồ sơ khách thuê trực tiếp (không cần tài khoản trước) và liên kết / gỡ liên kết với tài khoản `customer` về sau. | Admin | Bắt buộc | Tạo hồ sơ không có tài khoản được; liên kết account không tạo hai hồ sơ trùng quan hệ. |
| `FR-32` | Lập hợp đồng trong Transaction + khóa `pessimistic_write` dòng phòng (`BR-02`): người đại diện + người ở cùng `<= max_occupants` (`BR-05`), chỉ số đầu kỳ, dịch vụ đăng ký; tự động từ chối các yêu cầu mở khác của cùng phòng. | Admin | Bắt buộc | Phòng tối đa một hợp đồng active; vượt sức chứa hoặc ngày không hợp lệ không ghi dở dữ liệu. |
| `FR-33` | Xuất/tải hợp đồng PDF theo mẫu hệ thống, nội dung và điều khoản lấy từ hợp đồng; chưa coi là mẫu thực địa được xác nhận. | Admin, Tenant | Bắt buộc | PDF tiếng Việt có đúng giá/ngày/người; nhiều trang không mất nội dung; đọc chéo bị chặn. |
| `FR-34` | Gia hạn giữ lịch sử hợp đồng, thanh lý sau đối soát nợ và ghi hoàn cọc, giải phóng phòng; quy trình quyết toán cuối kỳ theo TD-02/03. | Admin | Bắt buộc | Gia hạn giữ bản cũ; thanh lý không bỏ qua nợ. TD-02/03 kiểm ngày nối tiếp, điện và quyết toán. |
| `FR-35` | Cảnh báo hợp đồng sắp hết hạn (mặc định ≤ 30 ngày) trên Dashboard và bằng Cron Job. | Admin | Nên có | Hợp đồng trong ngưỡng cảnh báo được liệt kê đúng; không nhận nhầm hợp đồng đã thanh lý. |
| `FR-36` | Khách thuê xem danh sách/chi tiết hợp đồng của chính mình (`/my/contracts`, truy cập chéo trả `404`) và tải file PDF. | Tenant | Bắt buộc | Tenant chỉ nhận hợp đồng liên quan mình; ID của khách khác không được trả dữ liệu. |

### 2.2.5. UC4 — Quản lý điện nước, hóa đơn, thanh toán & Dashboard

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

### 2.2.6. UC5 — AI Chatbot tư vấn thuê phòng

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

## 2.2.7. Yêu cầu phi chức năng theo PI 1.2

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

## 2.3. PI 1.3 và sơ đồ 5 Use Case

### 2.3.1. Tác nhân và ranh giới

| Tác nhân | Quyền nghiệp vụ |
|---|---|
| Guest | Xem phòng công khai và tư vấn AI, đăng ký tài khoản |
| Customer | Quyền công khai, gửi/theo dõi/hủy yêu cầu của mình |
| Tenant | Customer có hồ sơ/hợp đồng thỏa điều kiện, xem hợp đồng/hóa đơn của mình |
| Admin | Quản lý phòng, yêu cầu, khách/hợp đồng, hóa đơn/thu tiền, tri thức/log AI |
| Dịch vụ LLM | Tác nhân hệ thống ngoài hỗ trợ UC5; không tự truy cập DB hoặc quyết định giữ phòng |

Tenant là khả năng theo dữ liệu, không phải role thứ ba trong DB. Các chức năng tài khoản, thông báo và dashboard là hỗ trợ cho 5 UC, không nâng số UC chính của H01 thành 8. Sơ đồ tổng quát không dùng include/extend để mô tả thứ tự làm việc; đăng nhập là tiền điều kiện khi cần quyền. Tạo hợp đồng có thể trực tiếp hoặc từ yêu cầu đã duyệt.

![Sơ đồ tổng quát đúng 5 Use Case H01](../images/uc_1_tong_quat.png)

### 2.3.2. Đặc tả khái quát đã chốt ở tuần 2

| UC | Tác nhân, đầu vào và tiền điều kiện | Luồng chính và hậu điều kiện | Nhánh thay thế/ngoại lệ | FR |
|---|---|---|---|---|
| UC1 Quản lý phòng cho thuê | Guest/Customer/Tenant xem; Admin quản lý; tiêu chí tìm hoặc thông tin phòng | Nhập tiêu chí → đọc phòng công khai → xem chi tiết; Admin cập nhật hợp lệ → danh sách phản ánh dữ liệu | Không có phòng phù hợp báo rỗng; phòng ẩn không công khai; không xóa mất lịch sử | FR-10..15 |
| UC2 Quản lý yêu cầu thuê phòng | Customer đã đăng nhập, phòng available; Admin có quyền xử lý | Gửi → pending → hẹn/duyệt/từ chối → theo dõi; approved có thể điền sang UC3 | Trùng yêu cầu/vượt sức chứa/phòng vừa hết bị chặn; khách hủy pending/scheduled; giữ chỗ không đồng nghĩa thu cọc | FR-20..25 |
| UC3 Quản lý khách thuê và hợp đồng | Admin có phòng phù hợp, khách, ngày, giá, cọc và dịch vụ; Tenant chỉ xem phần của mình | Kiểm tra → lưu hợp đồng active và người ở → phòng occupied → xuất PDF; gia hạn giữ lịch sử | Lập trực tiếp không cần UC2; active trùng/ngày sai/vượt sức chứa bị chặn; thanh lý và quyết toán cần TD-02/03 | FR-30..36 |
| UC4 Quản lý hóa đơn và thanh toán | Admin có hợp đồng/kỳ/chỉ số/giá; Tenant có quyền xem | Ghi điện → tính nháp → kiểm tra/phát hành → khách xem/trả → admin đối soát ghi thu → cập nhật số dư | Chỉ số giảm/sinh trùng/thu vượt bị chặn; trả nhiều lần; hủy/thay thế/quyết toán theo TD-03/04 | FR-40..48 |
| UC5 AI Chatbot tư vấn thuê phòng | Câu hỏi và dữ liệu được phép; JWT nếu hỏi thông tin của mình | Nhận nhu cầu → truy xuất phòng/giá/tri thức → trả lời/thẻ phòng → dẫn gửi yêu cầu | Thiếu dữ kiện hỏi thêm; không có thông tin nói rõ; LLM lỗi dùng phương án dự phòng có căn cứ; không hứa giữ phòng/lộ PII | FR-50..57 |

Đặc tả chi tiết 5 UC và 36 ca kiểm tra đã cập nhật ở tuần 3, trình bày tại mục 2.3.4. Phần yêu cầu đã mô tả được phân biệt với phần triển khai và kiểm thử còn mở.

### 2.3.3. Quan hệ với thiết kế

PI 2.1/2.2 được rà ở tuần 4, PI 2.3 ở tuần 5. Sơ đồ phân rã chức năng chi tiết là tài liệu hỗ trợ, không dùng các quan hệ include/extend để suy ra trình tự hay thay thế đặc tả UC.

![Phân nhóm chức năng theo năm UC](../images/uc_2_phan_ra_5_uc.png)



> Đặc tả dưới đây được rà ở tuần 3. TD-02..04 và TD-11 theo dõi phần triển khai chưa hoàn thiện; không coi mô tả mục tiêu là nghiệm thu tính năng.

### 2.3.4. Đặc tả chi tiết và ca kiểm tra tuần 3

Cập nhật 10/12/2026 theo hồ sơ tuần 3. Các nhánh chưa triển khai được ghi rõ, không coi đặc tả là kết quả kiểm thử. Mã UNIT/UI/CHỜ phân biệt bằng chứng và công việc tiếp tục.

#### 2.3.4.1. UC1 Quản lý phòng cho thuê

**Mục tiêu và kích hoạt:** khách tìm phòng hoặc Admin cập nhật nguồn phòng. Đầu vào gồm tiêu chí tìm kiếm; phía quản trị gồm mã, tên, tầng, diện tích, giá, cọc, sức chứa, tiện ích và ảnh.

**Tiền điều kiện:** xem công khai không cần đăng nhập; thay đổi phòng cần Admin. Phòng công khai phải isActive và isVisible. **Hậu điều kiện:** khách nhận danh sách/chi tiết đúng bộ lọc; thao tác quản trị hợp lệ được lưu; thao tác bị từ chối không làm thay đổi phòng.

**Luồng chính**

- UC1-M01: Khách mở /rooms, chọn khoảng giá, diện tích, tầng, số người, tiện ích và trạng thái.
- UC1-M02: Client gửi GET /rooms; server áp dụng đồng thời điều kiện, phân trang và trả kết quả công khai.
- UC1-M03: Khách mở /rooms/:slug; GET /rooms/:slug trả thông số, ảnh, tiện ích và trạng thái.
- UC1-M04: Khách xem giá điện, nước và dịch vụ từ GET /pricing. Chỉ phòng available được gửi yêu cầu thuê; chuyển UC2 khi khách chọn đăng ký.

**Nhánh thay thế**

- UC1-A01 tại M02: Không có phòng phù hợp → danh sách rỗng, gợi ý chỉnh bộ lọc; không tự nới tiêu chí.
- UC1-A02 thay M01: Admin mở /admin/rooms, tạo/sửa phòng, gán tiện ích; API POST /admin/rooms hoặc PATCH /admin/rooms/:id.
- UC1-A03 sau A02: Tải ảnh qua POST /admin/rooms/:id/images, chọn ảnh đại diện và thứ tự. Controller nhận tối đa 10 tệp mỗi yêu cầu; kiểu/kích thước theo cấu hình storage. Không tuyên bố có thao tác kéo thả nếu chưa kiểm giao diện.
- UC1-A04 sau A02: available → reserved/maintenance; reserved → available; maintenance → available. occupied chỉ đổi qua nghiệp vụ hợp đồng. reserved nghĩa là giữ chỗ, chưa chứng minh thu cọc.
- UC1-A05 sau A02: Ẩn phòng khỏi danh sách công khai hoặc xóa mềm phòng chưa có lịch sử được bảo vệ.

**Ngoại lệ**

- UC1-E01 tại M03: Phòng không tồn tại/ẩn → ROOM_001, HTTP 404.
- UC1-E02 tại A02: Mã phòng trùng → ROOM_002, HTTP 409; input sai → lỗi validation 400.
- UC1-E03 tại A04: Chuyển trực tiếp sang occupied → ROOM_004, HTTP 400.
- UC1-E04 tại A05: Có lịch sử hợp đồng/hóa đơn → ROOM_005, HTTP 400.

**Hiện trạng:** có API, UI và unit test chuyển trạng thái/xóa phòng; kiểm tra responsive công khai đạt trong phạm vi ghi ở mục 9. Dữ liệu tiện ích demo cần đối chiếu TD-05. Bảo vệ cả API ảnh, upload lớn và truy cập trái quyền tiếp tục TD-06.

#### 2.3.4.2. UC2 Quản lý yêu cầu thuê phòng

**Mục tiêu và kích hoạt:** khách đăng ký phòng; Admin tiếp nhận và chuẩn bị hợp đồng. Đầu vào: roomId, họ tên, số điện thoại, ngày vào ở, số người, thời hạn dự kiến, lịch xem và ghi chú.

**Tiền điều kiện:** khách đăng nhập; khi gửi, phòng active, visible và available. Quản trị cần Admin. **Hậu điều kiện:** yêu cầu được lưu/chuyển trạng thái hợp lệ, thông báo được phát; duyệt không tự tạo hợp đồng hoặc ghi nhận cọc. Lỗi kiểm tra trước khi ghi không thay đổi yêu cầu.

**Luồng chính**

- UC2-M01: Khách mở form từ chi tiết phòng, nhập thông tin, gửi POST /rental-requests.
- UC2-M02: Server kiểm phòng, sức chứa và yêu cầu mở trùng khách/phòng; lưu pending và phát thông báo cho Admin.
- UC2-M03: Khách theo dõi tại /my/requests; Admin xem tại /admin/requests.
- UC2-M04: Admin hẹn xem bằng PATCH /admin/rental-requests/:id/schedule; trạng thái scheduled.
- UC2-M05: Admin duyệt bằng PATCH /admin/rental-requests/:id/approve. Server đọc lại phòng hiện hành, chặn occupied/maintenance hoặc phòng đã xóa. available/reserved được duyệt; tùy chọn giữ chỗ chỉ chuyển available sang reserved.
- UC2-M06: Yêu cầu approved có thể lấy bản điền sẵn bằng GET /admin/rental-requests/:id/contract-draft, chuyển sang UC3. Chỉ khi lưu hợp đồng thành công mới converted.

**Nhánh thay thế**

- UC2-A01 tại M04: Duyệt trực tiếp từ pending không bắt buộc hẹn xem; scheduled được hẹn lại.
- UC2-A02 tại M03: Khách hủy yêu cầu của mình khi pending/scheduled → cancelled.
- UC2-A03 tại M04/M05: Admin từ chối pending/scheduled/approved, bắt buộc lý do → rejected. Hiện không tự giải phóng reserved; Admin đối chiếu rồi đổi phòng về available nếu phù hợp.
- UC2-A04 tại M06: Không lập hợp đồng, giữ approved để trao đổi; không tự coi phòng đã có người thuê.

**Ngoại lệ**

- UC2-E01 tại M02: Phòng không cho thuê → ROOM_003 (400); sức chứa vượt → REQ_004 (400); trùng yêu cầu mở → REQ_002 (409).
- UC2-E02 tại M03/A02: Không tồn tại hoặc tài khoản khác → REQ_001 (404), không tiết lộ dữ liệu.
- UC2-E03 tại M04/M05/A02: Trạng thái không cho phép → REQ_003 (400); thiếu lý do từ chối → REQ_005 (400).
- UC2-E04 tại M05: Phòng đã occupied/maintenance → ROOM_003 (400); đã xóa → ROOM_001 (404). Không lưu approved, không gửi thông báo thành công.
- UC2-E05 tại M06: Chưa approved → CON_007 (400).

**Hiện trạng:** E04 đã sửa và kiểm thử trong tuần này. Bảy ca bổ sung kiểm trạng thái mới nhất, phòng đã xóa, duyệt hợp lệ, quyền đọc và cấm khách hủy approved. Chưa khẳng định chống tranh chấp đồng thời: duyệt/giữ chỗ chưa cùng transaction; hai khách gửi đồng thời cần kiểm tra ràng buộc. Chưa có liên kết chủ sở hữu giữ chỗ. DTO ngày kiểm định dạng nhưng chưa chặn mọi ngày trong quá khứ. Ghi TD-11 để thiết kế và kiểm thử tiếp.

#### 2.3.4.3. UC3 Quản lý khách thuê và hợp đồng

**Mục tiêu và kích hoạt:** Admin lập hợp đồng trực tiếp hoặc từ UC2; khách xem hồ sơ của mình. Đầu vào: phòng, người đại diện/người ở, thời hạn, giá thuê, cọc, chỉ số bàn giao, dịch vụ; rentalRequestId tùy chọn.

**Tiền điều kiện:** Admin đã xác thực; phòng phù hợp available/reserved, chưa có hợp đồng active; khách tồn tại, đúng một người đại diện, số người không vượt sức chứa, ngày kết thúc sau ngày bắt đầu. **Hậu điều kiện:** lưu hợp đồng và quan hệ người ở/dịch vụ trong transaction, phòng occupied; lỗi trong transaction rollback. Không áp đặt tối thiểu sáu tháng; tiền cọc theo thỏa thuận, ghi riêng tiền thuê.

**Luồng chính**

- UC3-M01: Admin tạo/kiểm tra hồ sơ tại /admin/tenants; tài liệu CCCD ở kho riêng tư.
- UC3-M02: Admin mở form /admin/contracts, nhập hoặc nhận bản điền sẵn từ yêu cầu approved.
- UC3-M03: POST /admin/contracts kiểm dữ liệu, khóa phòng và kiểm tra hợp đồng active trong transaction.
- UC3-M04: Lưu hợp đồng, người đại diện/người ở và dịch vụ; đổi phòng occupied. Nếu có yêu cầu nguồn, chuyển converted theo nghiệp vụ tạo hợp đồng.
- UC3-M05: Admin tải PDF; khách mở /my/contracts và chỉ đọc/tải hợp đồng mình tham gia.

**Nhánh thay thế**

- UC3-A01 tại M02: Lập trực tiếp, không cần rentalRequestId.
- UC3-A02 sau M04: Gia hạn lưu liên kết parentContractId và giữ lịch sử. Mục tiêu là ngày liên tiếp, điện bàn giao đúng và không tính hai lần; triển khai hiện tại chưa đạt trọn yêu cầu này, xem TD-02.
- UC3-A03 sau M04: Trả phòng cần đối chiếu nợ, điện cuối, quyết toán và hoàn cọc. Endpoint terminate hiện chặn nợ rồi đổi trạng thái/phòng; chưa tự tạo hóa đơn quyết toán, xem TD-03.

**Ngoại lệ**

- UC3-E01 tại M03: Ngày sai → CON_003 (400); không đúng một đại diện → CON_004 (400); vượt sức chứa → CON_006 (400).
- UC3-E02 tại M03: Đã có hợp đồng active → CON_002; request chưa approved → CON_007. Kiểm lại trước khi ghi trong transaction.
- UC3-E03 tại M05: Không tham gia hợp đồng → CON_001 (404); không trả PDF hoặc dữ liệu của người khác.
- UC3-E04 tại A02/A03: Hợp đồng không active → CON_005; còn hóa đơn unpaid/partially_paid/overdue khi thanh lý → CON_008 (400).

**Hiện trạng:** đã có tạo hợp đồng, PDF, quyền đọc và các kiểm tra đầu vào. Gia hạn hiện dùng ngày kết thúc cũ làm ngày bắt đầu mới, kết thúc hợp đồng cũ ngay và sao chép chỉ số điện ban đầu; cần thiết kế lại thời điểm hiệu lực và chỉ số bàn giao. Không coi endpoint terminate là bằng chứng đã có quyết toán. Unit test PDF kiểm header tệp, không thay thế kiểm nội dung và bố cục.

#### 2.3.4.4. UC4 Quản lý hóa đơn và thanh toán

**Mục tiêu và kích hoạt:** Admin chốt kỳ và ghi nhận khoản tiền đã nhận; Tenant xem công nợ. Đầu vào: kỳ YYYY-MM, chỉ số điện, bảng giá, dịch vụ đăng ký, khoản điều chỉnh, ngày hạn trả và từng lần thu.

**Tiền điều kiện:** Admin có quyền; hợp đồng và giá phù hợp, có chỉ số kỳ; khách chỉ đọc hóa đơn thuộc hợp đồng mình tham gia, không thấy draft/cancelled. **Hậu điều kiện:** hóa đơn lưu snapshot; mỗi hợp đồng/kỳ/loại chỉ một hóa đơn không hủy; tiền thu không vượt nợ. Lỗi thanh toán rollback trong transaction.

**Luồng chính**

- UC4-M01: Admin cấu hình đơn giá và dịch vụ; chốt kỳ tại /admin/meter-readings. Ngày 05 và hạn năm ngày là cấu hình ví dụ.
- UC4-M02: Nhập chỉ số mới không nhỏ hơn chỉ số cũ; lưu từng kết quả nhập hàng loạt và hiển thị lỗi nếu có.
- UC4-M03: POST /admin/invoices/generate nhận kỳ và hợp đồng; kết quả có generated và skipped. Trùng kỳ hoặc thiếu chỉ số được bỏ qua từng hợp đồng kèm lý do, không mặc định cả lô trả HTTP 409.
- UC4-M04: Tính tiền phòng + điện + nước + dịch vụ + phát sinh − giảm trừ; lưu snapshot và draft. Nước một phòng đủ kỳ có quantity=1, unitPrice=15.000, không phụ thuộc số người hoặc chỉ số nước.
- UC4-M05: Admin kiểm tra nháp, phát hành bằng POST /admin/invoices/:id/issue → unpaid, gửi thông báo.
- UC4-M06: Khách xem /my/invoices, tải PDF, xem VietQR số dư. Mở/quét QR không tự đánh dấu đã trả.
- UC4-M07: Admin xác nhận nhận tiền rồi POST /admin/invoices/:id/payments. Khóa hóa đơn trong transaction, cộng paidAmount, chuyển partially_paid hoặc paid; lưu phương thức/tham chiếu.

**Nhánh thay thế**

- UC4-A01 tại M07: Trả nhiều lần; lần sau chỉ thu số dư còn lại.
- UC4-A02 tại M04/M05: Hủy draft/unpaid phải có lý do; giữ bản cancelled, sau đó sinh bản mới. CSDL thực tế có active_flag NULL khi cancelled, nên khóa duy nhất không chặn lập lại. Cần kiểm E2E và tranh chấp hủy/thu trước nghiệm thu TD-04.
- UC4-A03 sau M07: Admin xóa khoản thu nhầm, hệ thống khóa và tính lại số dư. Trạng thái quá hạn cần kiểm tra sau hoàn tác và tác vụ định kỳ.
- UC4-A04 sau M05: Tác vụ định kỳ đánh dấu khoản nợ quá hạn theo ngày hạn trả.
- UC4-A05 tại M04: Kỳ đầu/cuối hoặc đổi khách dùng quy tắc không thu trùng; quyết toán và phân bổ nước chưa hoàn thiện, theo mục 2.3.4.6.

**Ngoại lệ**

- UC4-E01 tại M02: Chỉ số giảm → MTR_001 (400); kỳ đã khóa do hóa đơn phát hành → MTR_002.
- UC4-E02 tại M03: Trùng kỳ/thiếu chỉ số → skipped với lý do INV_002/INV_003; thiếu giá cần báo INV_006.
- UC4-E03 tại M04/M05/A02: Sửa ngoài draft hoặc chuyển trạng thái trái phép → INV_004/INV_005 (400). Không hủy partially_paid/paid/overdue theo luồng hủy hiện tại.
- UC4-E04 tại M07: Vượt số dư → PAY_001 (400); hóa đơn không thể thu → PAY_002 (400).
- UC4-E05 tại M06: Không có quyền sở hữu → 404; tệp minh chứng không qua static công khai.

**Ví dụ kiểm tra:** phòng 1.500.000 + điện 40 × 3.500 + nước 15.000 + wifi 100.000 + rác 2 × 20.000 = 1.795.000 đồng. Thu 1.500.000 còn 295.000. Cọc ghi riêng. Giá điện/dịch vụ là demo.

**Hiện trạng:** unit test xác nhận nước theo phòng với 1/2/4 người, chống sinh lại, tháng đầu và thanh toán. Hàm tiền phòng mới xét startDate, chưa xử lý endDate; sinh tháng lấy hợp đồng active và giá hiệu lực hôm nay nên chưa đủ cho lập bù kỳ quá khứ. Phải bổ sung lựa chọn hợp đồng/giá theo kỳ và quyết toán ở TD-03.

#### 2.3.4.5. UC5 AI Chatbot tư vấn thuê phòng

**Mục tiêu và kích hoạt:** người dùng mở widget hỏi thông tin/gợi ý phòng; Admin quản lý tri thức và xem nhật ký. Đầu vào: nội dung 1–1000 ký tự, sessionKey và JWT tùy trường hợp.

**Tiền điều kiện:** xem thông tin công khai không cần tài khoản; thông tin cá nhân phải xác thực và kiểm quyền; API key đặt ở server. **Hậu điều kiện:** câu trả lời/thẻ phòng có căn cứ theo dữ liệu được phép; không hứa giữ phòng, không tiết lộ người khác; lưu lịch sử và metadata thích hợp. Lỗi quyền phải bị chặn trước khi đọc lịch sử hoặc gọi AI.

**Luồng chính**

- UC5-M01: Người dùng mở widget, chọn gợi ý hoặc nhập câu hỏi.
- UC5-M02: Client gửi POST /chat/messages hoặc /chat/messages/stream kèm sessionKey; server xác định quyền sở hữu phiên, kiểm nội dung và giới hạn tần suất.
- UC5-M03: Bộ điều phối kiểm câu hỏi nhạy cảm, chọn công cụ đọc phòng/giá/thông tin cơ sở/kho tri thức.
- UC5-M04: Truy vấn dữ liệu hiện hành theo đầy đủ bộ lọc; LLM tổng hợp nếu provider hoạt động, nếu không dùng fallback có căn cứ.
- UC5-M05: Trả nội dung và suggestedRooms, lưu hội thoại; người dùng mở thẻ phòng sang UC1/UC2.

**Nhánh thay thế**

- UC5-A01 tại M03: Hỏi hợp đồng/hóa đơn của mình → công cụ lấy userId từ JWT; không chấp nhận userId do LLM tự chỉ định.
- UC5-A02 tại M04: Chưa rõ ngân sách, số người, điện tiêu thụ hoặc dịch vụ → hỏi làm rõ, không bịa tổng chi phí.
- UC5-A03 tại M04: Không có phòng phù hợp → nói rõ và đề nghị đổi tiêu chí; không gợi ý phòng occupied như còn trống.
- UC5-A04 tại M04: Provider lỗi/thiếu cấu hình → fallback DB/KB hoặc thông báo chưa có thông tin. Chỉ nêu liên hệ đã cấu hình, không cố định số điện thoại giả làm số chủ trọ.
- UC5-A05: Admin cập nhật /admin/knowledge-base, xem nhật ký và gắn cờ câu trả lời cần sửa; việc này không tự huấn luyện lại mô hình.

**Ngoại lệ**

- UC5-E01 tại M02: Đọc lịch sử phiên khác → CHAT_001 (404); gửi vào phiên thuộc người khác hiện trả SYS_003 (404). Không trả nội dung riêng tư. Khóa phiên mới chưa tồn tại có thể được tạo khi gửi, không luôn là lỗi 404.
- UC5-E02 tại M02: Quá giới hạn controller 10 yêu cầu/60 giây theo tracker Throttler → 429. Chưa có bằng chứng giới hạn 100 tin/ngày hoặc quota theo session, không ghi là đã triển khai.
- UC5-E03 tại M02: Nội dung sai → validation 400 hoặc CHAT_003 với nhánh quá dài; không mặc định tất cả lỗi là CHAT_003.
- UC5-E04 tại M03: Yêu cầu số điện thoại/CCCD/hóa đơn người khác hoặc lệnh vượt quyền → từ chối, không gọi công cụ trả dữ liệu đó.

**Hiện trạng:** SSE hiện chia nhỏ câu trả lời đã hoàn tất; không phải luồng token trực tiếp từ LLM và không chứng minh TTFT thấp. Unit test có dữ liệu giả lập và fallback; kiểm provider thật, prompt injection rộng, rate limit qua proxy và p95 theo NFR-07 tiếp tục TD-06/07/08.

#### 2.3.4.6. Quyết định nghiệp vụ cho các nhánh chưa hoàn thiện

Các quyết định dưới đây là đặc tả mô phỏng, chưa tuyên bố hệ thống đã triển khai.

- QD-01 (TD-02): Một ngày sử dụng và một đơn vị điện chỉ được tính một lần khi gia hạn/đổi hợp đồng. Bắt buộc giữ hợp đồng cũ và quyền đọc lịch sử. Tuần 4 chốt quy ước ngày kết thúc bao gồm/không bao gồm và thời điểm kích hoạt hợp đồng mới, rồi sửa công thức liên quan đồng bộ.
- QD-02 (TD-03): Tiền phòng tháng đầu/cuối tính theo ngày thực thuộc kỳ. Ví dụ tháng 30 ngày, thuê 10 ngày, giá 3.000.000 → 1.000.000; chỉ tính một lần. Điện lấy chỉ số bàn giao cuối và trừ phần đã lập hóa đơn; cọc đối chiếu riêng.
- QD-03 (TD-03): Giá nước vẫn 15.000 đồng/phòng/tháng. Với hai hợp đồng nối tiếp trong cùng kỳ không được thu 15.000 hai lần. Tuần 4 chốt cách phân bổ và làm tròn; trước khi có thiết kế, không tự sinh quyết toán như đã hỗ trợ tình huống đổi khách.
- QD-04 (TD-04): Hủy phải giữ lý do/lịch sử; chỉ một hóa đơn còn hiệu lực cho cùng hợp đồng/kỳ/loại. Không hủy hóa đơn đã thu một phần/đủ; xử lý khoản thu sai phải có vết trước. Khóa active_flag đã có; vẫn cần chứng minh tình huống cạnh tranh và hủy/lập lại trên DB thử nghiệm.
- QD-05 (TD-11): Kiểm tra phòng tại lúc gửi, duyệt và tạo hợp đồng. Duyệt không được vượt qua occupied/maintenance. Thiết kế thêm tính nguyên tử giữ chỗ, quyền giữ chỗ và chống gửi trùng đồng thời; không tự giải phóng phòng từ việc từ chối một yêu cầu bất kỳ.

#### 2.3.4.7. Ma trận ca kiểm tra tuần 3

Ký hiệu: UNIT = đã chạy unit test với mock trong đợt này; UI = kiểm tra trình duyệt công khai; CHỜ = có đặc tả, chưa chạy ca đầy đủ. UNIT không chứng minh transaction hoặc ràng buộc MySQL dưới tải đồng thời. Tên ca tương ứng có trong các tệp tests của từng feature.

| Mã ca | Bước và tiền điều kiện / thao tác | Kết quả mong đợi | Bằng chứng / trạng thái |
|---|---|---|---|
| TC01 | UC1-M01, mở trang chủ/danh sách ở 360/768/1280px | HTTP 200, không lỗi JS/tràn ngang | UI, week3-ui-check.json |
| TC02 | UC1-A04, available → maintenance | Lưu maintenance | UNIT room.service.spec |
| TC03 | UC1-E03, Admin đặt occupied trực tiếp | ROOM_004, không đổi phòng | UNIT room.service.spec |
| TC04 | UC1-E04, xóa phòng có hợp đồng | ROOM_005, giữ lịch sử | UNIT room.service.spec |
| TC05 | UC1-M02, lọc giá + tầng + tiện ích và phân trang | Kết quả thỏa tất cả điều kiện | CHỜ E2E tuần 6/8 |
| TC06 | UC1-E01, mở slug phòng ẩn | 404, không trả dữ liệu | CHỜ HTTP tuần 6/8 |
| TC07 | UC2-M02, phòng trống và input hợp lệ | pending, thông báo Admin | UNIT rental-request.service.spec |
| TC08 | UC2-E01, có yêu cầu mở / vượt sức chứa | REQ_002 / REQ_004 | UNIT rental-request.service.spec |
| TC09 | UC2-E02, tài khoản B đọc/hủy yêu cầu A | REQ_001, không ghi | UNIT rental-request.service.spec |
| TC10 | UC2-E04, phòng vừa occupied/maintenance/xóa | ROOM_003/ROOM_001, không approved/thông báo | UNIT, ca mới tuần 3 |
| TC11 | UC2-M05, phòng available/reserved | approved, không tự lập hợp đồng | UNIT, ca mới tuần 3 |
| TC12 | UC2-A02, khách hủy approved | REQ_003, không lưu | UNIT, ca mới tuần 3 |
| TC13 | UC2-M02/M05, hai yêu cầu cạnh tranh | Không trùng yêu cầu mở/giữ chỗ sai | CHỜ TD-11 |
| TC14 | UC3-M03, endDate ≤ startDate | CON_003 | UNIT contract.service.spec |
| TC15 | UC3-M03, không đúng một đại diện | CON_004 | UNIT contract.service.spec |
| TC16 | UC3-E03, đọc hợp đồng người khác | CON_001 | UNIT contract.service.spec |
| TC17 | UC3-M05, xuất PDF | Có tệp PDF hợp lệ; kiểm bố cục riêng | UNIT kiểm header, bố cục CHỜ |
| TC18 | UC3-M03, hai hợp đồng cùng phòng | Chỉ một active; rollback bên thất bại | CHỜ MySQL transaction tuần 7/8 |
| TC19 | UC3-A02, gia hạn và xem hóa đơn cũ | Không chồng ngày/điện; giữ quyền lịch sử | CHỜ TD-02 |
| TC20 | UC3-A03, trả phòng còn nợ | Không hoàn tất thanh lý khi chưa đối chiếu | CHỜ TD-03 |
| TC21 | UC4-M04, kỳ đủ tháng hoặc vào giữa tháng | Đúng tiền phòng theo số ngày đầu kỳ | UNIT billing.service.spec |
| TC22 | UC4-M04, 1/2/4 người và các chỉ số nước khác nhau | Nước luôn quantity 1 × 15.000 | UNIT billing.service.spec |
| TC23 | UC4-M03, sinh lại cùng kỳ | Không sinh thêm; trả skipped | UNIT billing.service.spec |
| TC24 | UC4-E04, thu vượt số dư | PAY_001 | UNIT billing.service.spec |
| TC25 | UC4-A01, thu đủ phần còn lại | paid, remainingAmount = 0 | UNIT billing.service.spec |
| TC26 | UC4-A02, hủy chưa thu rồi lập lại | Giữ cancelled, chỉ một bản hợp lệ | CHỜ E2E; đã kiểm DDL active_flag |
| TC27 | UC4-A05, hai hợp đồng/phòng/tháng | Không thu nước hai lần; tiền phòng không trùng | CHỜ TD-03 |
| TC28 | UC4-M03, lập bù kỳ có giá cũ | Snapshot giá đúng kỳ theo thiết kế | CHỜ TD-03 |
| TC29 | UC5-E04, hỏi điện thoại khách khác | Từ chối, không lộ PII | UNIT chatbot.service.spec |
| TC30 | UC5-M04, tìm phòng có tầng/tiện ích | Chuyển đủ tiêu chí tới tool | UNIT chatbot.service.spec |
| TC31 | UC5-M04, hỏi giá nước/dịch vụ | Đúng số và đơn vị theo dữ liệu | UNIT chatbot.service.spec |
| TC32 | UC5-E01, guest gửi vào phiên của user | 404 trước khi tải lịch sử | UNIT chatbot.service.spec |
| TC33 | UC5-A04, thiếu tri thức/provider | Fallback có căn cứ, không bịa | UNIT chatbot.service.spec |
| TC34 | UC5-E02, gửi vượt ngưỡng qua HTTP | 429; không bỏ qua vì reverse proxy | CHỜ TD-06/08 |
| TC35 | UC5-M04, provider thật với bộ 10 câu | ≥8/10 đúng, không lộ PII/bịa giá | CHỜ TD-07/08 |
| TC36 | Toàn hệ thống, đo p95/API/AI và bàn phím | Đạt mục tiêu NFR đã chốt với môi trường ghi rõ | CHỜ tuần 5/8/9 |
