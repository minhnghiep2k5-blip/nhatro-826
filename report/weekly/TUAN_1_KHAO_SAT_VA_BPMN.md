# TUẦN 1: HỒ SƠ KHẢO SÁT NHÀ TRỌ 826 — BỘ MÔ PHỎNG

## Cập nhật từ tài liệu bổ sung ngày 10/12/2026

Đối chiếu với đề cương H01, kế hoạch thực hiện và tệp phản hồi được cung cấp. Tệp có 18 phản hồi, gồm 15 dòng gắn nhãn GIẢ LẬP và 3 dòng chưa xác minh nguồn. Dữ liệu dùng để xây dựng tình huống và tiêu chí kiểm tra. Phí nước được người dùng xác nhận là 15.000 đồng/phòng/tháng.

Chi tiết nguồn, số đếm, quyết định nghiệp vụ và ma trận PI nằm tại [Đối chiếu H01 và khảo sát](../DOI_CHIEU_H01_VA_KHAO_SAT.md). Quy tắc phí nước áp dụng cho cả phòng trong kỳ tháng.


> **Đề tài:** Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên
> **Sinh viên thực hiện:** Nguyễn Văn Nghiệp — MSSV: `DTC235180135` — Lớp: `KTPM K22B` — SĐT: `0369695642` — Email: `dtc235180135@ictu.edu.vn`
> **Giảng viên hướng dẫn:** PGS.TS Nguyễn Văn Núi — Bộ môn Công nghệ phần mềm — SĐT: `0964719929` — Email: `nvnui@ictu.edu.vn`
> **Tham chiếu Đề cương H01:** Mục 6 & 7 (`PI 1.1`), Mục 9 (`STT 1 — Tuần 1: Khảo sát thực tế`)
> **Thời gian thực hiện kế hoạch:** Tuần 1 (12/11/2026 → 18/11/2026)

---

## 1. Phạm vi khảo sát và nguồn dữ liệu

Mục 9 H01 xếp khảo sát thực tế vào Tuần 1. Hồ sơ sau mô phỏng một chu kỳ thuê để chuẩn bị biểu mẫu và sơ đồ. Tên đề tài, địa bàn và các nhóm nghiệp vụ lấy từ H01. Quy mô, tình trạng phòng, lịch chốt và đơn giá dưới đây là dữ liệu minh họa. Hồ sơ hiện có chưa kèm biên bản làm việc hoặc chứng từ gốc của cơ sở.

### 1.1. Thông tin chung khu nhà trọ
- **Tên cơ sở:** Nhà trọ 826
- **Địa bàn theo H01:** Nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên.
- **Quy mô mô phỏng:** Khu nhà trọ 3 tầng gồm **10 phòng cho thuê khép kín** (`P101`–`P302`), diện tích từ `16,5 m²` đến `28,0 m²`, đáp ứng 1–3 người/phòng; sân để xe máy có mái che, khóa cổng vân tay, camera an ninh 24/7, giờ đóng cổng `23:00` hằng ngày.
- **Nhóm khách trong kịch bản:** Sinh viên các trường đại học khu vực TP. Thái Nguyên và người đi làm trẻ.

### 1.2. Thông tin 10 phòng trong kịch bản mô phỏng

| Mã phòng | Tên / Đặc điểm phòng | Tầng | Diện tích (m²) | Giá thuê (VNĐ/tháng) | Tiền cọc (VNĐ) | Số người tối đa | Trạng thái mẫu |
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

### 1.3. Bảng đơn giá sử dụng trong hồ sơ mô phỏng

| Hạng mục | Phương thức tính | Đơn giá mẫu | Ghi chú |
|---|---|---:|---|
| Tiền điện | Theo công tơ riêng (`kWh`) | `3.500 đ/kWh` | Chốt chỉ số vào ngày `05` hằng tháng |
| Tiền nước | Cố định theo phòng | `15.000 đ/phòng/tháng` | Mỗi phòng thu một lần trong kỳ tháng |
| Wifi tốc độ cao | Theo phòng | `100.000 đ/phòng/tháng` | — |
| Vệ sinh / Rác thải | Theo đầu người | `20.000 đ/người/tháng` | — |
| Gửi xe máy | Theo số lượng xe | `50.000 đ/xe/tháng` | Sân có mái che + camera 24/7 |
| Máy giặt chung | Theo đầu người | `50.000 đ/người/tháng` | — |

