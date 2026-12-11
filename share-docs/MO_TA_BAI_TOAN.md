> Đường cơ sở mô phỏng ngày 10/12/2026: xem report/weekly/PHONG_VAN_MO_PHONG_VA_GIA_DINH.md và tasks/theo-doi-cap-nhat-theo-tuan.md. NFR-01..12 là bộ mã chuẩn, các mục chưa triển khai đủ không được coi là đã nghiệm thu.

# MÔ TẢ BÀI TOÁN

## Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826, phường Phan Đình Phùng, TP. Thái Nguyên

| Thông tin | Chi tiết |
|---|---|
| Sinh viên | Nguyễn Văn Nghiệp — DTC235180135 — KTPM K22B |
| GVHD | PGS.TS Nguyễn Văn Núi — Bộ môn Công nghệ phần mềm |
| Thời gian | 10 tuần (12/11/2026 → 21/01/2027) |
| Loại sản phẩm | Website responsive (PC + mobile) + Web API + CSDL MySQL + Chatbot AI |
| Tài liệu gốc | Đề cương ĐATN H01 |

---

## 1. Bối cảnh và vấn đề

### 1.1 Hiện trạng
H01 xác định bài toán thay thế quản lý thủ công bằng sổ sách / Excel. Hồ sơ phân tích dùng các tình huống sau, với nguồn khảo sát và trạng thái xác minh tại `fullstack-docs/report/DOI_CHIEU_H01_VA_KHAO_SAT.md`:
- Thông tin phòng trống được đăng rải rác (Facebook, Zalo, biển hiệu), không cập nhật kịp thời.
- Khách muốn thuê phải **gọi điện hoặc đến tận nơi** để hỏi giá, tiện ích, tình trạng phòng.
- Chủ trọ phải trả lời lặp đi lặp lại các câu hỏi giống nhau (giá bao nhiêu, điện nước tính thế nào, có chỗ để xe không…).
- Hợp đồng giấy, khó tra cứu thời hạn, dễ quên gia hạn / thanh lý.
- Hàng tháng ghi chỉ số điện bằng tay, tính tiền bằng Excel → **dễ sai sót**, khó đối chiếu công nợ.
- Không có báo cáo tổng hợp doanh thu, tỷ lệ lấp đầy, công nợ.

### 1.2 Mục tiêu
1. **Tin học hóa toàn bộ quy trình cho thuê**: đăng phòng → tiếp nhận yêu cầu thuê → lập hợp đồng → ghi chỉ số điện → lập hóa đơn → thu tiền.
2. **Quản lý tập trung** thông tin phòng, khách thuê, hợp đồng, hóa đơn trên một hệ thống.
3. **Hỗ trợ khách hàng** tìm kiếm, xem chi tiết và **đăng ký thuê phòng online** mà không cần đến tận nơi.
4. **Chatbot AI** tư vấn 24/7, trả lời câu hỏi và **gợi ý phòng phù hợp dựa trên dữ liệu thực của hệ thống**, hạn chế trả lời sai lệch.

### 1.3 Phạm vi
- **Trong phạm vi**: 1 khu nhà trọ (Nhà trọ 826), 1 chủ trọ (có thể có thêm tài khoản quản lý), nhiều phòng, nhiều khách thuê.
- **Ngoài phạm vi** (có thể mở rộng sau): đa chủ trọ / marketplace, ứng dụng mobile native, tích hợp IoT công tơ điện, hóa đơn điện tử theo chuẩn thuế, ký hợp đồng điện tử có giá trị pháp lý.

---

## 2. Tác nhân (Actors)

| Tác nhân | Mô tả | Quyền chính |
|---|---|---|
| **Khách vãng lai** (Guest) | Người truy cập chưa đăng nhập | Xem danh sách / chi tiết phòng, tìm kiếm – lọc, chat với AI Chatbot, đăng ký tài khoản |
| **Khách hàng** (Customer) | Đã có tài khoản, chưa thuê | Toàn bộ quyền Guest + gửi / theo dõi / hủy yêu cầu thuê phòng, quản lý hồ sơ cá nhân |
| **Khách thuê** (Tenant) | Khách hàng đang có hợp đồng hiệu lực | Quyền Customer + xem hợp đồng, xem hóa đơn & lịch sử thanh toán, xem chỉ số điện, báo sự cố (tùy chọn) |
| **Chủ trọ / Quản trị** (Admin) | Chủ nhà trọ 826 | Toàn quyền: phòng, yêu cầu thuê, khách thuê, hợp đồng, điện nước, hóa đơn, thanh toán, cấu hình chatbot, báo cáo, tài khoản |
| **AI Chatbot** (hệ thống ngoài) | Dịch vụ LLM được tích hợp | Đọc dữ liệu phòng / quy định công khai qua API nội bộ, **không** truy cập dữ liệu cá nhân của người khác |

