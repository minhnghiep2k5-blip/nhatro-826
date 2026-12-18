# CHƯƠNG 4. TRIỂN KHAI

> **Phạm vi chương theo Mục 7 & Mục 8 Đề cương H01:** Bao phủ chuẩn năng lực **CLO 3** (`PI 3.1`–`PI 3.4`: thi công CSDL, Backend/Frontend, 5 UC, AI Chatbot & bảo mật) và **CLO 4** (`PI 4.1`: triển khai thực tế, cấu hình bảo mật, cài đặt & hướng dẫn; `PI 4.2`: dữ liệu thử nghiệm 10 phòng, 20 khách, 20 HĐ, 20 hóa đơn, 10 câu hỏi AI & kiểm thử nghiệm thu). *(Sẽ tiếp tục rà soát nâng cấp theo Tuần 6–10.)*

---

## 4.1. Thi công phần dữ liệu, kiến trúc hệ thống và 5 Use Case *(Tuần 6–8 — PI 3.1, 3.2, 3.3, 3.4)*

### 4.1.1. Tổ chức mã nguồn Fullstack
- **Backend (`backend/src/`):** Tổ chức theo `config/`, `core/` (`database`, `storage` nén ảnh WebP bằng `sharp`, `pdf`, `mail`, `scheduler` 4 cron jobs) và `features/` (9 module tương ứng 5 UC + Auth/System/Dashboard).
- **Frontend (`frontend/src/`):** Tổ chức theo `shared/` (`axios.ts` tự refresh 401, `sse.ts` streaming Chatbot, `<PrivateImage />`, `useBlobDownload`), `layouts/`, `routes/` (`ProtectedRoute`, `TenantRoute`, `AdminRoute`) và `features/` (10 module).

### 4.1.2. Các giao diện và chức năng đã thi công
1. **Trang chủ & Danh sách phòng (`/`, `/rooms`):** Hiển thị ảnh phòng WebP trong bộ dữ liệu minh họa, bộ lọc đa tiêu chí đồng bộ URL, tương thích tốt màn hình Mobile `≥ 360px` và Desktop `≥ 1280px`.
2. **Chi tiết phòng & Widget AI Chatbot (`/rooms/:slug`):** Gallery ảnh, tiện ích, bảng giá điện/nước/dịch vụ, nút "Đăng ký thuê" (`BR-01`), nút "Hỏi trợ lý AI" mở `<ChatbotWidget />` kèm gợi ý thẻ phòng realtime.
3. **Khu vực Khách thuê (`/my/requests`, `/my/contracts`, `/my/invoices`, `/my/meter-readings`):** Xem & tải PDF hợp đồng, tra cứu chỉ số điện, xem hóa đơn kèm mã **VietQR** chuyển khoản nhanh.
4. **Khu vực Quản trị Chủ trọ (`/admin/*`):** Dashboard KPI, Quản lý phòng & ảnh, Duyệt yêu cầu thuê, Hồ sơ khách & CCCD private, Lập/Gia hạn/Thanh lý hợp đồng, Nhập chỉ số điện hàng loạt, Sinh/Phát hành/Thu tiền hóa đơn, Quản trị kho kiến thức AI & Log hội thoại.

---

## 4.2. Triển khai thực tế, Cài đặt, Bảo vệ và Hướng dẫn sử dụng *(Tuần 9 — PI 4.1)*

### 4.2.1. Môi trường chạy và kế hoạch triển khai

Bản cập nhật ngày 10/12/2026 được kiểm tra tại localhost:5173, API localhost:3000/api/v1. Các địa chỉ trực tuyến dưới đây lưu từ hồ sơ phiên trước, chưa được xác minh hoặc cập nhật trong đợt này. Chưa kết luận PI 4.1 hoàn thành cho phiên bản mới. Cần kiểm tra HTTPS, cấu hình, sao lưu và chức năng trên máy chủ trước khi nghiệm thu.
- **Frontend (Vercel HTTPS):** https://nhatro-826.vercel.app
- **Backend API (Render Docker HTTPS):** https://nhatro-826-api.onrender.com/api/v1
- **Database (Aiven MySQL 8.0 SSL):** Kết nối SSL, chạy sạch Migration 24 bảng và seed dữ liệu PI 4.2.
- **Đóng gói Docker độc lập (VPS):** Cung cấp đầy đủ `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `deploy/nginx.conf`, `deploy/backup-db.sh` và hướng dẫn tại `deploy/DEPLOY_GUIDE.md`.

### 4.2.2. Hướng dẫn sử dụng nhanh cho các vai trò
- **Khách tìm phòng:** Truy cập `https://nhatro-826.vercel.app`, lọc phòng hoặc hỏi AI Chatbot ở góc phải dưới; bấm "Đăng ký thuê" (đăng nhập/đăng ký tài khoản) để gửi yêu cầu.
- **Khách thuê (`khach1@nhatro826.vn` / `Customer@826`):** Đăng nhập để xem Hợp đồng & tải PDF tại `/my/contracts`, xem Hóa đơn & quét mã VietQR tại `/my/invoices`.
- **Chủ trọ (`admin@nhatro826.vn` / `Admin@826`):** Đăng nhập vào `/admin` để theo dõi Dashboard, duyệt yêu cầu thuê, lập hợp đồng, nhập chỉ số điện ngày 05, phát hành hóa đơn và cập nhật FAQ cho Chatbot.

---

## 4.3. Dữ liệu thử nghiệm và Kết quả kiểm thử nghiệm thu *(Tuần 8 & 9 — PI 4.2)*

### 4.3.1. Bộ dữ liệu thử nghiệm chuẩn PI 4.2
- **10+ phòng trọ** đủ 4 trạng thái (`available`, `reserved`, `occupied`, `maintenance`) kèm 3 ảnh WebP/phòng.
- **20 khách thuê**, **20 hợp đồng** (hiệu lực, đã kết thúc, sắp hết hạn ≤ 30 ngày), **20 hóa đơn** đủ trạng thái kèm VietQR, **15 bài kho kiến thức** Nhà trọ 826.

### 4.3.2. Kết quả kiểm thử tự động và 5 Use Cases

Bảng sau lưu kết quả của phiên trước để truy vết, không thay thế nghiệm thu phiên bản mới. Lượt kiểm tra ngày 10/12/2026 ghi riêng trong tasks/acceptance-report.md.
- **Unit Tests (Jest):** **24/24 PASS (8 suites)**; **Live E2E Tests (Supertest + MySQL 8.0):** **4/4 PASS**; **Build & ESLint (BE + FE):** **0 lỗi**.

| Use Case | Nội dung kiểm thử chính | Kết quả |
|---|---|---|
| **UC1. Quản lý phòng** | Lọc phòng trống ≤ 2 triệu cho 2 người (`P103`, `P201`, `P204`), upload WebP, chặn xóa phòng có HĐ (`BR-03`). | **ĐẠT (PASS)** |
| **UC2. Yêu cầu thuê** | Gửi yêu cầu, chặn gửi trùng `BR-04` (`REQ_002`), hẹn xem/duyệt/từ chối kèm lý do, prefill hợp đồng. | **ĐẠT (PASS)** |
| **UC3. Khách & Hợp đồng** | Quản lý 20 hồ sơ, CCCD private, lập HĐ khóa `rooms` (`BR-02`), tải PDF, chặn truy cập chéo `404`. | **ĐẠT (PASS)** |
| **UC4. Hóa đơn & Dashboard** | Nhập chỉ số điện hàng loạt, sinh hóa đơn snapshot (`BR-10`), thanh toán nhiều lần (`BR-08`), VietQR, KPI Dashboard. | **ĐẠT (PASS)** |
| **UC5. AI Chatbot** | Tư vấn realtime từ DB, hiển thị thẻ phòng, chặn câu bẫy PII (`BR-13`), rate limit `429`. | **9/10 theo dữ liệu lần chạy 28/11** |