---

## 2. Biểu mẫu nghiệp vụ dùng trong khảo sát mô phỏng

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
- Điện thoại / Zalo: 0912345678
- Tài khoản nhận thanh toán: 0912345678 — Ngân hàng MB Bank (VietQR)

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
- Thời hạn thuê: ...... tháng, từ ngày ..../..../202... đến hết ngày ..../..../202... (tối thiểu 06 tháng).

Điều 3. Giá thuê, tiền đặt cọc & phương thức thanh toán
- Giá thuê phòng: ................ VNĐ/tháng (cố định trong thời hạn hợp đồng).
- Tiền đặt cọc: .................. VNĐ (tương đương 01 tháng tiền phòng).
- Dịch vụ đăng ký: Wifi / Rác thải / Gửi xe / Máy giặt theo bảng giá công khai của Nhà trọ 826.
- Ngày chốt chỉ số điện: Ngày 05 hằng tháng; Hạn thanh toán: Trong vòng 05 ngày kể từ ngày phát hành.
- Nếu tháng đầu/cuối ở không trọn tháng: Tiền phòng tính theo tỷ lệ số ngày ở thực tế trong tháng.

Điều 4. Quyền và nghĩa vụ của Bên B
- Thanh toán đúng hạn bằng tiền mặt hoặc chuyển khoản VietQR; cung cấp CCCD để đăng ký tạm trú.
- Tuân thủ nội quy Nhà trọ 826: giờ đóng cổng 23:00, giữ trật tự sau 22:30, không nuôi thú cưng, PCCC.

Điều 5. Gia hạn & Thanh lý hợp đồng
- Trước khi hết hạn 30 ngày, hai bên trao đổi gia hạn hoặc thông báo trả phòng.
- Khi thanh lý đúng hạn, Bên A chốt chỉ số điện cuối kỳ, khấu trừ công nợ/hư hỏng (nếu có) và hoàn trả tiền cọc.

Điều 6. Hiệu lực hợp đồng
- Hợp đồng lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên giữ 01 bản.

       ĐẠI DIỆN BÊN A (CHỦ TRỌ)                  ĐẠI DIỆN BÊN B (KHÁCH THUÊ)
         (Ký và ghi rõ họ tên)                      (Ký và ghi rõ họ tên)