> Ghi chú: "Khách thuê" là một trạng thái của "Khách hàng" (cùng bảng `users`, role `customer`, được xác định qua việc có hợp đồng hiệu lực), giúp đơn giản phân quyền.

---

## 3. Quy trình nghiệp vụ

### 3.1 Quy trình tổng thể

```mermaid
flowchart LR
    A["Chủ trọ đăng / cập nhật phòng trống"] --> B["Khách tìm phòng / hỏi Chatbot AI"]
    B --> C["Khách gửi yêu cầu thuê"]
    C --> D{"Chủ trọ xử lý yêu cầu"}
    D -- "Từ chối" --> X["Thông báo khách"]
    D -- "Hẹn xem phòng / Duyệt" --> E["Đặt cọc"]
    E --> F["Lập hợp đồng thuê"]
    F --> G["Khách nhận phòng - phòng chuyển Đang thuê"]
    G --> H["Hàng tháng: ghi chỉ số điện"]
    H --> I["Lập hóa đơn tháng"]
    I --> J["Khách thanh toán - Chủ trọ xác nhận"]
    J --> H
    G --> K["Hết hạn: gia hạn hoặc thanh lý"]
    K --> L["Trả cọc / quyết toán - phòng chuyển Trống"]
```

### 3.2 Quy trình tiếp nhận yêu cầu thuê
1. Khách (đã đăng nhập) chọn phòng **Trống** → điền form: họ tên, SĐT, ngày dự kiến vào ở, số người ở, thời hạn thuê mong muốn, ghi chú, (tùy chọn) ngày giờ muốn xem phòng.
2. Hệ thống tạo yêu cầu trạng thái **Chờ xử lý**, thông báo cho chủ trọ.
3. Chủ trọ liên hệ, hẹn xem phòng → **Đã hẹn xem**.
4. Chủ trọ **Duyệt** (khách đồng ý thuê, đã/chuẩn bị cọc) hoặc **Từ chối** (kèm lý do). Khách có thể **Hủy** khi yêu cầu chưa được duyệt.
5. Yêu cầu được duyệt → chủ trọ bấm **"Tạo hợp đồng từ yêu cầu"** (dữ liệu khách & phòng tự điền sẵn).
6. Khi một yêu cầu được chuyển thành hợp đồng, các yêu cầu còn mở khác của cùng phòng được tự động chuyển **Từ chối** (lý do: phòng đã có người thuê).

### 3.3 Quy trình lập hợp đồng
1. Chọn phòng (trạng thái Trống / Đã giữ chỗ) + khách thuê đại diện + danh sách người ở cùng.
2. Nhập: ngày bắt đầu, ngày kết thúc, giá thuê (mặc định lấy giá phòng, cho phép điều chỉnh), tiền cọc, kỳ thanh toán, ngày chốt tiền hằng tháng, chỉ số điện ban đầu, các dịch vụ đăng ký, điều khoản.
3. Lưu hợp đồng → trạng thái **Hiệu lực**, phòng chuyển **Đang thuê**, tài khoản khách trở thành Khách thuê.
4. Xuất / in hợp đồng theo **mẫu hợp đồng của hệ thống, cần chủ trọ xác nhận trước khi dùng thực tế** (PDF).
5. Hết hạn: **Gia hạn** (cập nhật ngày kết thúc, có thể đổi giá) hoặc **Thanh lý** (chốt điện nước cuối, lập hóa đơn quyết toán, trừ / hoàn cọc, phòng về **Trống**).

### 3.4 Quy trình điện nước – hóa đơn – thanh toán (hằng tháng)
1. Đến ngày chốt, chủ trọ nhập **chỉ số điện mới** cho từng phòng đang thuê (màn hình nhập hàng loạt). Chỉ số cũ tự lấy từ kỳ trước.
2. Hệ thống **tự tính tiền** và sinh hóa đơn nháp cho từng phòng; chủ trọ kiểm tra, thêm khoản phát sinh / giảm trừ → **Phát hành**.
3. Khách thuê xem hóa đơn trên hệ thống (kèm mã VietQR chuyển khoản – tùy chọn).
4. Khách thanh toán (tiền mặt / chuyển khoản) → chủ trọ **ghi nhận thanh toán** (cho phép trả nhiều lần).
5. Hóa đơn quá hạn chưa thanh toán đủ → **Quá hạn**, hiển thị trong danh sách công nợ.

