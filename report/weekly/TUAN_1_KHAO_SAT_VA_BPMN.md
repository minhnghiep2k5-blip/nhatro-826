> Cập nhật nối tiếp tuần 2: [PV-MP-01](PHONG_VAN_MO_PHONG_VA_GIA_DINH.md) đã chốt GT-01..14 cho mô phỏng. Các mục cần xác nhận thực địa trong hồ sơ này vẫn chưa được xác nhận ngoài đời. Công việc phụ thuộc được theo dõi trong [TD-01..10](../../tasks/theo-doi-cap-nhat-theo-tuan.md).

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
- **Quy mô mô phỏng:** Khu nhà trọ 3 tầng gồm **10 phòng cho thuê khép kín** (`P101`–`P302`), diện tích từ `16,5 m²` đến `28,0 m²`, đáp ứng 1–3 người/phòng. Tiện ích chung và giờ đóng cổng chưa có minh chứng xác nhận của chủ trọ, không suy ra từ tên phòng hoặc dữ liệu demo.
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
| `P302` | Phòng 302 - Studio cao cấp | 3 | 28,0 | 2.900.000 | 2.900.000 | 3 | Đã giữ chỗ |

### 1.3. Bảng đơn giá sử dụng trong hồ sơ mô phỏng

| Hạng mục | Phương thức tính | Đơn giá mẫu | Ghi chú |
|---|---|---:|---|
| Tiền điện | Theo công tơ riêng (`kWh`) | `3.500 đ/kWh` | Chốt chỉ số vào ngày `05` hằng tháng |
| Tiền nước | Cố định theo phòng | `15.000 đ/phòng/tháng` | Mỗi phòng thu một lần trong kỳ tháng |
| Wifi tốc độ cao | Theo phòng | `100.000 đ/phòng/tháng` | — |
| Vệ sinh / Rác thải | Theo đầu người | `20.000 đ/người/tháng` | — |
| Gửi xe máy | Theo số lượng xe | `50.000 đ/xe/tháng` | Theo số xe đăng ký; điều kiện bãi xe cần xác minh |
| Máy giặt chung | Theo đầu người | `50.000 đ/người/tháng` | — |

---


### 1.4. Phạm vi hoàn thành theo H01

| Căn cứ | Sản phẩm tuần 1 | Điều kiện đánh giá |
|---|---|---|
| Mục 9, dòng 1 | Form mẫu dữ liệu và BPMN | Có biểu mẫu, mô tả tác nhân, đầu vào/đầu ra và nhánh ngoại lệ |
| Mục 7, PI 1.1 | Khảo sát quy trình, thu thập hợp đồng, hóa đơn, thông tin phòng | Phân biệt chứng từ gốc đã ẩn danh với mẫu tự xây dựng |
| Kế hoạch bổ sung tuần 1 | Biên bản và quy trình để chủ trọ đối chiếu | Chỉ đánh dấu đã xác nhận khi có phản hồi hoặc bằng chứng |
| Mục 7, PI 1.2 và 1.3 | Đầu vào cho tuần 2–3 | Chưa dùng hồ sơ tuần 1 để tuyên bố đã nghiệm thu toàn bộ yêu cầu/UC |

### 1.5. Nhật ký nguồn và mức xác minh

| Mã | Nguồn | Điều đã biết | Điều chưa thể kết luận |
|---|---|---|---|
| KS-01 | H01, trang 2–4 | 5 UC, PI 1.1, sản phẩm và lịch tuần | Không quy định số phòng thực tế hoặc đơn giá |
| KS-02 | Ke-hoach-H01.md | Cách khảo sát, biểu mẫu và tiêu chí hoàn thành | Ví dụ đơn giá không thay thế xác nhận người dùng |
| KS-03 | Excel phản hồi bổ sung ngày 10/12/2026 | 18 dòng, 15 dòng giả lập, 3 dòng chưa xác minh | Chưa xác nhận danh tính người trả lời hoặc tính đại diện |
| KS-04 | Người dùng xác nhận trong trao đổi | Nước 15.000 đồng/phòng/tháng | Chưa có bảng giá hoặc biên bản chủ trọ ký |
| KS-05 | Bộ seed và hồ sơ MP-HĐ-01/MP-T10-01 | Có dữ liệu để diễn tập nghiệp vụ | Không phải hợp đồng, hóa đơn đã phát sinh ngoài thực tế |

Ngày bổ sung hồ sơ là 10/12/2026; khoảng 12–18/11/2026 là lịch dự kiến của tuần 1. Không ghi lùi ngày như đã đi khảo sát trong tuần đó. Các trạng thái phòng trong bảng là ảnh chụp kịch bản, không bắt buộc trùng dữ liệu đang thay đổi trên website.

### 1.6. Phiếu làm việc cần hoàn thiện khi khảo sát