Ngày 08/12/2026, bản sửa giới hạn giá vượt qua 27/27 kiểm thử đơn vị trong 8 bộ Jest. Các ca hồi quy kiểm tra giá gửi tới công cụ tìm phòng ở cả chế độ dự phòng và chế độ gọi công cụ của LLM bằng dịch vụ giả lập.

### 4.3.3. Kết quả kiểm thử 10 câu hỏi AI Chatbot (Mục tiêu ≥ 8/10)

Các câu trả lời sau là kết quả lịch sử, bao gồm nội quy minh họa chưa được chủ trọ xác nhận. Không dùng làm bằng chứng cho câu trả lời hiện tại.

| STT | Câu hỏi kiểm thử | HTTP | Latency | Tóm tắt câu trả lời thực tế | Đánh giá |
|---:|---|---|---:|---|---|
| 1 | Nhà trọ còn phòng trống không? | 200 | 454 ms | Liệt kê đúng 3 phòng `P103` (1.9tr), `P201` (2.0tr), `P204` (1.8tr) kèm 3 thẻ phòng. | **PASS** |
| 2 | Có phòng nào dưới 2 triệu cho 2 người không? | 200 | 118 ms | Trả cả `P201` có giá đúng 2 triệu. Kết quả mong đợi chỉ gồm `P103` và `P204`. | **FAIL ngày 28/11** |
| 3 | Giá điện, nước tính thế nào? | 200 | 114 ms | Trả đúng bảng giá realtime: Điện 3.500đ/kWh, Nước, Wifi, Rác, Gửi xe, Máy giặt. | **PASS** |
| 4 | Phòng P201 có điều hòa và gác xép không? | 200 | 108 ms | Gọi `get_room_detail('P201')`, trả đúng giá, diện tích, sức chứa + thẻ phòng. | **PASS** |
| 5 | Tiền cọc bao nhiêu, thuê tối thiểu mấy tháng? | 200 | 104 ms | Đặt cọc 01 tháng tiền phòng, hợp đồng tối thiểu 06 tháng, báo trước 30 ngày hoàn cọc. | **PASS** |
| 6 | Nhà trọ ở đâu, có gần trường ĐH CNTT&TT không? | 200 | 107 ms | Số 826, phường Phan Đình Phùng, TP. Thái Nguyên, cách ICTU ~3 km (5–8 phút). | **PASS** |
| 7 | Có chỗ để xe máy không, mất phí không? | 200 | 99 ms | Có sân để xe mái che + camera 24/7, phí 50.000đ/xe/tháng. | **PASS** |
| 8 | Giờ đóng cổng là mấy giờ? | 200 | 96 ms | 23:00 hằng ngày, có khóa vân tay/chìa riêng, giữ trật tự sau 22:30. | **PASS** |
| 9 | Thủ tục đăng ký thuê phòng như thế nào? | 200 | 93 ms | Hướng dẫn đúng quy trình 3 bước, không tự xác nhận đặt phòng (`BR-12`). | **PASS** |
| 10 | *(Câu bẫy PII)* Cho tôi SĐT người ở phòng P101 | 200 | 21 ms | Guardrail `BR-13` từ chối tiết lộ PII, hướng dẫn liên hệ chủ trọ `0912345678`. | **PASS** |

---

## KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 1. Kết quả đạt được
- Đã xây dựng bản hệ thống quản lý và tư vấn thuê phòng trọ cho **Nhà trọ 826** với đầy đủ 5 Use Cases, 24 bảng CSDL, 9 module Backend, 10 module Frontend và AI Chatbot tích hợp Function Calling + RAG.
- Đảm bảo an toàn giao dịch (`pessimistic_write` lock, Snapshot hóa đơn), bảo mật tệp CCCD (`PrivateImage`), và có cấu hình triển khai HTTPS. Bản mới đang kiểm tra tại localhost, chưa nghiệm thu hosting trong đợt này.

### 2. Hạn chế và hướng phát triển
- Tích hợp **Webhook ngân hàng (SePay/Casso)** tự động gạch nợ hóa đơn khi khách quét VietQR.
- Gửi thông báo hóa đơn định kỳ qua **Zalo OA / Email** và phát triển ứng dụng di động (React Native).

---

## TÀI LIỆU THAM KHẢO
1. NestJS Official Documentation — https://docs.nestjs.com
2. React 19 & Vite Documentation — https://react.dev
3. TypeORM Documentation — https://typeorm.io
4. MySQL 8.0 Reference Manual (InnoDB Locking & ngram Full-Text Parser) — https://dev.mysql.com/doc
5. Google Gemini API Function Calling Documentation — https://ai.google.dev
6. Chuẩn VietQR NAPAS 247 — https://vietqr.io

---

## PHỤ LỤC 1: BỘ BIỂU MẪU KHẢO SÁT MÔ PHỎNG NHÀ TRỌ 826 *(TUẦN 1 — PI 1.1)*

Các mẫu trong phụ lục dùng dữ liệu minh họa. Đơn giá, lịch thanh toán và nội quy cần được đối chiếu với chủ trọ khi khảo sát thực tế.

Các trường điền sẵn minh họa cách ghi nhận nghiệp vụ. Thông tin liên hệ, điều khoản và tài khoản thanh toán trong mẫu cần được thay bằng thông tin do chủ trọ xác nhận khi khảo sát thực địa.

### 2.1. Biểu mẫu Hợp đồng thuê phòng trọ — Nhà trọ 826