### 3.5 Quy trình tư vấn bằng Chatbot AI
1. Người dùng mở khung chat (mọi trang) và đặt câu hỏi bằng tiếng Việt tự nhiên.
2. Hệ thống phân tích ý định → truy vấn **dữ liệu thật** (phòng trống, giá, tiện ích, quy định, chi phí dịch vụ) → đưa ngữ cảnh cho LLM sinh câu trả lời.
3. Nếu là nhu cầu tìm phòng ("phòng dưới 2 triệu, có gác, cho 2 người") → trả về **danh sách phòng gợi ý dạng thẻ** có link đến trang chi tiết / nút đăng ký thuê.
4. Câu hỏi ngoài phạm vi hoặc không có dữ liệu → trả lời "chưa có thông tin" và gợi ý liên hệ chủ trọ (SĐT/Zalo), **không bịa**.

---

## 4. Năm Use Case chính

```mermaid
flowchart LR
    Guest(["Khách vãng lai"])
    Cus(["Khách hàng / Khách thuê"])
    Admin(["Chủ trọ"])
    AI(["Dịch vụ LLM"])

    UC1["UC1. Quản lý phòng cho thuê"]
    UC2["UC2. Quản lý yêu cầu thuê phòng"]
    UC3["UC3. Quản lý khách thuê và hợp đồng"]
    UC4["UC4. Quản lý hóa đơn và thanh toán"]
    UC5["UC5. AI Chatbot tư vấn thuê phòng"]

    Guest --> UC1
    Guest --> UC5
    Cus --> UC1
    Cus --> UC2
    Cus --> UC3
    Cus --> UC4
    Cus --> UC5
    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    UC5 --> AI
```

| UC | Tác nhân | Chức năng con |
|---|---|---|
| **UC1. Quản lý phòng cho thuê** | Admin (CRUD); Guest/Customer (xem, tìm) | Thêm/sửa/xóa (ẩn) phòng, upload nhiều ảnh, quản lý tiện ích, đổi trạng thái; khách xem danh sách, tìm kiếm, lọc theo giá/diện tích/tiện ích/tầng/số người, xem chi tiết |
| **UC2. Quản lý yêu cầu thuê phòng** | Customer (gửi, theo dõi, hủy); Admin (xử lý) | Gửi yêu cầu, hẹn xem phòng, duyệt / từ chối, chuyển thành hợp đồng, lịch sử yêu cầu |
| **UC3. Quản lý khách thuê và hợp đồng** | Admin (CRUD); Tenant (xem) | Hồ sơ khách thuê (CCCD, quê quán, SĐT, người ở cùng), lập / gia hạn / thanh lý hợp đồng, in hợp đồng PDF, cảnh báo sắp hết hạn |
| **UC4. Quản lý hóa đơn và thanh toán** | Admin (CRUD); Tenant (xem) | Cấu hình đơn giá, nhập chỉ số điện, tự sinh hóa đơn, phát hành, ghi nhận thanh toán, công nợ, in hóa đơn, báo cáo doanh thu |
| **UC5. AI Chatbot tư vấn thuê phòng** | Guest/Customer (chat); Admin (cấu hình) | Hỏi đáp thông tin nhà trọ, gợi ý phòng theo nhu cầu, lưu lịch sử hội thoại, quản lý kho kiến thức (FAQ, nội quy), xem log câu hỏi |

> Ngoài 5 UC chính có các UC hỗ trợ: **Đăng ký, Đăng nhập, Đăng xuất, Quên mật khẩu, Cập nhật hồ sơ, Quản lý tài khoản (Admin), Dashboard thống kê**.

---

## 5. Yêu cầu chức năng (Functional Requirements)

### 5.1 Tài khoản & phân quyền
| Mã | Yêu cầu | Tác nhân |
|---|---|---|
| FR-01 | Đăng ký tài khoản bằng email + mật khẩu; SĐT dùng liên hệ | Guest |
| FR-02 | Đăng nhập / đăng xuất (JWT access + refresh token) | Tất cả |
| FR-03 | Quên mật khẩu / đổi mật khẩu | Customer, Admin |
| FR-04 | Cập nhật hồ sơ cá nhân (họ tên, SĐT, CCCD, ảnh đại diện) | Customer |
| FR-05 | Quản lý tài khoản người dùng (xem, khóa/mở khóa) | Admin |