- Mã phiếu KS-BB-01; ngày, địa điểm, hình thức trao đổi: [chưa xác nhận].
- Vai trò người cung cấp thông tin: [chủ trọ/người quản lý/khách thuê]; không công khai định danh trong báo cáo.
- Phạm vi đồng ý sử dụng biểu mẫu và ảnh: [chưa xác nhận].
- Tài liệu đã tiếp nhận: [mã tài liệu, ngày nhận, phiên bản, đã che thông tin cá nhân hay chưa].
- Nội dung được người cung cấp đồng ý: [ghi nguyên ý, ngày xác nhận, bằng chứng tham chiếu].
- Người lập ghi chép và người đối chiếu: [để trống đến khi thực hiện].

| Câu hỏi cần hỏi | Minh chứng cần lấy | Tác động đến hệ thống |
|---|---|---|
| Có bao nhiêu phòng, sức chứa và tiện ích từng phòng? | Phiếu phòng, ảnh có quyền sử dụng | UC1; không suy tiện ích từ tên |
| Ai cập nhật phòng trống, lúc nào giữ chỗ? | Mô tả xử lý một yêu cầu | UC1/UC2; duyệt yêu cầu và giữ chỗ là hai thao tác khác nhau |
| Giá thuê, cọc, thời hạn và điều kiện trả phòng? | Hợp đồng đã ẩn danh | UC3; điều khoản cấu hình theo thỏa thuận |
| Điện chốt ngày nào, dịch vụ tính theo đơn vị nào? | Bảng giá và phiếu báo tiền | UC4; phân biệt kWh, phòng, người, xe |
| Thu nước trong tháng đầu/cuối và khi đổi khách ra sao? | Quy tắc được chủ trọ xác nhận | Giữ 15.000 đồng/phòng/tháng; chưa tự suy quy tắc chia tháng |
| Ai xác nhận chuyển khoản, trả thiếu xử lý thế nào? | Phiếu thu/ghi nhận thanh toán đã ẩn danh | UC4; quét QR chưa đồng nghĩa đã thu tiền |
| Nội quy nào AI được công khai? | Nội quy đã duyệt và ngày hiệu lực | UC5; thiếu thông tin thì hỏi thêm/liên hệ chủ trọ |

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

## 3. Sơ đồ nghiệp vụ hiện trạng và phương án đề xuất

### 3.1. Sơ đồ BPMN 1 — Hiện trạng quản lý thủ công (AS-IS)

![Hình 1: Sơ đồ BPMN hiện trạng quản lý thủ công tại Nhà trọ 826 (AS-IS)](../images/bpmn_1_as_is_hien_trang.png)

**Mô tả theo Hình 1:** AS01 khách hỏi nhu cầu; AS02 chủ trọ đối chiếu và tư vấn; AS03 khách quyết định. Nhánh không đồng ý kết thúc lần liên hệ, nhánh đồng ý chuyển AS04 lập hợp đồng và ghi cọc riêng. Đến kỳ thu, AS05 ghi điện và tính phí, AS06 lập phiếu, AS07 khách kiểm tra và trả tiền, AS08 chủ trọ đối soát và ghi số dư. Chi tiết đầu vào, đầu ra và các ngoại lệ nằm ở mục 5. Kỳ sau lặp AS05–AS08. Đây là mô hình giả định chờ chủ trọ xác nhận.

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

### 3.4. Lưu đồ Mermaid hỗ trợ đọc quy trình

Các lưu đồ Mermaid dưới đây không phải tệp BPMN 2.0. Sơ đồ AS-IS chính tại Hình 1 dùng một pool với hai lane, luồng tuần tự nét liền, gateway loại trừ và sự kiện đầu/cuối. Các sơ đồ TO-BE là phương án đề xuất phục vụ tuần tiếp theo, không phải bằng chứng quy trình đang vận hành tại cơ sở.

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


## 5. Mô tả chi tiết hiện trạng và ngoại lệ để đối chiếu

Đây là mô hình AS-IS giả định dựa trên bài toán quản lý thủ công của H01, chưa phải biên bản quan sát thực địa. AI không tham gia AS-IS. Quy trình đề xuất trên website được tách ở mục 3.2–3.3.