```

### 2.2. Biểu mẫu Hóa đơn / Phiếu báo tiền phòng hằng tháng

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
 2  | Tiền điện (Cũ: ... → Mới: ...)   | ... kWh              | 3.500 đ      | ... đ
 3  | Tiền nước (cố định theo phòng)      | 1 phòng × 1 tháng    | 15.000 đ     | 15.000 đ
 4  | Dịch vụ (Wifi, Vệ sinh, Xe, Giặt)| Theo đăng ký         | ... đ        | ... đ
 5  | Phát sinh / Giảm trừ (nếu có)    | ...                  | ...          | ... đ
-----------------------------------------------------------------------------------------------
Tổng cộng phải thanh toán: ...................................................... VNĐ
Đã thanh toán: ...................... VNĐ   |   Còn lại: ...................... VNĐ

Thông tin chuyển khoản VietQR:
- Ngân hàng: MB Bank (BIN: 970422) | STK: 0912345678 | Chủ TK: CHU NHA TRO 826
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

## 3. Sơ đồ quy trình nghiệp vụ chuẩn BPMN 2.0 (AS-IS & TO-BE) & Mô tả chi tiết

### 3.1. Sơ đồ BPMN 1 — Hiện trạng quản lý thủ công (AS-IS)

![Hình 1: Sơ đồ BPMN hiện trạng quản lý thủ công tại Nhà trọ 826 (AS-IS)](../images/bpmn_1_as_is_hien_trang.png)

**Mô tả chi tiết quy trình hiện trạng (AS-IS):**
1. **Bước 1 — Tìm kiếm thông tin:** Khách có nhu cầu xem tin đăng rời rạc trên Facebook, Zalo hoặc biển hiệu trước cổng nhà trọ, sau đó gọi điện hoặc nhắn tin cho chủ trọ hỏi giá thuê, diện tích và tiện ích.
2. **Bước 2 — Tư vấn thủ công:** Chủ trọ trả lời lặp lại từng tin nhắn; thông tin phòng trống dễ chậm trễ nếu vừa có người đặt cọc.
3. **Bước 3 — Xem phòng & ký hợp đồng giấy:** Nếu khách đến xem và đồng ý thuê (nhánh `Có` tại Gateway), hai bên viết tay hợp đồng giấy và chủ trọ chụp ảnh CCCD lưu rời rạc trên điện thoại; nếu không phù hợp (nhánh `Không`), khách quay lại tìm nguồn khác.
4. **Bước 4 — Ghi chỉ số & thu tiền:** Cuối kỳ, chủ trọ đi từng phòng ghi tay chỉ số điện vào sổ, nhập lại vào file Excel để tính tiền, phát phiếu giấy/nhắn Zalo cho khách và đối chiếu công nợ thủ công — dễ nhầm chỉ số, sai công thức và khó thống kê doanh thu.

### 3.2. Sơ đồ BPMN 2 — Tìm phòng, Tư vấn AI Chatbot & Tiếp nhận yêu cầu thuê (TO-BE)

![Hình 2: Sơ đồ BPMN quy trình Tìm phòng, Tư vấn AI Chatbot và Yêu cầu thuê (TO-BE)](../images/bpmn_2_tim_phong_yeu_cau_ai.png)

**Mô tả chi tiết quy trình nghiệp vụ mới (TO-BE — Nhóm UC1, UC2, UC5):**
1. **Bước 1 — Tiếp cận thông tin (`Guest`):** Khách truy cập website Nhà trọ 826, tại Gateway rẽ nhánh chọn một trong hai cách tìm phòng:
   - *Nhánh lọc trực tiếp:* Xem các phòng trống, lọc theo khoảng giá, số người và tiện ích. Có thể sắp xếp theo diện tích.
   - *Nhánh tư vấn AI:* Nhập câu hỏi tiếng Việt tự nhiên vào Widget Chatbot AI 24/7.
2. **Bước 2 — Xử lý AI Grounded (`Hệ thống + AI Chatbot`):** Hệ thống nhận câu hỏi, kiểm tra bộ lọc PII (`BR-13`), gọi Function Calling truy vấn dữ liệu phòng trống và bảng giá realtime từ MySQL (`BR-11`) kết hợp truy xuất RAG từ bảng `knowledge_base`, sau đó trả lời kèm thẻ phòng bấm xem được ngay (không tự xác nhận đặt phòng — `BR-12`).
3. **Bước 3 — Gửi yêu cầu thuê (`Customer` → `Hệ thống`):** Khi chọn được phòng phù hợp, khách đăng nhập (hoặc đăng ký nhanh) và gửi Phiếu yêu cầu thuê. Hệ thống kiểm tra phòng phải đang `available` (`BR-01`) và chặn gửi trùng nếu khách đã có yêu cầu đang mở cho cùng phòng (`BR-04`), lưu trạng thái `pending` và phát thông báo cho Chủ trọ.
4. **Bước 4 — Xử lý yêu cầu (`Chủ trọ Admin`):** Chủ trọ xem yêu cầu, cập nhật lịch hẹn xem (`scheduled`), sau đó quyết định **Từ chối** (`rejected`, bắt buộc nhập lý do) hoặc **Duyệt** (`approved`, tùy chọn giữ chỗ `reserved`) để chuyển tiếp sang quy trình Lập hợp đồng. Khách nhận thông báo tự động ở mọi lần chuyển trạng thái.

### 3.3. Sơ đồ BPMN 3 — Lập Hợp đồng, Chốt chỉ số điện, Sinh Hóa Đơn & Thanh Toán VietQR (TO-BE)

![Hình 3: Sơ đồ BPMN quy trình Hợp đồng, Điện nước, Hóa đơn và Thanh toán VietQR (TO-BE)](../images/bpmn_3_hop_dong_hoa_don_vietqr.png)

**Mô tả chi tiết quy trình nghiệp vụ mới (TO-BE — Nhóm UC3, UC4):**
1. **Bước 1 — Tạo hồ sơ khách & lập hợp đồng (`Admin` → `Hệ thống`):** Chủ trọ tiếp nhận hồ sơ khách thuê (lưu ảnh CCCD 2 mặt vào vùng lưu trữ bảo mật `private`) và lập hợp đồng mới (hoặc điền sẵn từ yêu cầu đã duyệt). Hệ thống mở Transaction kèm khóa `pessimistic_write` trên dòng phòng để đảm bảo tối đa 1 hợp đồng `active`/phòng (`BR-02`), kiểm tra số người ở `<= max_occupants` (`BR-05`), tự động từ chối các yêu cầu mở khác của cùng phòng, chuyển phòng sang `occupied` và xuất Hợp đồng PDF chuẩn Nhà trọ 826.
2. **Bước 2 — Chốt chỉ số điện & phát hành hóa đơn (`Ngày 05 hằng tháng`):** Chủ trọ nhập chỉ số điện hàng loạt; hệ thống tự lấy chỉ số cũ, kiểm tra `CS mới >= CS cũ` (`MTR_001`), chặn trùng kỳ (`BR-07`), tính tiền theo công thức chuẩn có hỗ trợ tháng lẻ ngày (`BR-09`) và lưu **Snapshot đơn giá** vào `invoice_items` (`BR-10`). Khi phát hành, hóa đơn kèm mã **VietQR động** được gửi tới tài khoản Khách thuê (`/my/invoices`).
3. **Bước 3 — Thanh toán & đối soát (`Tenant` → `Admin`):** Khách thuê xem chi tiết hóa đơn, tải PDF và quét mã VietQR chuyển khoản. Chủ trọ đối soát và ghi nhận thanh toán trong Transaction + khóa `invoices`, hỗ trợ trả nhiều đợt nhưng không vượt tổng nợ (`BR-08`), tự cập nhật Dashboard KPI. Cron Job tự đánh dấu hóa đơn `overdue` khi quá hạn.
4. **Bước 4 — Gia hạn hoặc Thanh lý (`Gateway cuối vòng đời`):** Trước khi hết hạn 30 ngày, hệ thống nhắc gia hạn. Nếu khách tiếp tục thuê, hợp đồng được gia hạn sang kỳ mới; nếu trả phòng, chủ trọ thực hiện **Thanh lý** (chốt chỉ số cuối, khấu trừ/hoàn tiền cọc theo `BR-06`, giải phóng phòng về trạng thái `available`).

### 3.4. Phụ lục mã nguồn Mermaid chi tiết (tương ứng các bước trong BPMN)

#### 3.4.1. Luồng hiện trạng AS-IS

```mermaid
flowchart TD
    subgraph KH["Khách tìm / thuê phòng"]
        K1["Tìm thông tin trọ qua Facebook, Zalo hoặc biển hiệu"]
        K2["Nhắn tin / gọi điện hỏi giá, phòng trống, giờ giấc"]
        K3["Đến xem phòng trực tiếp và đặt cọc tiền mặt"]
        K4["Nhận phiếu thu giấy / nhắn tin đối chiếu tiền phòng"]
    end

    subgraph CT["Chủ Nhà trọ 826"]
        C1["Trả lời lặp lại nhiều tin nhắn hỏi thông tin cơ bản"]
        C2["Ghi tay hợp đồng giấy, chụp ảnh CCCD lưu rời rạc"]
        C3["Đi từng phòng ghi tay chỉ số điện vào sổ"]
        C4["Nhập Excel tính tiền thủ công — dễ nhầm công thức/giá"]
        C5["Nhắn tin nhắc nợ từng phòng và gạch sổ thủ công"]
    end

    K1 --> K2 --> C1 --> K3 --> C2 --> C3 --> C4 --> K4 --> C5