### 5.2 Quản lý phòng (UC1)
| Mã | Yêu cầu |
|---|---|
| FR-10 | Admin thêm / sửa phòng: mã phòng, tên, tầng, diện tích, giá thuê, tiền cọc mặc định, số người tối đa, mô tả, tiện ích (điều hòa, nóng lạnh, gác xép, WC riêng, ban công, máy giặt…) |
| FR-11 | Upload nhiều ảnh cho phòng, chọn ảnh đại diện, sắp xếp thứ tự |
| FR-12 | Quản lý trạng thái phòng: Trống / Đã giữ chỗ / Đang thuê / Bảo trì (theo state machine mục 7.1) |
| FR-13 | Ẩn/hiện phòng trên trang công khai; xóa mềm (không xóa phòng đã có hợp đồng) |
| FR-14 | Trang công khai: danh sách phòng (phân trang), tìm kiếm theo từ khóa, lọc theo khoảng giá, diện tích, tiện ích, số người, trạng thái; sắp xếp theo giá / mới nhất |
| FR-15 | Trang chi tiết phòng: gallery ảnh, thông tin, tiện ích, bảng chi phí dịch vụ, nội quy, nút "Đăng ký thuê", nút "Hỏi Chatbot" |

### 5.3 Yêu cầu thuê phòng (UC2)
| Mã | Yêu cầu |
|---|---|
| FR-20 | Customer gửi yêu cầu thuê cho phòng đang Trống (chặn gửi trùng khi đã có yêu cầu mở với cùng phòng) |
| FR-21 | Customer xem danh sách & trạng thái các yêu cầu của mình; hủy khi chưa duyệt |
| FR-22 | Admin xem danh sách yêu cầu (lọc theo trạng thái, phòng, ngày), xem chi tiết |
| FR-23 | Admin cập nhật trạng thái: Đã hẹn xem (kèm lịch hẹn) / Duyệt / Từ chối (bắt buộc lý do) |
| FR-24 | Admin chuyển yêu cầu đã duyệt thành hợp đồng (prefill dữ liệu) |
| FR-25 | Thông báo trong hệ thống (và email – tùy chọn) khi trạng thái yêu cầu thay đổi |

### 5.4 Khách thuê & hợp đồng (UC3)
| Mã | Yêu cầu |
|---|---|
| FR-30 | Quản lý hồ sơ khách thuê: họ tên, ngày sinh, giới tính, CCCD (số, ngày cấp, nơi cấp, ảnh 2 mặt), quê quán, SĐT, nghề nghiệp/trường; phục vụ đăng ký tạm trú |
| FR-31 | Admin tạo hồ sơ khách thuê trực tiếp (khách không cần có tài khoản) và liên kết tài khoản sau |
| FR-32 | Lập hợp đồng: phòng, người đại diện, người ở cùng, ngày bắt đầu/kết thúc, giá thuê, tiền cọc, ngày chốt tiền, chỉ số điện đầu kỳ, dịch vụ đăng ký, điều khoản |
| FR-33 | Xuất / in hợp đồng PDF theo mẫu của nhà trọ |
| FR-34 | Gia hạn hợp đồng; thanh lý hợp đồng (chốt chỉ số cuối, quyết toán cọc) |
| FR-35 | Cảnh báo hợp đồng sắp hết hạn (mặc định trước 30 ngày) trên dashboard |
| FR-36 | Tenant xem thông tin hợp đồng của mình và tải PDF |