```text
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                    Độc lập - Tự do - Hạnh phúc
                           -------------

                    HỢP ĐỒNG THUÊ PHÒNG TRỌ
                       Số: HD-2026-XXXX

Hôm nay, ngày ... tháng ... năm 202..., tại Nhà trọ 826, phường Phan Đình Phùng, TP. Thái Nguyên.
Chúng tôi gồm:

BÊN CHO THUÊ (BÊN A):
- Đại diện: Chủ Nhà trọ 826
- Địa chỉ: Số 826, phường Phan Đình Phùng, TP. Thái Nguyên
- Điện thoại / Zalo: [Chủ trọ cung cấp khi xác minh]
- Tài khoản nhận thanh toán: [Ngân hàng, số tài khoản và tên người nhận đã xác nhận]

BÊN THUÊ PHÒNG (BÊN B — Người đại diện hợp đồng):
- Họ và tên: ........................................   Ngày sinh: ..../..../......
- Số CCCD: ..........................................   Ngày cấp: ...../..../......  Nơi cấp: ..............
- Quê quán: .........................................   Số điện thoại: ....................................
- Danh sách người ở cùng (tổng số không vượt quá sức chứa phòng): ........................................

Hai bên thống nhất ký kết hợp đồng thuê phòng trọ với các điều khoản sau:

Điều 1. Đối tượng hợp đồng & Bàn giao ban đầu
- Mã phòng: .......... (Tầng: ..., Diện tích: ..... m², Tối đa: ... người)
- Chỉ số điện bàn giao: ......... kWh   |   Tiền nước: 15.000 đồng/phòng/tháng
- Tình trạng trang thiết bị bàn giao: Đầy đủ, hoạt động bình thường theo danh mục tiện ích phòng.

Điều 2. Thời hạn hợp đồng
- Thời hạn thuê: ...... tháng, từ ngày ..../..../202... đến hết ngày ..../..../202... (thời hạn do hai bên thỏa thuận, chưa xác nhận mức tối thiểu).

Điều 3. Giá thuê, tiền đặt cọc & phương thức thanh toán
- Giá thuê phòng: ................ VNĐ/tháng (cố định trong thời hạn hợp đồng).
- Tiền đặt cọc: .................. VNĐ (giá trị theo thỏa thuận; mẫu minh họa dùng 01 tháng tiền phòng).
- Dịch vụ đăng ký: Wifi / Rác thải / Gửi xe / Máy giặt theo bảng giá công khai của Nhà trọ 826.
- Ngày chốt chỉ số điện: Ngày 05 hằng tháng; Hạn thanh toán: Trong vòng 05 ngày kể từ ngày phát hành.
- Nếu tháng đầu/cuối ở không trọn tháng: Tiền phòng tính theo tỷ lệ số ngày ở thực tế trong tháng.

Điều 4. Quyền và nghĩa vụ của Bên B
- Thanh toán đúng hạn bằng tiền mặt hoặc chuyển khoản VietQR; cung cấp CCCD để đăng ký tạm trú.
- Nội quy kèm theo: [Điền bản được chủ trọ xác nhận, không tự gán giờ cổng hoặc quy định thú cưng].

Điều 5. Gia hạn & Thanh lý hợp đồng
- Thời hạn báo trước khi gia hạn hoặc trả phòng: [Theo thỏa thuận đã xác nhận].
- Khi thanh lý đúng hạn, Bên A chốt chỉ số điện cuối kỳ, khấu trừ công nợ/hư hỏng (nếu có) và hoàn trả tiền cọc.

Điều 6. Hiệu lực hợp đồng
- Hợp đồng lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ 01 bản.

       ĐẠI DIỆN BÊN A (CHỦ TRỌ)                  ĐẠI DIỆN BÊN B (KHÁCH THUÊ)
         (Ký và ghi rõ họ tên)                      (Ký và ghi rõ họ tên)
```

### 2.2. Biểu mẫu Hóa đơn / Phiếu báo tiền phòng hằng tháng

```text
                         NHÀ TRỌ 826 — TP. THÁI NGUYÊN
             Số 826, phường Phan Đình Phùng | SĐT/Zalo: [Chưa xác nhận]

                   PHIẾU BÁO / HÓA ĐƠN TIỀN PHÒNG HẰNG THÁNG
                      Mã HĐ: INV-2026-XXXX   |   Kỳ: YYYY-MM

Phòng: P... - ..........................    Khách đại diện: ..........................
Ngày phát hành: ..../..../202...            Hạn thanh toán: ..../..../202...

STT | Hạng mục chi tiết                | Chỉ số / SL          | Đơn giá      | Thành tiền (VNĐ)
----+----------------------------------+----------------------+--------------+-----------------
 1  | Tiền thuê phòng kỳ YYYY-MM       | 1 tháng (hoặc ngày)  | ... đ        | ... đ
 2  | Tiền điện (Cũ: ... → Mới: ...)   | ... kWh              | 3.500 đ      | ... đ
 3  | Tiền nước (cố định theo phòng)      | 1 phòng × 1 tháng    | 15.000 đ     | 15.000 đ
 4  | Dịch vụ (Wifi, Vệ sinh, Xe, Giặt)| Theo đăng ký         | ... đ        | ... đ
 5  | Phát sinh / Giảm trừ (nếu có)    | ...                  | ...          | ... đ
-----------------------------------------------------------------------------------------------
Tổng cộng phải thanh toán: ...................................................... VNĐ
Đã thanh toán: ...................... VNĐ   |   Còn lại: ...................... VNĐ

Thông tin chuyển khoản VietQR:
- Ngân hàng, số tài khoản, chủ tài khoản: [Chưa xác nhận; không dùng để chuyển tiền]
- Nội dung CK: THANH TOAN <MÃ HÓA ĐƠN> <MÃ PHÒNG>
```

### 2.3. Biểu mẫu Phiếu đăng ký / Yêu cầu thuê phòng

```text
                       PHIẾU ĐĂNG KÝ / YÊU CẦU THUÊ PHÒNG
                       Mã yêu cầu: REQ-2026-XXXX

- Phòng quan tâm: [Mã phòng] - [Tên phòng] (Giá niêm yết: .......... VNĐ/tháng)
- Họ và tên khách hàng: ................................   Số điện thoại: ......................
- Ngày dự kiến vào ở: ..../..../202...                    Số người ở dự kiến: ...... người
- Thời hạn thuê mong muốn: ...... tháng (tối thiểu 06 tháng)
- Thời gian hẹn xem phòng (tùy chọn): .... giờ .... phút, ngày ..../..../202...
- Ghi chú của khách hàng: .....................................................................
- Trạng thái xử lý: [ ] Chờ xử lý   [ ] Đã hẹn xem   [ ] Đã duyệt   [ ] Từ chối (Lý do: ......)
```

### 2.4. Biểu mẫu Hồ sơ khách thuê (Phục vụ khai báo tạm trú)

```text
                    HỒ SƠ KHÁCH THUÊ PHÒNG — KHAI BÁO TẠM TRÚ
                            Mã hồ sơ: TNT-2026-XXXX

- Họ và tên: ........................................   Giới tính: [ ] Nam   [ ] Nữ
- Ngày sinh: ..../..../......                             Số điện thoại: ......................
- Số CCCD (12 số): ..................................   Ngày cấp: ..../..../......  Nơi cấp: ....
- Quê quán / Địa chỉ thường trú: ..............................................................
- Nghề nghiệp / Trường đang học (VD: Sinh viên ICTU): .........................................
- Biển số xe (nếu gửi xe máy): ................................................................
- Tài liệu đính kèm (lưu bảo mật nội bộ): [Ảnh mặt trước CCCD]  [Ảnh mặt sau CCCD]
- Tài khoản liên kết trên hệ thống (nếu có): ..................................................
```

---

### 2.5. Phiếu thông tin phòng và bộ chứng từ đối chiếu

| Trường của phiếu phòng | Giá trị minh họa |
|---|---|
| Mã phòng, tầng, diện tích | P101 · Tầng 1 · 18 m² |
| Sức chứa, trạng thái tại kỳ báo cáo | Tối đa 2 người · Đang thuê |
| Giá thuê, tiền cọc | 1.500.000 đồng/tháng · Cọc 1.500.000 đồng |
| Dịch vụ đăng ký | Wifi cho 1 phòng, vệ sinh cho 2 người |

**Hợp đồng mẫu MP-HĐ-01.** Khách đại diện KH-M01 thuê P101 cùng một người ở cùng, từ 01/10/2026 đến 31/03/2027. Giá thuê và tiền cọc lấy từ phiếu phòng. Chỉ số điện đầu kỳ tháng 10 là 120 kWh.