```

#### 3.4.2. Luồng TO-BE: Tìm phòng, Tư vấn AI Chatbot & Yêu cầu thuê

```mermaid
flowchart TD
    subgraph Guest["Khách vãng lai / Khách hàng (Guest / Customer)"]
        G1(["Bắt đầu: Truy cập Website Nhà trọ 826"])
        G2["Xem danh sách phòng và lọc theo giá, diện tích, tiện ích"]
        G3["Hỏi đáp trực tiếp trên Widget Chatbot AI 24/7"]
        G4{"Phòng có trống và phù hợp?"}
        G5["Đăng nhập / Đăng ký tài khoản và gửi Yêu cầu thuê phòng"]
        G6["Theo dõi trạng thái yêu cầu hoặc Hủy nếu chưa duyệt"]
    end

    subgraph SYS["Hệ thống Web + AI Chatbot"]
        S1["Lấy dữ liệu phòng và bảng giá realtime từ MySQL (BR-11)"]
        S2["Truy xuất FAQ / Nội quy từ Knowledge Base (ngram RAG)"]
        S3["Kiểm tra Guardrail PII (BR-13) và gợi ý thẻ phòng (BR-12)"]
        S4["Kiểm tra phòng trống và chống gửi trùng yêu cầu (BR-04)"]
        S5["Lưu yêu cầu 'pending' và phát thông báo cho Chủ trọ"]
    end

    subgraph Admin["Chủ trọ (Admin)"]
        A1{"Xử lý yêu cầu thuê"}
        A2["Hẹn xem phòng ('scheduled')"]
        A3["Từ chối ('rejected', nhập rõ lý do)"]
        A4["Duyệt ('approved', tùy chọn giữ chỗ 'reserved')"]
        A5(["Chuyển sang quy trình Lập hợp đồng"])
    end

    G1 --> G2
    G1 --> G3 --> S1
    G3 --> S2
    S1 --> S3
    S2 --> S3
    S3 --> G4
    G2 --> G4
    G4 -- "Không" --> G2
    G4 -- "Có" --> G5 --> S4 --> S5 --> A1
    G5 -.-> G6
    A1 -- "Không phù hợp" --> A3
    A1 -- "Hẹn lịch" --> A2 --> A1
    A1 -- "Đồng ý thuê" --> A4 --> A5