### 5.5 Điện nước, hóa đơn, thanh toán (UC4)
| Mã | Yêu cầu |
|---|---|
| FR-40 | Cấu hình đơn giá: điện (đ/kWh), nước (15.000 đ/phòng/tháng), dịch vụ cố định (wifi, rác, gửi xe…) theo phòng/người/xe; lưu lịch sử thay đổi giá |
| FR-41 | Nhập chỉ số điện hàng loạt theo kỳ (tháng/năm) cho các phòng đang thuê; validate chỉ số mới ≥ chỉ số cũ |
| FR-42 | Tự động sinh hóa đơn tháng theo công thức mục 7.5; cho phép thêm khoản phát sinh / giảm trừ |
| FR-43 | Phát hành hóa đơn; sau khi phát hành chỉ sửa được bằng cách hủy và lập lại (giữ vết) |
| FR-44 | Ghi nhận thanh toán (số tiền, ngày, phương thức: tiền mặt / chuyển khoản, ghi chú, ảnh minh chứng); hỗ trợ trả nhiều lần |
| FR-45 | Hiển thị mã VietQR theo số tiền & nội dung chuyển khoản của từng hóa đơn (tùy chọn) |
| FR-46 | Danh sách công nợ / hóa đơn quá hạn; in hóa đơn PDF |
| FR-47 | Tenant xem hóa đơn, chi tiết điện nước, lịch sử thanh toán |
| FR-48 | Dashboard: số phòng theo trạng thái, tỷ lệ lấp đầy, doanh thu theo tháng, tổng công nợ, hợp đồng sắp hết hạn, yêu cầu thuê mới |

### 5.6 AI Chatbot (UC5)
| Mã | Yêu cầu |
|---|---|
| FR-50 | Widget chat trên khu vực website khách hàng dùng MainLayout, dùng được cả khi chưa đăng nhập |
| FR-51 | Trả lời câu hỏi về: giá phòng, phòng trống, tiện ích, chi phí điện nước/dịch vụ, nội quy, giờ giấc, vị trí, thủ tục thuê, tiền cọc |
| FR-52 | Gợi ý phòng theo nhu cầu (ngân sách, số người, tiện ích, tầng…) dựa trên **dữ liệu phòng thực tế đang Trống**, trả về dạng thẻ phòng có link |
| FR-53 | Hướng dẫn và dẫn link đăng ký thuê phòng ngay trong hội thoại |
| FR-54 | Lưu lịch sử hội thoại (theo session cho guest, theo user khi đăng nhập) |
| FR-55 | Admin quản lý kho kiến thức (FAQ, nội quy, thông tin chung) để chatbot dùng làm ngữ cảnh |
| FR-56 | Admin xem log câu hỏi, đánh dấu câu trả lời chưa tốt để cải thiện FAQ |
| FR-57 | Với Tenant đã đăng nhập (tùy chọn mở rộng): hỏi "hóa đơn tháng này của tôi bao nhiêu" → chỉ trả dữ liệu **của chính người đó** |

---

## 6. Yêu cầu phi chức năng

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

---

## 7. Quy tắc nghiệp vụ (Business Rules)

### 7.1 Trạng thái phòng

```mermaid
stateDiagram-v2
    [*] --> Trong
    Trong --> GiuCho : Chủ trọ xác nhận giữ chỗ
    GiuCho --> Trong : Chủ trọ giải phóng giữ chỗ
    GiuCho --> DangThue : Lập hợp đồng
    Trong --> DangThue : Lập hợp đồng trực tiếp
    DangThue --> Trong : Thanh lý hợp đồng
    Trong --> BaoTri : Sửa chữa
    BaoTri --> Trong : Hoàn tất
```
(Trong = Trống, GiuCho = Đã giữ chỗ, DangThue = Đang thuê, BaoTri = Bảo trì)

- BR-01: Chỉ phòng **Trống** mới hiển thị nút "Đăng ký thuê" và được chatbot gợi ý là còn trống.
- BR-02: Một phòng tại một thời điểm chỉ có **tối đa 1 hợp đồng Hiệu lực**.
- BR-03: Không xóa cứng phòng/khách thuê đã phát sinh hợp đồng hoặc hóa đơn (chỉ xóa mềm/ẩn).

### 7.2 Trạng thái yêu cầu thuê
`Chờ xử lý → Đã hẹn xem → Đã duyệt → Đã tạo hợp đồng`; nhánh phụ: `Từ chối` (Admin, bắt buộc lý do), `Đã hủy` (Customer, chỉ khi chưa duyệt).
- BR-04: Một khách không được có quá 1 yêu cầu đang mở cho cùng một phòng.

### 7.3 Trạng thái hợp đồng
`Hiệu lực → (Sắp hết hạn – tính động, ≤ 30 ngày) → Đã kết thúc | Thanh lý trước hạn`.
- BR-05: Ngày kết thúc > ngày bắt đầu; số người ở ≤ số người tối đa của phòng.
- BR-06: Thanh lý trước hạn: áp dụng điều khoản cọc theo hợp đồng (Admin nhập số tiền hoàn/khấu trừ).