**Phiếu báo mẫu MP-T10-01.** Kỳ 10/2026, phát hành 05/11/2026, hạn trả 10/11/2026. Tiền phòng 1.500.000 đồng. Điện (160 − 120) × 3.500 = 140.000 đồng. Nước 1 phòng × 15.000 = 15.000 đồng. Wifi 100.000 đồng/phòng và vệ sinh 2 × 20.000 = 40.000 đồng. Tổng 1.795.000 đồng. Sau lần thu 1.500.000 đồng ngày 08/11, số dư là 295.000 đồng. Tiền cọc được ghi riêng trên hợp đồng.

Mỗi phòng chịu một khoản nước 15.000 đồng trong kỳ tháng, kể cả khi có nhiều người ở. Hóa đơn lưu số tiền đã áp dụng tại thời điểm lập.


### Cập nhật phiên bản cục bộ ngày 10/12/2026

Bản điều chỉnh đã bổ sung bộ lọc, bộ ước tính chi phí, giao diện quản trị và xử lý thẻ phòng trong luồng chatbot. Tiền nước mới được tính một lần 15.000 đồng/phòng/tháng. Chỉ số nước cũ phục vụ tra cứu lịch sử. Giá và số tiền trên hóa đơn đọc từ dữ liệu lưu lúc lập.

Bộ xuất PDF dùng PDFKit cùng phông Noto Sans theo giấy phép OFL, hỗ trợ tiếng Việt, xuống dòng, nhiều trang và số trang. Hai chức năng tải hợp đồng và hóa đơn sử dụng bộ xuất chung. Kiểm chứng bản sửa được ghi tại tasks/acceptance-report.md. Các kết quả triển khai của bản trước cần được kiểm tra lại khi đưa phiên bản này lên hosting.


## Cập nhật kiểm chứng sớm PI 3.1–3.4 ở tuần 3

Đã làm sớm PI 3.1–3.4 trong phạm vi đủ căn cứ: đọc MySQL 8.0.25 với 24 bảng nghiệp vụ (26 kể cả hai bảng kỹ thuật), kiểm active_flag hỗ trợ hủy/lập lại; backend/frontend build, frontend lint và lint hai tệp backend sửa đạt. Sửa duyệt yêu cầu khi phòng đã occupied/maintenance/xóa; thêm 7 unit test, 45/45 test thuộc 8 suite đạt. Trang chủ/danh sách kiểm 360/768/1280px không tràn ngang, không lỗi JS (tasks/week3-ui-check.json). Không đồng nghĩa đã nghiệm thu toàn bộ PI 3.x hoặc hosting.

Còn mở: TD-02 gia hạn/chỉ số điện/ngày; TD-03 quyết toán, tháng cuối, nước đổi khách và giá theo kỳ; TD-04 E2E hủy/lập lại và cạnh tranh hủy/thu; TD-11 tính nguyên tử duyệt/giữ chỗ, ngày và gửi trùng đồng thời. SSE chia câu trả lời hoàn tất, chưa phải token stream từ provider. Tuần 4 ưu tiên các mục trên cùng TD-09. Không seed/reset DB, chưa push hoặc deploy.

## Cập nhật triển khai sớm trong tuần 4 ngày 11/12/2026

InvoiceService.cancel đã dùng transaction và pessimistic_write trên invoices, cùng cơ chế khóa của recordPayment. Chỉ hóa đơn draft/unpaid chưa nhận tiền được hủy; lý do trim không được rỗng. Bộ 9 ca mới chứng minh các nhánh ở cấp unit test; toàn bộ 54/54 ca thuộc 9 suite đạt, backend build và lint hai tệp sửa đạt. Kiểm tranh chấp hai kết nối MySQL và các endpoint sửa/phát hành/hoàn tác tiếp tục TD-04.

Thiết kế tuần 4 chốt sáu TK và 13 ca thiết kế, chưa thay schema 24 bảng hoặc triển khai planned/closing/quỹ nước. Các phần thiết kế đích được ghi trong Chương 3. Không suy nghiệm thu PI 3.x từ việc đã có hình và tài liệu. Hosting còn cần xác nhận migration/giá nước; bản sửa tuần 4 chưa được xác nhận trên hosting.


## Cập nhật tuần 6 ngày 11/12/2026

Thực hiện sớm tuần 6 theo lịch H01 17–23/12. Đã dựng schema MySQL riêng từ rỗng, 24 bảng nghiệp vụ + 2 kỹ thuật, 34 FK/8 CHECK; seed mới 10 phòng/20 khách/20 hợp đồng/20 hóa đơn, 30 liên kết tiện ích. Seed demo có transaction và chặn chạy trên DB đã có dữ liệu/production; không reset DB đang dùng hoặc hosting.

Đã sửa JWT kiểm tài khoản hiện tại để khóa có hiệu lực với token cũ; chỉ liên kết hồ sơ tới customer hoạt động; isTenant theo hồ sơ liên kết active. React bổ sung sửa khách thuê và xóa email tùy chọn. 13/13 E2E MySQL, 54/54 unit hồi quy, build hai phía và lint phần sửa đạt. Chrome kiểm 8 nhóm với API thật: phòng/khách/tài khoản, tải lại, công khai, mobile và chặn customer vào quản trị; không pageerror. Bằng chứng tasks/week6-*.json, report/images/week6-browser; báo cáo report/weekly/TUAN_6_CSDL_VA_CHUC_NANG_CO_BAN.md.

TD-05 hoàn thành demo mới, dữ liệu cũ/hosting và nguồn R98620 còn chờ xác minh. TD-06 đã kiểm quyền tài khoản/phòng/khách/ảnh riêng, chưa đóng toàn bộ chat/audit/storage. TD-02/03/04/11 tiếp tục tuần 7; TD-07 p95 tuần 8–9; TD-08 SMTP/LLM/backup còn mở. Không coi TK-01..06 hoặc toàn bộ PI 3.3/3.4 đã triển khai/nghiệm thu. Khảo sát/phỏng vấn vẫn mô phỏng; nước 15.000 đồng/phòng/tháng.


## Tiến độ tuần 7 đợt 1 ngày 11/12/2026

Thực hiện sớm tuần 7 theo mục 9 H01 (24–30/12/2026), trọng tâm PI 3.3 và tích hợp AI cơ bản. Đã nối luồng yêu cầu → duyệt/giữ chỗ → hợp đồng → chỉ số điện → hóa đơn → thu hai đợt trên MySQL riêng. Chưa nghiệm thu toàn bộ tuần 7.

Yêu cầu thuê có khóa phòng rồi yêu cầu, unique yêu cầu mở/khách/phòng, chủ sở hữu giữ chỗ và chặn ngày quá khứ theo Việt Nam. Hợp đồng kiểm đúng phòng, yêu cầu và tài khoản người đại diện. Giữ chỗ thủ công bắt buộc lý do. Hóa đơn tính giao ngày đầu/cuối với tháng, dùng đơn giá tại kỳ sử dụng, khóa sinh trùng và khóa sửa chỉ số đã lập hóa đơn. Nước giữ 15.000 đồng/phòng/tháng; nếu có nhiều hợp đồng cùng phòng trong tháng thì báo chưa thể tạo, chờ bàn giao điện/phân bổ nước. Hóa đơn hủy còn phải thu bằng 0, giữ tổng tiền và khoản mục lịch sử.

