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

### A. Biểu mẫu Hợp đồng thuê phòng trọ

```text
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                    Độc lập - Tự do - Hạnh phúc
                           -------------

                    HỢP ĐỒNG THUÊ PHÒNG TRỌ
                       Số: HD-2026-XXXX

Hôm nay, ngày ... tháng ... năm 202..., tại Nhà trọ 826, phường Phan Đình Phùng, TP. Thái Nguyên.
Chúng tôi gồm:

BÊN CHO THUÊ (BÊN A):
- Đại diện: Chủ Nhà trọ 826 | SĐT/Zalo: 0912345678
- Địa chỉ: Số 826, phường Phan Đình Phùng, TP. Thái Nguyên
- Tài khoản nhận thanh toán: 0912345678 — Ngân hàng MB Bank (VietQR)

BÊN THUÊ PHÒNG (BÊN B — Người đại diện hợp đồng):
- Họ và tên: ........................................   Ngày sinh: ..../..../......
- Số CCCD: ..........................................   Ngày cấp: ...../..../......  Nơi cấp: ..............
- Quê quán: .........................................   Số điện thoại: ....................................
- Danh sách người ở cùng (không vượt quá sức chứa phòng): ................................................

Điều 1. Đối tượng hợp đồng & Bàn giao ban đầu
- Mã phòng: .......... (Tầng: ..., Diện tích: ..... m², Tối đa: ... người)
- Chỉ số điện bàn giao: ......... kWh   |   Tiền nước: 15.000 đồng/phòng/tháng

Điều 2. Thời hạn hợp đồng: ...... tháng, từ ngày ..../..../202... đến ..../..../202... (tối thiểu 06 tháng).

Điều 3. Giá thuê, tiền đặt cọc & phương thức thanh toán
- Giá thuê: ................ VNĐ/tháng | Tiền đặt cọc: .................. VNĐ (01 tháng tiền phòng).
- Dịch vụ đăng ký: Wifi (100k/phòng) / Rác thải (20k/người) / Gửi xe (50k/xe) / Máy giặt (50k/người).
- Chốt điện nước ngày 05 hằng tháng; hạn đóng tiền trong 05 ngày. Tháng lẻ tính theo số ngày ở thực tế.

Điều 4. Quyền và nghĩa vụ: Thanh toán đúng hạn, khai báo tạm trú, đóng cổng 23:00, PCCC, không nuôi thú cưng.
Điều 5. Gia hạn & Thanh lý: Báo trước 30 ngày; chốt chỉ số cuối kỳ, quyết toán công nợ và hoàn trả tiền cọc.
Điều 6. Hiệu lực: Lập thành 02 bản có giá trị pháp lý như nhau.

       ĐẠI DIỆN BÊN A (CHỦ TRỌ)                  ĐẠI DIỆN BÊN B (KHÁCH THUÊ)
```

### B. Biểu mẫu Phiếu báo / Hóa đơn tiền phòng hằng tháng

```text
                         NHÀ TRỌ 826 — TP. THÁI NGUYÊN
             Số 826, phường Phan Đình Phùng | SĐT/Zalo: 0912345678

                   PHIẾU BÁO / HÓA ĐƠN TIỀN PHÒNG HẰNG THÁNG
                      Mã HĐ: INV-2026-XXXX   |   Kỳ: YYYY-MM

Phòng: P... - ..........................    Khách đại diện: ..........................
Ngày phát hành: ..../..../202...            Hạn thanh toán: ..../..../202...

STT | Hạng mục chi tiết                | Chỉ số / SL          | Đơn giá      | Thành tiền (VNĐ)
----+----------------------------------+----------------------+--------------+-----------------
 1  | Tiền thuê phòng kỳ YYYY-MM       | 1 tháng (hoặc ngày)  | ... đ        | ... đ
 2  | Tiền điện (Cũ: ... -> Mới: ...)  | ... kWh              | 3.500 đ      | ... đ
 3  | Tiền nước (cố định theo phòng)      | 1 phòng × 1 tháng    | 15.000 đ     | 15.000 đ
 4  | Dịch vụ (Wifi, Vệ sinh, Xe, Giặt)| Theo đăng ký         | ... đ        | ... đ
 5  | Phát sinh / Giảm trừ (nếu có)    | ...                  | ...          | ... đ
-----------------------------------------------------------------------------------------------
Tổng cộng: .......................... VNĐ | Đã thu: .............. VNĐ | Còn nợ: .............. VNĐ
VietQR: MB Bank (BIN 970422) — STK: 0912345678 — Chủ TK: CHU NHA TRO 826
```