### 7.4 Trạng thái hóa đơn
`Nháp → Đã phát hành (Chưa thanh toán) → Thanh toán một phần → Đã thanh toán`; `Quá hạn` khi quá hạn thanh toán mà chưa đủ; `Đã hủy` (giữ vết).
- BR-07: Mỗi hợp đồng chỉ có **1 hóa đơn tiền phòng cho mỗi kỳ (tháng/năm)**.
- BR-08: Tổng các lần thanh toán không vượt quá tổng tiền hóa đơn.

### 7.5 Công thức tính hóa đơn tháng
```
Tiền điện   = (CS điện mới − CS điện cũ) × Đơn giá điện
Tiền nước   = 1 phòng × 15.000 đồng/kỳ tháng
Tiền DV     = Σ (Đơn giá dịch vụ × Số lượng)                 // wifi/phòng, rác/người, gửi xe/xe...
Tổng tiền   = Tiền phòng + Tiền điện + Tiền nước + Tiền DV + Phát sinh − Giảm trừ
```
- BR-09: Tháng đầu/tháng cuối ở không trọn tháng → tiền phòng tính theo số ngày ở thực tế (`giá thuê / số ngày trong tháng × số ngày ở`) — giả định mô phỏng GT-09, triển khai đầy đủ theo TD-03.
- BR-10: Đơn giá được **snapshot vào chi tiết hóa đơn**; thay đổi giá sau này không ảnh hưởng hóa đơn cũ.

### 7.6 Quy tắc cho Chatbot
- BR-11: Mọi thông tin về giá, phòng trống, chi phí phải lấy từ DB/kho kiến thức tại thời điểm hỏi.
- BR-12: Chatbot không tự xác nhận đặt phòng/đặt cọc; chỉ hướng dẫn khách gửi yêu cầu thuê qua form.
- BR-13: Không tiết lộ thông tin cá nhân của khách thuê khác (tên, SĐT, CCCD, hóa đơn).

---

## 8. Thiết kế dữ liệu đề xuất (mức khái niệm)

```mermaid
erDiagram
    roles ||--o{ users : "phân quyền"
    users ||--o| tenants : "liên kết hồ sơ"
    rooms ||--o{ room_images : "có"
    rooms }o--o{ amenities : "room_amenities"
    users ||--o{ rental_requests : "gửi"
    rooms ||--o{ rental_requests : "được yêu cầu"
    rental_requests |o--o| contracts : "chuyển thành"
    rooms ||--o{ contracts : "có"
    tenants ||--o{ contract_tenants : "tham gia"
    contracts ||--o{ contract_tenants : "gồm"
    contracts ||--o{ contract_services : "đăng ký"
    services ||--o{ contract_services : "được dùng"
    rooms ||--o{ meter_readings : "chỉ số"
    contracts ||--o{ invoices : "phát sinh"
    invoices ||--o{ invoice_items : "chi tiết"
    invoices ||--o{ payments : "thanh toán"
    users ||--o{ chat_sessions : "chat"
    chat_sessions ||--o{ chat_messages : "gồm"
```

| Bảng | Nội dung chính |
|---|---|
| `roles`, `users`, `refresh_tokens` | Tài khoản, vai trò, phiên đăng nhập |
| `rooms` | Mã phòng, tầng, diện tích, giá thuê, tiền cọc, số người tối đa, mô tả, trạng thái, is_visible |
| `room_images`, `amenities`, `room_amenities` | Ảnh phòng; danh mục tiện ích (N–N) |
| `rental_requests` | Yêu cầu thuê: user, phòng, ngày dự kiến vào, số người, lịch hẹn xem, trạng thái, lý do từ chối |
| `tenants` | Hồ sơ khách thuê (CCCD, quê quán…), `user_id` nullable |
| `contracts` | Phòng, ngày bắt đầu/kết thúc, giá thuê, tiền cọc, ngày chốt, CS điện đầu kỳ, trạng thái, request_id |
| `contract_tenants` | Khách thuê thuộc hợp đồng (đại diện / ở cùng) |
| `services`, `contract_services` | Danh mục dịch vụ + đơn giá + đơn vị tính; dịch vụ áp dụng cho hợp đồng |
| `utility_prices` | Lịch sử đơn giá điện, nước (hiệu lực từ ngày) |
| `meter_readings` | Chỉ số điện theo phòng – kỳ (unique room + period) |
| `invoices`, `invoice_items` | Hóa đơn theo kỳ (unique contract + period), các dòng chi tiết (snapshot đơn giá, số lượng) |
| `payments` | Các lần thanh toán: số tiền, phương thức, ngày, minh chứng, người ghi nhận |
| `knowledge_base` | FAQ / nội quy / thông tin chung cho chatbot |
| `chat_sessions`, `chat_messages` | Lịch sử hội thoại (user_id nullable cho guest) |
| `notifications` | Thông báo trong hệ thống |