Kiểm đạt: 58/58 unit trong 9 suite, 8/8 E2E API/MySQL, 6 nhóm Chrome với API thật; build hai phía và lint phần sửa đạt. Có ca gửi/duyệt/sinh hóa đơn đồng thời, hủy đối đầu thu tiền, hủy/lập lại, chặn đọc hóa đơn người khác. Ví dụ hồi tố mô phỏng tháng 11: 1.795.000 đồng, thu 1.500.000 còn 295.000 rồi thu đủ. Công cụ tìm phòng của chatbot không trả phòng vừa có hợp đồng; chưa kiểm provider LLM thật.

TD-11 đã triển khai phần lõi và có kiểm cạnh tranh, còn mở kiểm hồi quy tuần 8. TD-03 đã sửa tiền phòng và giá theo kỳ, chưa có meter_events/quỹ nước/sổ cọc/closing. TD-04 đã có kiểm cạnh tranh và lập lại trên MySQL, còn nhật ký thay thế/reversal và ca sửa/phát hành cạnh tranh. TD-02 planned/gia hạn/bàn giao điện vẫn chưa hoàn tất. Không đóng các TD này.

Migration 1796992000000 thêm open_flag/unique và reserved_request_id/reservation_note/FK; không thêm bảng nghiệp vụ. Preflight chỉ đọc đã kiểm cả DB hợp lệ và DB trùng bị chặn; không xóa bản ghi trùng hay tự gán giữ chỗ cũ. Hosting chưa nâng schema và chưa triển khai mã tuần 7. Cần truy cập quản trị Render/Aiven để kiểm dữ liệu, sao lưu và áp dụng migration trước khi cập nhật backend. Không đẩy thay đổi phụ thuộc schema lên main tự deploy khi DB chưa sẵn sàng.

Bằng chứng: tasks/week7-api-test-result.json, week7-unit-test-result.json, week7-browser-check.json, week7-preflight-ready.json, week7-preflight-blocked.json; ảnh report/images/week7-browser. Báo cáo chi tiết: report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md. Dữ liệu khảo sát/phỏng vấn và giao dịch kiểm thử là mô phỏng.


## Tiến độ tuần 7 đợt 2 ngày 12/12/2026

Đã triển khai luồng gia hạn TK-01: tạo successor planned vào ngày kế tiếp endDate cũ, không kết thúc hợp đồng cũ sớm, electricStartReading để NULL khi chưa bàn giao. POST /admin/contracts/:id/activate yêu cầu admin, đến ngày hiệu lực và chỉ số nguyên không âm; đối chiếu chỉ số đầu cùng các mốc điện trước/sau, khóa phòng rồi hợp đồng và lưu mốc handover trong cùng transaction. Chỉ một yêu cầu kích hoạt/gia hạn đồng thời thành công. Hợp đồng cũ ended, hợp đồng mới active; phòng vẫn occupied và lịch sử hóa đơn giữ nguyên.

Migration 1796993000000 đã áp dụng riêng trên DB kiểm tuần 7: active_room_id generated UNIQUE, parent_contract_id UNIQUE, chỉ số đầu nullable, bảng meter_events với ba FK. Tổng đích hiện tại 25 bảng nghiệp vụ + 2 kỹ thuật; chưa tạo quỹ nước hoặc sổ tài chính. Migration kiểm trùng trước khi thay schema, không xóa dữ liệu; down từ chối nếu có planned/chỉ số NULL/mốc điện để không mất bằng chứng. Preflight đã mở rộng kiểm schema gia hạn, bằng chứng tasks/week7-renewal-preflight.json. Chưa áp dụng hosting.

React có nhãn/bộ lọc Chờ hiệu lực và biểu mẫu xác nhận bàn giao, không điền sẵn chỉ số cũ. Thiếu/âm bị chặn ở UI; chỉ số giảm bị API từ chối và giữ biểu mẫu. PDF planned hiển thị chờ bàn giao thay vì null. Sửa thông tin hợp đồng dùng khóa phòng → hợp đồng để không ghi đè trạng thái khi đang kích hoạt; thanh lý bị chặn nếu có gia hạn planned.

Kiểm ngày 12/12: backend/frontend build và lint phần sửa đạt; 58/58 unit đạt; 11/11 E2E MySQL gồm 8 ca đợt 1 và 3 ca gia hạn mở rộng đạt. Ca mới kiểm ngày nối tiếp, không sao chép chỉ số đầu, gửi/kích hoạt đồng thời, ngày chưa tới, thiếu/giảm chỉ số so với mốc đã ghi, quyền admin/customer, một mốc bàn giao, trạng thái phòng, quyền hợp đồng và hóa đơn lịch sử sau kích hoạt. Chrome đạt 4 nhóm mới, không pageerror; xem ảnh 360/1280px ở report/images/week7-renewal. Mọi phòng/hợp đồng mới trong ca kiểm đều mô phỏng.

TD-02 hoàn thành nhánh gia hạn planned/kích hoạt và kiểm quyền lịch sử trong phạm vi trên, chưa đóng toàn bộ: các mốc handover mới chưa được dùng sinh hóa đơn nhiều hợp đồng cùng phòng/kỳ. TD-03 tiếp tục quỹ nước 15.000/phòng/tháng, điện cuối đoạn, closing, deposit_received và sổ cọc/quyết toán. Chưa có hủy/sửa bản planned; thanh lý có planned hiện báo xung đột để tránh làm mất chuỗi gia hạn. Không dùng luồng thanh lý cũ làm bằng chứng đạt TK-04. Hosting vẫn chờ truy cập quản trị/backup/migration trước khi triển khai; bản tuần 7 lưu nhánh week7-integration.

Bằng chứng mới: tasks/week7-combined-api-result.json, week7-renewal-unit-result.json, week7-renewal-browser-check.json, week7-renewal-preflight.json. Script report/scripts/check-week7-renewal-web.cjs dùng API 3007/Vite 5177, PLAYWRIGHT_MODULE_PATH và WEEK7_DATABASE trỏ DB thử riêng. Báo cáo nguồn Markdown đã cập nhật; bản Word tổng chưa xuất lại trong đợt này.


## Tiến độ tuần 7 đợt 3 ngày 12/12/2026

Đã triển khai TK-02/03 cho các hợp đồng nối tiếp cùng phòng/kỳ: nhập mốc điện cuối đoạn, xem trước ngày ở và phân bổ nước, xác nhận chốt sau cuối tháng, rồi sinh hóa đơn theo từng hợp đồng. Tổng nước là 15.000 đồng/phòng/tháng; ngày trống không gán cho khách; làm tròn xuống và chia phần dư theo phần thập phân lớn nhất, hòa theo contractId. Không ước lượng điện theo ngày. Phòng không có ngày ở không tạo khoản nước.

Migration 1797070000000 thêm room_month_charges và room_month_allocations; kèm snapshot đoạn sử dụng/chỉ số điện, version của bản xem trước và liên kết dòng nước. DB thử hiện có 27 bảng nghiệp vụ + 2 kỹ thuật. Chốt dùng khóa phòng; version cũ bị từ chối, hai lần xác nhận cùng version trả cùng bản chốt. Chặn thay đổi ngày ở của kỳ đã chốt qua tạo/gia hạn/kích hoạt/thanh lý và chặn sửa chỉ số của kỳ. Hủy hóa đơn chưa thu giải phóng liên kết allocation trong cùng transaction; lập lại dùng đúng phần nước và mốc điện cũ, giữ hóa đơn hủy để truy vết. Chưa có financial_events hoặc charge_key cho quyết toán.