### C. Biểu mẫu Phiếu đăng ký / Yêu cầu thuê phòng

```text
                       PHIẾU ĐĂNG KÝ / YÊU CẦU THUÊ PHÒNG
                       Mã yêu cầu: REQ-2026-XXXX

- Phòng quan tâm: [Mã phòng] - [Tên phòng] (Giá: .......... VNĐ/tháng)
- Họ và tên khách hàng: ................................   SĐT: ......................
- Ngày dự kiến vào ở: ..../..../202...                    Số người ở: ...... người
- Thời hạn thuê mong muốn: ...... tháng                    Lịch hẹn xem: .... ngày ..../..../202...
- Ghi chú: ....................................................................................
- Trạng thái: [ ] Chờ xử lý   [ ] Đã hẹn xem   [ ] Đã duyệt   [ ] Từ chối (Lý do: ...........)
```

### D. Biểu mẫu Hồ sơ khách thuê (Khai báo tạm trú)

```text
                    HỒ SƠ KHÁCH THUÊ PHÒNG — KHAI BÁO TẠM TRÚ
                            Mã hồ sơ: TNT-2026-XXXX

- Họ và tên: ........................................   Giới tính: [ ] Nam   [ ] Nữ
- Ngày sinh: ..../..../......                             SĐT: ......................
- Số CCCD (12 số): ..................................   Ngày cấp: ..../..../......  Nơi cấp: ....
- Quê quán / Thường trú: ......................................................................
- Nghề nghiệp / Trường học (VD: Sinh viên ICTU): ..............................................
- Đính kèm bảo mật (private): [Ảnh mặt trước CCCD]  [Ảnh mặt sau CCCD]
```

### E. Phiếu thông tin phòng cho thuê

| Nội dung | Giá trị minh họa |
|---|---|
| Phòng, tầng, diện tích | P101, tầng 1, 18 m² |
| Giá thuê và tiền cọc | 1.500.000 đồng/tháng, cọc 1.500.000 đồng |
| Sức chứa và trạng thái | 2 người, đang thuê |
| Dịch vụ đăng ký | Wifi cho 1 phòng và vệ sinh cho 2 người |
| Đối chiếu chứng từ | MP-HĐ-01, phiếu báo MP-T10-01 kỳ 10/2026 |


### Cập nhật phiên bản cục bộ ngày 10/12/2026

Bản điều chỉnh đã bổ sung bộ lọc, bộ ước tính chi phí, giao diện quản trị và xử lý thẻ phòng trong luồng chatbot. Tiền nước mới được tính một lần 15.000 đồng/phòng/tháng. Chỉ số nước cũ phục vụ tra cứu lịch sử. Giá và số tiền trên hóa đơn đọc từ dữ liệu lưu lúc lập.

Bộ xuất PDF dùng PDFKit cùng phông Noto Sans theo giấy phép OFL, hỗ trợ tiếng Việt, xuống dòng, nhiều trang và số trang. Hai chức năng tải hợp đồng và hóa đơn sử dụng bộ xuất chung. Kiểm chứng bản sửa được ghi tại tasks/acceptance-report.md. Các kết quả triển khai của bản trước cần được kiểm tra lại khi đưa phiên bản này lên hosting.