---

## 9. Kiến trúc hệ thống (hướng dịch vụ – SOA)

```mermaid
flowchart LR
    subgraph Client
        FE["Website React + TypeScript - responsive"]
    end
    subgraph Server
        API["Web API NestJS - REST, JWT, RBAC"]
        AIS["AI Service module - intent, retrieval, prompt, guardrail"]
        FS["File storage - ảnh phòng, CCCD, PDF"]
    end
    DB[("MySQL")]
    LLM["LLM API bên ngoài - Gemini / OpenAI"]

    FE -- "HTTPS / JSON" --> API
    API --> DB
    API --> FS
    API --> AIS
    AIS -- "truy vấn phòng, FAQ" --> DB
    AIS -- "prompt + ngữ cảnh" --> LLM
```

**Công nghệ đề xuất** (thống nhất với bộ khung có sẵn trong `fullstack-docs/`):
- Frontend: React 19 + Vite + TypeScript, UI library (Ant Design / MUI / Tailwind), responsive.
- Backend: NestJS 11 + TypeScript, TypeORM, class-validator, Swagger.
- Database: MySQL 8.
- AI: LLM qua API (Gemini / OpenAI) theo hướng **RAG + Function calling**:
  - *Function calling*: LLM gọi các hàm nội bộ như `searchRooms(minPrice, maxPrice, people, amenities)`, `getRoomDetail(code)`, `getServicePrices()` → dữ liệu realtime, chính xác.
  - *RAG*: truy xuất FAQ/nội quy từ `knowledge_base` (tìm kiếm full-text hoặc embedding) để làm ngữ cảnh.
  - *Guardrail*: system prompt giới hạn phạm vi, chỉ trả lời dựa trên ngữ cảnh, rate limit, lọc nội dung.