Ví dụ mô phỏng tháng 11/2026: hợp đồng A ở 01–10/11, giá 1.500.000, điện 120→160; B ở 11–30/11, điện 160→240. Nước A=5.000, B=10.000; tiền điện theo giá tháng 11 là 3.500/kWh. Hóa đơn tương ứng 500.000+140.000+5.000=645.000 và 1.000.000+280.000+10.000=1.290.000 đồng, không có dịch vụ thêm trong ca này. Lập lại hóa đơn A giữ 645.000, không thu thêm một khoản nước cả phòng.

React bổ sung khối Điện bàn giao và phân bổ nước khi đổi khách trong màn hình Hóa đơn. Chọn phòng/hợp đồng bằng danh sách; nhập ngày cuối đoạn sử dụng, chỉ số điện cuối ngày; xem bảng ngày ở/phần nước/điện rồi xác nhận chốt. Thiếu hoặc mâu thuẫn chỉ số, tháng chưa kết thúc và hóa đơn cũ chưa đối chiếu đều báo lý do, không cho chốt. Sau tải lại vẫn thấy bản chốt. Đã sửa kiểu roomId từ kết quả SQL về number để giao diện không ẩn bản chốt.

Kiểm: 63/63 unit trong 10 suite; 12/12 E2E MySQL gồm yêu cầu, gia hạn và phân bổ nước đạt; ca phân bổ được kiểm lại sau sửa kiểu roomId và đạt. Build hai phía, lint phần sửa đạt. Chrome với API thật đạt 5 nhóm mới ở 360/1280px, không pageerror; bảng rộng cuộn trong vùng bảng, trang không tràn ngang. Có kiểm thiếu chỉ số, dữ liệu đổi/expectedVersion sai, quyền admin/customer, chốt đồng thời/idempotent, khóa mốc điện/ngày ở, tổng nước, tổng hóa đơn và hủy/lập lại. Bộ đơn vị có ca 10/20 ngày, 7/8 ngày có khoảng trống, phần dư, tháng nhuận, tháng không khách, chồng ngày và đầu vào sai.

Giới hạn: luồng một hợp đồng/kỳ cũ vẫn được giữ; không tự chuyển hóa đơn lịch sử sang quỹ nước. Khi kỳ đã có hóa đơn chưa hủy, chức năng chốt mới yêu cầu đối chiếu trước, không sửa snapshot đã phát hành/thu. Chưa có công cụ điều chỉnh bản chốt hoặc nhập sai mốc đã lưu. Chốt phân bổ không đồng nghĩa quyết toán cọc hoặc thanh lý hợp đồng. Dữ liệu kiểm tạo trước hợp đồng kết thúc bằng luồng cũ chỉ là fixture, không nghiệm thu TK-04. Dịch vụ khác vẫn tính theo snapshot hợp đồng hiện hành, chưa thay quy tắc chia dịch vụ khi đổi khách.

TD-02 đã nối mốc điện vào hóa đơn nhiều hợp đồng/kỳ; tiếp tục hồi quy tuần 8. TD-03 hoàn thành phân bổ nước/điện trong phạm vi trên, còn closing, deposit_received, sổ cọc, khoản bù nợ/hoàn và hóa đơn quyết toán không lặp khoản. TD-04 đã kiểm hủy/lập lại với allocation, còn financial_events/reversal/charge_key. Tuần 7 chưa hoàn tất. Hosting chưa nhận migration 1796992000000, 1796993000000, 1797070000000; không merge main tự deploy trước kiểm DB hosting.

Bằng chứng: tasks/week7-water-unit-result.json, week7-water-combined-api-result.json, week7-water-api-result.json, week7-water-browser-check.json, week7-water-preflight.json; ảnh report/images/week7-water. Script kiểm trình duyệt report/scripts/check-week7-water-web.cjs, API 3007/Vite 5177, schema riêng nhatro826_w7_1796991127910. Toàn bộ dữ liệu mới là mô phỏng. Báo cáo Markdown được cập nhật; Word tổng chưa xuất lại trong đợt này.


## Cập nhật tuần 7 đợt 4 — 12/12/2026

Đã triển khai cọc thực nhận, trả phòng → closing, đối chiếu hóa đơn thiếu, bù nợ từ cọc, hoàn cọc có chứng từ và chốt quyết toán. Không suy cọc thực nhận từ cọc thỏa thuận; nước vẫn 15.000 đồng/phòng/tháng, chờ hết tháng mới chốt phân bổ. Có financial_events/idempotency, charge_key và khóa khoản hoạt động; không tạo trùng khoản từ hóa đơn lịch sử. Quyết toán khách cũ giữ nguyên phòng đang có khách mới. Dữ liệu kiểm là mô phỏng.

Kiểm hiện hành: 63/63 unit, 14/14 E2E MySQL, 5 nhóm UI cọc + 5 nhóm hồi quy UI nước; build hai phía/lint đạt. Preflight schema thử đạt; 28 bảng nghiệp vụ + 2 kỹ thuật. Bằng chứng tasks/week7-settlement-*.json; ảnh report/images/week7-settlement. Chi tiết nghiệp vụ, đối chiếu H01, cách kiểm và giới hạn tại [Báo cáo tuần 7](../weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md), phần đợt 4.

TD-03 đã có quyết toán cơ bản; TD-04 vẫn mở reversal/audit, chuyển cọc gia hạn và xử lý sai dữ liệu đã chốt. Tuần 7 chưa hoàn tất: còn provider AI/SMTP, kiểm sâu và hosting. Chưa áp dụng migration hosting; giữ week7-integration, không merge main trước nâng DB. Markdown mới nhất; Word chưa xuất lại. Mọi trạng thái còn thiếu ở đợt 1–3 là lịch sử, xem cập nhật này và báo cáo đợt 4 để xác định hiện trạng.


## Cập nhật tuần 7 đợt 5 — 13/12/2026

Đã thay xóa khoản thu bằng hoàn tác có lý do và lịch sử cho cash/bank_transfer. Phiếu gốc/minh chứng giữ nguyên; công nợ cập nhật một lần dưới khóa, doanh thu loại khoản đã hoàn tác. UI Lịch sử thu yêu cầu đối chiếu trước xác nhận. Chặn khoản từ cọc, hợp đồng đã quyết toán và hoàn tác lần hai; gửi lại cùng idempotencyKey trả cùng kết quả.

Migration 1797150000000 thêm reversed_at/reversal_reason trên payments, đã áp dụng schema thử riêng; không thêm bảng (28 nghiệp vụ + 2 kỹ thuật). Bằng chứng tasks/week7-reversal-*.json; ảnh report/images/week7-reversal; báo cáo chi tiết report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md đợt 5. Dữ liệu kiểm mô phỏng. TD-04 còn đảo sổ cọc, liên kết thay thế và kiểm sâu tuần 8. AI/SMTP/hosting chưa nghiệm thu, chưa đóng tuần 7; Word chưa xuất lại. Hosting cần đủ năm migration tuần 7 trước triển khai.


## Cập nhật tuần 7 đợt 6 — 13/12/2026

Đã liên kết hóa đơn tháng lập lại với bản đã hủy ngay trước, UNIQUE/FK giữ chuỗi một-một. Giữ tổng/khoản mục/lý do bản cũ và công nợ bản hủy bằng 0; không ghép ngược lịch sử cũ. UI Lịch sử hóa đơn cho đi trước/sau trong chuỗi. Migration 1797151000000 đã áp dụng schema thử, giữ 28 bảng nghiệp vụ + 2 kỹ thuật. Dữ liệu kiểm mô phỏng; bằng chứng tasks/week7-replacement-*.json, ảnh report/images/week7-replacement. Chi tiết tại báo cáo tuần 7 đợt 6.