| Bước | Người làm | Đầu vào | Việc thực hiện và đầu ra |
|---|---|---|---|
| AS01 | Khách | Nhu cầu thuê | Tìm thông tin, liên hệ chủ trọ hỏi phòng, giá, sức chứa |
| AS02 | Chủ trọ | Câu hỏi, danh sách phòng | Đối chiếu tình trạng, tư vấn và hẹn xem; đầu ra là thông tin để khách quyết định |
| AS03 | Khách | Thông tin và kết quả xem phòng | Đồng ý thì sang ký; không phù hợp thì kết thúc lần liên hệ, có thể bắt đầu lượt tìm mới |
| AS04 | Chủ trọ và khách | Phòng, hồ sơ khách, thỏa thuận | Ghi hợp đồng và cọc riêng; chỉ bàn giao khi hai bên thống nhất |
| AS05 | Chủ trọ | Hợp đồng, chỉ số đầu và cuối kỳ | Ghi điện, tính phòng, nước cố định và dịch vụ đã đăng ký |
| AS06 | Chủ trọ | Các khoản tính và kỳ thu | Lập phiếu báo tiền có tổng, hạn thu và thông tin đối chiếu |
| AS07 | Khách | Phiếu báo tiền | Kiểm tra và trả tiền mặt/chuyển khoản; gửi đề nghị đối chiếu khi có sai lệch |
| AS08 | Chủ trọ | Tiền đã nhận và bằng chứng thu | Ghi từng lần thu, tính còn nợ; kết thúc lượt thu, kỳ sau lặp AS05–AS08 |

| Ngoại lệ | Cách xử lý trong mô hình | Đầu vào cho tuần 2 |
|---|---|---|
| Phòng vừa hết trước khi ký | Kiểm tra lại, không hứa giữ phòng chỉ bằng tư vấn | Chặn ký trùng và cập nhật trạng thái |
| Chỉ số điện mới nhỏ hơn cũ | Dừng tính tiền, kiểm tra công tơ/ghi chép | Báo lỗi dữ liệu, không âm tiền điện |
| Khách phản ánh sai phiếu | Đối chiếu chỉ số, giá, dịch vụ và điều chỉnh trước khi phát hành | Tách hóa đơn nháp và phát hành |
| Khách trả thiếu hoặc nhiều lần | Ghi số thực nhận, giữ số dư | Lịch sử thanh toán và công nợ |
| Khách báo đã chuyển nhưng chưa đối soát | Chưa kết luận đã thanh toán | Chủ trọ xác nhận, không tự động gạch nợ vì quét QR |
| Chưa rõ nội quy/tiện ích | Không khẳng định, hỏi người quản lý | AI chỉ dùng dữ liệu có trong hệ thống |

## 6. Quyết định đồng bộ hồ sơ và hệ thống tuần 1

| Nội dung | Quyết định | Trạng thái |
|---|---|---|
| Nước 15.000 đồng/phòng/tháng | Giữ thống nhất phiếu mẫu, hóa đơn, bảng giá và chatbot | Đã có trong mã nguồn; lượng nước bằng 1 trên hóa đơn tháng |
| Thu nhiều lần | Giữ tổng, đã thu, còn nợ riêng; cọc không cộng vào tiền thuê tháng | Có trong mô hình và dịch vụ hóa đơn |
| Hợp đồng và thời hạn | Bỏ khẳng định cứng tối thiểu 6 tháng/cọc luôn bằng 1 tháng khỏi mẫu chung | Trường thời hạn, cọc và điều khoản do chủ trọ nhập |
| Vân tay, thú cưng, giờ yên lặng | Không ghi như thực tế đã xác minh | Cần bản nội quy; không sửa DB đang chạy bằng giả định mới |
| Nước tháng lẻ/đổi người thuê | Không tự mở rộng quy tắc thu theo người hoặc m³ | Câu hỏi KS-BB-01 còn chờ xác nhận |
| Phòng có điều hòa trong tên | Không tự gắn tiện ích chỉ dựa trên tên | Dữ liệu phòng cần đối chiếu trước khi nhập chính thức |
| FR/NFR, UC, kiến trúc, UI | Giữ ở tuần 2–5, tuần 1 chỉ cung cấp đầu vào | Không thêm chức năng ngoài 5 UC vì khảo sát mô phỏng |

## 7. Tiêu chí bàn giao tuần 1

- Đã đối chiếu PI 1.1 và tuần 1 mục 9 trên H01 gốc.
- Có phiếu thông tin phòng, hợp đồng, phiếu báo tiền, yêu cầu thuê và hồ sơ khách dạng mẫu.
- Có ví dụ P101 xuyên suốt, tổng 1.795.000 đồng, đã thu 1.500.000 đồng, còn 295.000 đồng.
- Có sơ đồ AS-IS, diễn giải tác nhân/đầu vào/đầu ra, các nhánh ngoại lệ và TO-BE đề xuất.
- Có phiếu ghi nhận khảo sát, danh mục nguồn, câu hỏi cần xác minh và đối chiếu website.
- Chưa đủ bằng chứng để xác nhận đã hoàn thành khảo sát thực địa. Cần mẫu hợp đồng, hóa đơn, bảng phòng đã ẩn danh và xác nhận của chủ trọ. Không ghi “100% hoàn thành PI 1.1” ở trạng thái này.