```

#### 3.4.3. Luồng TO-BE: Lập, Gia hạn & Thanh lý Hợp đồng

```mermaid
flowchart TD
    subgraph Admin["Chủ trọ (Admin)"]
        A1(["Bắt đầu: Chọn Yêu cầu đã duyệt hoặc Lập trực tiếp"])
        A2["Nhập/chọn hồ sơ khách thuê & CCCD bảo mật private"]
        A3["Nhập ngày thuê, giá chốt, cọc, người ở cùng, chỉ số đầu kỳ"]
        A4{"Hành động vòng đời HĐ"}
        A5["Gia hạn hợp đồng (cập nhật ngày kết thúc / giá mới)"]
        A6["Thanh lý hợp đồng (chốt chỉ số cuối, khấu trừ/hoàn cọc BR-06)"]
        A7["Xuất / In Hợp đồng PDF chuẩn Nhà trọ 826"]
    end

    subgraph SYS["Hệ thống Backend (Transaction + Lock)"]
        S1["Mở Transaction + Khóa pessimistic_write dòng phòng (BR-02)"]
        S2["Kiểm tra không có HĐ active trùng & số người <= max_occupants (BR-05)"]
        S3["Lưu HĐ 'active' (snapshot giá thuê), phòng -> 'occupied'"]
        S4["Tự động từ chối các yêu cầu mở khác của cùng phòng"]
        S5["Cron Job cảnh báo HĐ sắp hết hạn <= 30 ngày"]
        S6["Cập nhật HĐ 'terminated' và trả phòng về 'available'"]
    end

    subgraph Tenant["Khách thuê (Tenant)"]
        T1["Nhận thông báo và xem Hợp đồng của tôi (/my/contracts)"]
        T2["Tải file Hợp đồng PDF cá nhân"]
    end

    A1 --> A2 --> A3 --> S1 --> S2 --> S3 --> S4 --> T1 --> T2
    S3 --> A7
    S3 --> S5 --> A4
    A4 -- "Gia hạn" --> A5
    A4 -- "Thanh lý" --> A6 --> S6