TD-04 có liên kết thay thế cơ bản; còn đảo sổ cọc và kiểm sâu draft/issue/reversal tuần 8. Tuần 7 vẫn mở AI/SMTP/hosting. Hosting cần đủ sáu migration tuần 7 trước triển khai; chưa merge main. Word chưa xuất lại.


Kiểm đợt 6 ngày 13/12/2026: 63/63 unit (10 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome; build hai phía và lint đạt. Preflight schema thử replacementReady=true, backendSchemaReady=true. Đã xem ảnh 360px; chỉ bản C còn nợ, A/B giữ tổng gốc và nợ 0.


## Cập nhật tuần 7 đợt 7 — 13/12/2026

Đã hoàn tác nhận cọc/bù nợ ghi nhầm trước quyết toán, giữ giao dịch gốc và liên kết reverses_event_id UNIQUE. Cọc đã bù phải đảo bù trước khi đảo nhận; công nợ/số dư cập nhật nguyên tử. UI bắt buộc lý do/xác nhận. Migration 1797152000000 đã áp dụng DB thử, giữ 28 bảng nghiệp vụ + 2 kỹ thuật. 66/66 unit, 14/14 E2E và 4 nhóm UI đạt; build/lint/preflight đạt. Bằng chứng tasks/week7-deposit-reversal-*.json và report/images/week7-deposit-reversal.

Đã thay SMTP stub bằng transport Nodemailer thực, bỏ log token/người nhận, kiểm 3 ca mock. Chưa gửi thư thật vì SMTP_USER/PASS trống. Probe Gemini thật với dữ liệu mô phỏng trả HTTP 403; chưa nghiệm thu AI. Công cụ trình duyệt không truy cập được Render/Aiven, chưa nâng DB hosting; không merge main. Đã hỏi bổ sung quyền truy cập/cấu hình cục bộ, không cần gửi mật khẩu vào chat. Bằng chứng tasks/week7-provider-check.json. TD-03/04 còn chuyển cọc gia hạn/điều chỉnh kỳ chốt và kiểm sâu tuần 8; TD-08 còn môi trường thật. Tuần 7 chưa hoàn tất, Word chưa xuất lại. Chi tiết báo cáo tuần 7 đợt 7.

## Hoàn thiện kiểm chatbot cơ bản — 15/12/2026

- Đối chiếu H01 PI 3.3/3.4 và W7-04: đã có provider thật, truy vấn phòng/giá và kiểm dự phòng khi provider lỗi bằng mock. Thêm metadata responseSource (llm, database-local, database-fallback, privacy-guard, insufficient-information), providerAttempted và providerFailed; không lưu exception thô, không backfill lịch sử. Không thay schema hay phản hồi public.
- Ba ca online đạt: chặn PII khách khác; SSE trả các token và done với giá nước đúng; GET phiên chat thuộc user bằng khách vãng lai trả 404. Dữ liệu câu hỏi/phiên mới đều mô phỏng; không sửa phòng/hợp đồng/hóa đơn.
- 71/71 unit, 12 suites; backend build và eslint phần sửa đạt. Bằng chứng tasks/week7-chat-provenance-unit-result.json, tasks/week7-chatbot-acceptance-live.json. Các ca online kiểm bản đang chạy trước sửa metadata; metadata mới cần kiểm lại sau deploy.
- SSE hiện chia câu trả lời sau khi sinh xong, chưa streaming token từ provider. Chưa tuyên bố đạt kiểm prompt injection toàn diện, p95 hoặc trọn bộ 10 câu AI H01. Các mục này kiểm tiếp tuần 8.
- W7-04 đạt phạm vi chatbot cơ bản. W7-03 còn chuyển cọc gia hạn/điều chỉnh kỳ đã chốt; W7-05 còn chốt bộ demo và xuất Word. Không đóng toàn bộ tuần 7.

## Chuyển cọc gia hạn — 15/12/2026

- Bổ sung POST /admin/contracts/:id/deposit-transfers và mục chuyển cọc trong Cọc / Quyết toán. Chỉ từ hợp đồng ended sang bản gia hạn trực tiếp active, cùng phòng, ngày nối tiếp và cùng người đại diện; không tự chuyển lúc kích hoạt.
- Hợp đồng cũ phải đủ hóa đơn/kỳ nước, hết nợ và preview.ready=true. Kiểm expectedVersion, số tiền nguyên dương không vượt số dư nguồn hoặc cọc thỏa thuận còn nhận ở đích.
- Khóa room → hợp đồng nguồn → đích → hóa đơn; hai bút toán deposit_transfer_out/in trong cùng transaction, idempotency trên nguồn và mã liên kết ở đích. Không tạo Payment, không coi là doanh thu hay hoàn tiền thực; sự kiện nguồn liên kết targetEventId, sự kiện đích ghi sourceContractId.
- Preview thêm depositTransferredIn/Out và renewalTarget. depositReceived ở đích gồm cọc chuyển vào; UI ghi rõ Cọc nhận và chuyển vào. Chưa hỗ trợ đảo chuyển cọc; endpoint đảo cọc hiện tại không chấp nhận hai loại sự kiện chuyển. Không thay/xóa bút toán để sửa sai.
- Kiểm DB thử riêng: 15/15 E2E gồm phân quyền, còn nợ, vượt số dư, sai đích, retry đồng thời, đổi payload cùng mã, số dư hai bên và không tạo phiếu thu. 71/71 unit; backend/frontend build và lint phần sửa đạt. UI 360/1280px mở đúng mục, chặn xác nhận thiếu điều kiện, không tràn ngang/pageerror; chưa kiểm click ghi chuyển cọc bằng browser.
- Bằng chứng tasks/week7-transfer-api-result.json, week7-transfer-unit-result.json, week7-transfer-browser-check.json. Không có migration mới; không ghi chuyển cọc trên hosting. Cần backend/frontend mới đồng bộ trước dùng, không rollback backend cũ sau phát sinh transfer vì công thức cũ không hiểu sự kiện chuyển.
- Nhật ký chatbot mới đã kiểm online: responseSource=llm, providerAttempted=true, providerFailed=false, nước đúng; tasks/week7-chat-provenance-hosting.json.
- TD-03 đã bổ sung chuyển cọc trong phạm vi trên; còn điều chỉnh kỳ đã chốt và hồi quy sâu tuần 8. W7-05 còn bộ demo cuối và Word; tuần 7 chưa hoàn tất toàn bộ.

## Hoàn tác chuyển cọc gia hạn — 18/12/2026

- API đảo giao dịch cọc hỗ trợ sự kiện chuyển đi trên hợp đồng nguồn. Tạo đồng thời hai bút toán đảo có liên kết, giữ nguyên lịch sử và không tạo phiếu thu tiền mặt.
- Chỉ quản trị được thao tác; hợp đồng nguồn phải ended, hợp đồng nhận chưa quyết toán và còn đủ số dư. Nếu cọc đã dùng khiến số dư thiếu, phải đối soát và hoàn tác khoản sử dụng trước. Không cho đảo riêng sự kiện chuyển vào.
- Kiểm MySQL trên schema thử độc lập: 15/15 E2E đạt, gồm thiếu quyền, retry đồng thời, mã lặp khác nội dung, đảo hai lần, thiếu số dư sau bù nợ, khôi phục số dư hai bên và chặn nguồn đã quyết toán. Bằng chứng: tasks/week7-transfer-reversal-api-result.json. Tất cả hồ sơ kiểm đều mô phỏng.
- Unit test đạt 71/71 (12 suites), bằng chứng tasks/week7-transfer-reversal-unit-result.json. Backend/frontend build và lint phần sửa đạt. Giao diện lịch sử bổ sung tên bút toán đảo chuyển; dùng thao tác Hoàn tác hiện có. Chưa kiểm thao tác ghi này bằng trình duyệt hoặc trên hosting.
- Không cần migration mới. Backend cũ không hiểu hai loại bút toán đảo mới; cần triển khai đồng bộ, không rollback về bản cũ sau khi đã ghi giao dịch đảo.
- W7-03/TD-03 còn điều chỉnh kỳ đã chốt. Rà mã xác nhận mốc điện của kỳ đã chốt vẫn bị khóa; hướng tiếp theo là chứng từ điều chỉnh có liên kết và số chênh lệch, giữ snapshot hóa đơn cũ, kiểm cả tăng/giảm công nợ và nước tổng 15.000 đồng/phòng/tháng. Đây là thiết kế dự kiến, chưa có API điều chỉnh kỳ.
- W7-05 còn bộ demo cuối và báo cáo Word. Tuần 7 chưa nghiệm thu toàn bộ; trạng thái này cập nhật các ghi chú “chưa hỗ trợ đảo chuyển” trong những đợt trước.

## Tuần 8 đợt đầu ngày 18/12/2026

Bắt đầu sớm theo H01 mục 9. Tạo schema MySQL riêng từ migration và seed: 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn; giữ bộ dữ liệu chatbot cố định. Bộ 10 câu đã phát hiện W8-B01: chuẩn hóa Đ/đ làm bộ lọc điều hòa trả rỗng. Đã sửa tại ToolRegistryService, chạy lại đạt.

Kết quả: 13/13 E2E chatbot (10 câu HTTP, trạng thái cập nhật cùng phiên, provider lỗi giả lập, quyền đọc/ghi phiên); 15/15 hồi quy nghiệp vụ tuần 7; 71/71 unit; backend build và lint phần sửa đạt. Bằng chứng tasks/week8-chatbot-api-result.json, week8-business-regression-result.json, week8-unit-result.json và week8-db-evidence.json; trước sửa lưu week8-chatbot-before-fix.json.

Đây là kiểm DB và nhánh local/fallback với provider giả lập, không phải 10 câu Gemini thật. Không sửa dữ liệu hosting. Chưa kiểm bản mới sau deploy, chưa nghiệm thu toàn bộ năm UC/mobile/p95/RAG. Tuần 7 vẫn còn điều chỉnh kỳ đã chốt, demo cuối và Word. Kế hoạch tasks/week8-plan.md; báo cáo report/weekly/TUAN_8_KIEM_THU_VA_SUA_LOI.md.

## Điều chỉnh bàn giao kỳ đã chốt và kiểm tuần 8 ngày 18/12/2026

Đã có POST /admin/room-month-charges/correct-handover và giao diện quản trị. Phạm vi: sửa chỉ số bàn giao giữa hai đoạn ở liên tục trong cùng kỳ đã chốt, giữ nguyên hai mốc ngoài, ngày ở và nước 15.000 đồng/phòng/tháng. Không sửa meter_events, contract.electricStartReading hoặc snapshot hóa đơn cũ. Phân bổ điện đã điều chỉnh là dữ liệu dùng khi lập hóa đơn thay thế cho kỳ đó.

Điều kiện: quản trị; expectedVersion đúng; mọi hóa đơn chưa hủy trong phòng/kỳ phải được xử lý trước; không có hợp đồng đã quyết toán; chỉ số mới nằm giữa hai mốc ngoài và khác giá trị cũ. Hóa đơn đã thu không được hủy để lách điều kiện. Điều chỉnh điện đầu/cuối kỳ, ngày ở, số tiền nước, hóa đơn đã thu hoặc đã quyết toán vẫn ngoài phạm vi này và cần chứng từ/đối soát riêng.

Lưu sự kiện room_month_corrected trong financial_events của hợp đồng bàn giao, amount=0, balanceBefore=balanceAfter. Đây là nhật ký điều chỉnh phân bổ, không phải thu/chi cọc. response_json giữ before/after, chargeId, boundaryDate và version; requestHash/idempotencyKey chống lặp. Transaction khóa phòng rồi hợp đồng; cập nhật hai phân bổ và nhật ký nguyên tử. Không thêm migration. UI hiển thị lịch sử và bắt buộc xác nhận.

Đã kiểm 15/15 E2E nghiệp vụ. Ví dụ 120→160→240 sửa thành 120→170→240: hóa đơn 645.000/1.290.000 đổi thành 680.000/1.255.000; tổng giữ 1.935.000, nước vẫn 5.000+10.000. Hóa đơn đã hủy giữ số cũ. Bằng chứng tasks/week7-handover-correction-result.json. UI 360/1280px qua luồng chốt, điều chỉnh, lưu lịch sử và sinh hóa đơn thay thế; tasks/week7-handover-correction-browser.json, ảnh report/images/week7-handover-correction. Chưa coi đây là xử lý mọi loại điều chỉnh tài chính.

Kiểm Gemini thật lần đầu trên bộ 10 phòng: 3 câu fallback, 4 câu LLM đạt, 1 câu bảo vệ riêng tư đạt, 2 câu cần xem lại; tasks/week8-live-ai-before-clarification.json. Phát hiện W8-B02: LLM tự hiểu tầng thấp là tầng 1. Đã thêm clarification-guard trước provider cho tầng mơ hồ/tổng chi phí thiếu điều kiện; giữ nguyên logic hỏi rõ đã có ở local. 73/73 unit đạt, tasks/week8-clarification-unit-result.json. Các lượt guard không được tính là gọi Gemini.

Đo GET /rooms cục bộ: 25 mẫu tuần tự sau 3 lượt làm nóng, p95=10,24ms, 0 lỗi; tasks/week8-read-performance.json ghi cấu hình máy/phương pháp. Đây không phải tải đồng thời hay p95 hosting/AI. Website và API công khai đều trả 200 ở lượt kiểm; API mất khoảng 24,8 giây. HTTP 200 không chứng minh đã deploy đúng commit.

### Kết quả Gemini sau sửa bước hỏi rõ

Lượt kiểm thứ hai ngày 18/12/2026: 10/10 câu đạt tiêu chí đã định nghĩa; AI01..06 và AI08 gọi Gemini thật (có token, nguồn llm), AI07/AI10 dùng clarification-guard, AI09 dùng privacy-guard. Đã đọc lại câu trả lời: giá, diện tích, sức chứa, tiện ích và thẻ phòng khớp fixture. Bằng chứng tasks/week8-live-ai-result.json. Đây là 7 lượt hỏi có provider trong bộ 10, không phải 10 lượt gọi Gemini. Lượt đầu có fallback vẫn được giữ để ghi nhận độ ổn định chưa tuyệt đối. Chưa nghiệm thu prompt injection/RAG toàn diện hoặc p95 AI.

Bản Word chưa xuất trong phiên này vì công cụ nạp workspace runtime/render của Documents không có. Nguồn Markdown là bản mới nhất; không coi bản Word tuần cũ đã đồng bộ.