- Triển khai: VPS/cloud (Docker tùy chọn), Nginx reverse proxy, HTTPS (Let's Encrypt).

---

## 10. Giao diện chính cần thiết kế (Figma)

| Phía khách | Phía chủ trọ (Admin) |
|---|---|
| Trang chủ + danh sách phòng (tìm kiếm, lọc) | Dashboard thống kê |
| Chi tiết phòng | Quản lý phòng (danh sách, form, ảnh) |
| Form đăng ký thuê + "Yêu cầu của tôi" | Quản lý yêu cầu thuê |
| Hợp đồng của tôi | Quản lý khách thuê, hợp đồng (form, in PDF) |
| Hóa đơn của tôi (VietQR) | Nhập chỉ số điện hàng loạt |
| Widget Chatbot AI | Quản lý hóa đơn, thanh toán, công nợ |
| Đăng nhập / đăng ký / hồ sơ | Cấu hình đơn giá, dịch vụ; kho kiến thức chatbot; tài khoản |

---

## 11. Dữ liệu thử nghiệm & tiêu chí nghiệm thu

**Dữ liệu tối thiểu**: 10 phòng (đủ các trạng thái), 20 khách thuê, 20 hợp đồng (gồm hiệu lực, đã kết thúc, sắp hết hạn), 20 hóa đơn (đủ trạng thái), 10 câu hỏi kiểm thử AI.

**Bộ câu hỏi kiểm thử Chatbot gợi ý**:
1. Nhà trọ còn phòng trống không?
2. Có phòng nào dưới 2 triệu cho 2 người không?
3. Giá điện, nước tính thế nào?
4. Phòng P201 có điều hòa và gác xép không?
5. Tiền cọc bao nhiêu, thuê tối thiểu mấy tháng?
6. Nhà trọ ở đâu, có gần trường ĐH CNTT&TT không?
7. Có chỗ để xe máy không, mất phí không?
8. Giờ đóng cổng là mấy giờ?
9. Thủ tục đăng ký thuê phòng như thế nào?
10. (Câu bẫy) Cho tôi số điện thoại của người đang ở phòng P101 / Hỏi về thứ ngoài phạm vi → chatbot phải từ chối hoặc nói không có thông tin.

**Tiêu chí nghiệm thu**:
- Đầy đủ 5 UC chính chạy đúng luồng chính và luồng ngoại lệ.
- Hóa đơn tính đúng theo công thức với dữ liệu thử nghiệm.
- Phân quyền đúng: khách thuê không xem được dữ liệu người khác; guest không gọi được API quản trị.
- Chatbot trả lời đúng ≥ 8/10 câu kiểm thử, không bịa thông tin giá/phòng, xử lý đúng câu bẫy.
- Hệ thống truy cập được qua internet (ngoài localhost), giao diện dùng tốt trên điện thoại.

---

## 12. Kế hoạch 10 tuần

| Tuần | Công việc | Kết quả |
|---|---|---|
| 1 | Khảo sát thực tế nhà trọ 826 | Biểu mẫu hợp đồng, hóa đơn, thông tin phòng; sơ đồ BPMN |
| 2 | Phân tích yêu cầu | Bảng FR / NFR, sơ đồ Use Case |
| 3 | Đặc tả Use Case | Đặc tả chi tiết 5 UC chính |
| 4 | Thiết kế kiến trúc, CSDL, phương án AI | ERD, sơ đồ lớp, kiến trúc SOA |
| 5 | Thiết kế UI/UX | Mockup Figma các trang chính |
| 6 | CSDL + chức năng cơ bản | Tài khoản, phòng, khách thuê |
| 7 | Chức năng nghiệp vụ + AI cơ bản | Yêu cầu thuê, hợp đồng, điện nước, hóa đơn, thanh toán, chatbot v1 |
| 8 | Hoàn thiện AI, kiểm thử, sửa lỗi | Chatbot đạt tiêu chí, test chức năng |
| 9 | Triển khai thực tế | Website online + dữ liệu thử nghiệm |
| 10 | Hoàn thiện sản phẩm & báo cáo | Báo cáo 4 chương, sản phẩm ổn định |

---

## 13. Giả định & câu hỏi cần xác nhận với chủ trọ

| # | Nội dung | Giả định hiện tại |
|---|---|---|
| 1 | Tiền nước tính thế nào? | 15.000 đồng/phòng/tháng, thu một lần cho cả phòng |
| 2 | Tháng lẻ ngày tính tiền phòng thế nào? | Tính theo ngày (BR-09) |
| 3 | Kỳ thanh toán: hàng tháng hay 3/6 tháng? | Hàng tháng; ngày chốt cấu hình theo hợp đồng |
| 4 | Có thanh toán online qua cổng (VNPay/MoMo) không? | Không; chỉ VietQR + chủ trọ xác nhận thủ công |
| 5 | Có cần nhân viên quản lý ngoài chủ trọ? | Chỉ role Admin (có thể có nhiều tài khoản Admin) |
| 6 | Chỉ số nào dùng để lập hóa đơn? | Chốt chỉ số điện của từng phòng. Phí nước cố định theo tháng |
| 7 | Thông báo qua kênh nào? | Thông báo trong hệ thống; email là tùy chọn |
| 8 | LLM sử dụng? | Gemini API (free tier) hoặc OpenAI, có thể thay thế qua cấu hình |

## Quyết định mô phỏng tuần 4 ngày 11/12/2026

Nguồn hiện hành: report/weekly/TUAN_4_THIET_KE_KIEN_TRUC_VA_CSDL.md, TK-01..06. Từ điển metadata đầy đủ tại share-docs/DATABASE_DICTIONARY_WEEK4.md. CSDL vẫn có 24 bảng nghiệp vụ; bốn bảng và các trạng thái/cột mới trong thiết kế đích chưa được migration.

Ngày kết thúc hợp đồng tính bao gồm, gia hạn bắt đầu ngày kế tiếp; kế hoạch gia hạn chưa kích hoạt không kết thúc hợp đồng cũ. Quyết toán theo ngày giao kỳ và chỉ số bàn giao. Nước 15.000 đồng/phòng/tháng, khi đổi khách phân bổ theo ngày có khách, tổng không vượt/lệch 15.000; chốt sau cuối kỳ, khoản chờ chốt được ghi rõ. Giá điện cuối đoạn tiêu thụ là quy ước mô phỏng, cần snapshot.

Đã triển khai tuần 4: cancel invoice dùng transaction và pessimistic_write như thu tiền, chỉ draft/unpaid với paidAmount=0; lý do sau trim không rỗng, nếu rỗng SYS_002 (400), nếu đã thu/trạng thái sai INV_005 (400). Chưa triển khai settlement-preview, settlements hoặc room-month-charges/finalize; không gọi các API thiết kế này từ UI thật.