```

#### 3.4.4. Luồng TO-BE: Chốt chỉ số điện, Hóa đơn & VietQR

```mermaid
flowchart TD
    subgraph Admin["Chủ trọ (Admin)"]
        A1(["Ngày 05 hằng tháng: Mở màn hình Nhập chỉ số hàng loạt"])
        A2["Nhập chỉ số điện mới cho các phòng đang thuê"]
        A3["Kiểm tra hóa đơn nháp, thêm phát sinh/giảm trừ nếu có"]
        A4["Bấm Phát hành hóa đơn"]
        A5["Đối chiếu chuyển khoản / tiền mặt & Ghi nhận thanh toán"]
    end

    subgraph SYS["Hệ thống Tính cước & Thanh toán"]
        S1["Validate CS mới >= CS cũ (MTR_001) & lấy CS cũ kỳ trước"]
        S2["Sinh hóa đơn (BR-07), lưu Snapshot đơn giá (BR-10) & ngày lẻ (BR-09)"]
        S3["Sinh mã VietQR NAPAS đúng số tiền + nội dung CK"]
        S4["Transaction + Lock invoices: Kiểm tra không vượt nợ (BR-08)"]
        S5["Cập nhật trạng thái 'partially_paid' / 'paid' và Dashboard KPI"]
        S6["Cron Job tự đánh dấu 'overdue' nếu quá hạn chưa trả đủ"]
    end

    subgraph Tenant["Khách thuê (Tenant)"]
        T1["Nhận thông báo hóa đơn mới (/my/invoices)"]
        T2["Xem chi tiết điện nước, tải PDF & quét mã VietQR thanh toán"]
    end

    A1 --> A2 --> S1 --> S2 --> A3 --> A4 --> S3 --> T1 --> T2 --> A5 --> S4 --> S5
    S3 -. "Quá hạn thanh toán" .-> S6
```

## 4. Đối chiếu kết quả Tuần 1 với H01 và website

| Nghiệp vụ | Sản phẩm chuẩn bị cho PI 1.2 và PI 1.3 | Điểm đối chiếu trong website |
|---|---|---|
| UC1. Quản lý phòng cho thuê | Phiếu phòng là đầu vào cho yêu cầu công khai phòng trống, giá và sức chứa. | Danh sách và chi tiết phòng, quản trị phòng |
| UC2. Quản lý yêu cầu thuê phòng | Phiếu yêu cầu ghi phòng, ngày vào ở, số người và quyết định của chủ trọ. | Đăng ký từ chi tiết phòng, Yêu cầu của tôi, quản trị yêu cầu |
| UC3. Quản lý khách thuê và hợp đồng | Hợp đồng liên kết phòng với đại diện và người ở cùng, ghi thời hạn và tiền cọc. | Quản lý khách thuê, hợp đồng của chủ trọ và của người thuê |
| UC4. Quản lý hóa đơn và thanh toán | Phiếu báo tiền liên kết hợp đồng, kỳ thu, chỉ số, đơn giá, số đã thu và còn lại. | Nhập chỉ số điện, quản trị hóa đơn, hóa đơn của tôi |
| UC5. AI Chatbot tư vấn thuê phòng | Trợ lý tra cứu phòng trống, chi phí theo đơn vị và nội quy, dẫn khách đến trang chi tiết. | Khung chat và thẻ gợi ý phòng |

Bảo mật được xét qua quyền xem hợp đồng, hóa đơn và dữ liệu cá nhân. Hiệu năng được xét qua thời gian tải danh sách và thời gian phản hồi câu hỏi AI. Tính dễ sử dụng được xét qua khả năng tìm phòng, gửi yêu cầu và theo dõi kết quả trên điện thoại. Đây là đầu vào của bảng yêu cầu Tuần 2.

Theo mục 9, bảng yêu cầu chức năng, phi chức năng và sơ đồ UC là kết quả Tuần 2. Đặc tả luồng chính, nhánh thay thế và ngoại lệ cho năm UC thuộc Tuần 3. Hồ sơ hiện tại lần lượt nằm ở `TUAN_2_PHAN_TICH_YEU_CAU_VA_USE_CASE.md` và `TUAN_3_DAC_TA_USE_CASE.md`.
