# TUẦN 3 PHÂN TÍCH VÀ ĐẶC TẢ CHI TIẾT USE CASE

Sinh viên: Nguyễn Văn Nghiệp · DTC235180135 · KTPM K22B. GVHD: PGS.TS Nguyễn Văn Núi.
Lịch kế hoạch tuần 3: 26/11–02/12/2026. Ngày thực hiện rà soát và cập nhật: 10/12/2026, không ghi lùi ngày thực hiện.

## 1. Phạm vi và căn cứ

Theo mục 9 H01, đầu ra tuần 3 là đặc tả các Use Case chính, tương ứng phần chi tiết PI 1.3 trong mục 7. Theo yêu cầu bổ sung, tuần này kiểm tra và hoàn thiện sớm phần đủ căn cứ của PI 3.1–3.4. Không đồng nhất số tuần với mã PI và không đánh dấu nghiệm thu toàn hệ thống từ kết quả unit test.

Nguồn: H01 trang 2–3; 42 FR và 12 NFR tuần 2; PV-MP-01 với GT-01..14; mã nguồn và CSDL cục bộ ngày cập nhật. Phỏng vấn là mô phỏng; Excel có 15 dòng giả lập và 3 dòng chưa xác minh. Nước được người dùng xác nhận 15.000 đồng/phòng/tháng. Các giá khác trong ví dụ là giá demo.

Tài khoản, thông báo và dashboard là chức năng hỗ trợ, không tạo thêm UC chính. Tenant không phải role DB thứ ba: truy cập API khách thuê yêu cầu hồ sơ tenant liên kết còn hoạt động và quyền tham gia từng hợp đồng. Không khóa lịch sử chỉ vì hợp đồng đã kết thúc. Việc kiểm thử toàn luồng lịch sử tiếp tục TD-02/06.

| UC | Tác nhân | Yêu cầu | NFR trọng tâm |
|---|---|---|---|
| UC1 Phòng cho thuê | Guest, Customer, Tenant, Admin | FR-10..15 | 02, 03, 07, 08, 09 |
| UC2 Yêu cầu thuê | Customer, Admin | FR-20..25 | 01, 02, 03, 10 |
| UC3 Khách và hợp đồng | Admin, Tenant | FR-30..36 | 02, 04, 10 |
| UC4 Hóa đơn và thanh toán | Admin, Tenant | FR-40..48 | 02, 04, 10 |
| UC5 AI tư vấn | Guest, Customer, Tenant, Admin, LLM | FR-50..57 | 03, 05, 06, 07 |

Mỗi bước có mã M; nhánh thay thế A và ngoại lệ E trỏ tới bước phát sinh. API bên dưới có tiền tố /api/v1; đường dẫn giao diện không có tiền tố này. Mô tả mục tiêu nghiệp vụ được tách khỏi giới hạn triển khai hiện tại.

## 2. UC1 Quản lý phòng cho thuê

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

## 3. UC2 Quản lý yêu cầu thuê phòng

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

## 4. UC3 Quản lý khách thuê và hợp đồng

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

## 5. UC4 Quản lý hóa đơn và thanh toán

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
- UC4-A05 tại M04: Kỳ đầu/cuối hoặc đổi khách dùng quy tắc không thu trùng; quyết toán và phân bổ nước chưa hoàn thiện, theo mục 7.

**Ngoại lệ**

- UC4-E01 tại M02: Chỉ số giảm → MTR_001 (400); kỳ đã khóa do hóa đơn phát hành → MTR_002.
- UC4-E02 tại M03: Trùng kỳ/thiếu chỉ số → skipped với lý do INV_002/INV_003; thiếu giá cần báo INV_006.
- UC4-E03 tại M04/M05/A02: Sửa ngoài draft hoặc chuyển trạng thái trái phép → INV_004/INV_005 (400). Không hủy partially_paid/paid/overdue theo luồng hủy hiện tại.
- UC4-E04 tại M07: Vượt số dư → PAY_001 (400); hóa đơn không thể thu → PAY_002 (400).
- UC4-E05 tại M06: Không có quyền sở hữu → 404; tệp minh chứng không qua static công khai.

**Ví dụ kiểm tra:** phòng 1.500.000 + điện 40 × 3.500 + nước 15.000 + wifi 100.000 + rác 2 × 20.000 = 1.795.000 đồng. Thu 1.500.000 còn 295.000. Cọc ghi riêng. Giá điện/dịch vụ là demo.

**Hiện trạng:** unit test xác nhận nước theo phòng với 1/2/4 người, chống sinh lại, tháng đầu và thanh toán. Hàm tiền phòng mới xét startDate, chưa xử lý endDate; sinh tháng lấy hợp đồng active và giá hiệu lực hôm nay nên chưa đủ cho lập bù kỳ quá khứ. Phải bổ sung lựa chọn hợp đồng/giá theo kỳ và quyết toán ở TD-03.

## 6. UC5 AI Chatbot tư vấn thuê phòng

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

## 7. Quyết định nghiệp vụ cho các nhánh chưa hoàn thiện

Các quyết định dưới đây là đặc tả mô phỏng, chưa tuyên bố hệ thống đã triển khai.

- QD-01 (TD-02): Một ngày sử dụng và một đơn vị điện chỉ được tính một lần khi gia hạn/đổi hợp đồng. Bắt buộc giữ hợp đồng cũ và quyền đọc lịch sử. Tuần 4 chốt quy ước ngày kết thúc bao gồm/không bao gồm và thời điểm kích hoạt hợp đồng mới, rồi sửa công thức liên quan đồng bộ.
- QD-02 (TD-03): Tiền phòng tháng đầu/cuối tính theo ngày thực thuộc kỳ. Ví dụ tháng 30 ngày, thuê 10 ngày, giá 3.000.000 → 1.000.000; chỉ tính một lần. Điện lấy chỉ số bàn giao cuối và trừ phần đã lập hóa đơn; cọc đối chiếu riêng.
- QD-03 (TD-03): Giá nước vẫn 15.000 đồng/phòng/tháng. Với hai hợp đồng nối tiếp trong cùng kỳ không được thu 15.000 hai lần. Tuần 4 chốt cách phân bổ và làm tròn; trước khi có thiết kế, không tự sinh quyết toán như đã hỗ trợ tình huống đổi khách.
- QD-04 (TD-04): Hủy phải giữ lý do/lịch sử; chỉ một hóa đơn còn hiệu lực cho cùng hợp đồng/kỳ/loại. Không hủy hóa đơn đã thu một phần/đủ; xử lý khoản thu sai phải có vết trước. Khóa active_flag đã có; vẫn cần chứng minh tình huống cạnh tranh và hủy/lập lại trên DB thử nghiệm.
- QD-05 (TD-11): Kiểm tra phòng tại lúc gửi, duyệt và tạo hợp đồng. Duyệt không được vượt qua occupied/maintenance. Thiết kế thêm tính nguyên tử giữ chỗ, quyền giữ chỗ và chống gửi trùng đồng thời; không tự giải phóng phòng từ việc từ chối một yêu cầu bất kỳ.

## 8. Ma trận ca kiểm tra tuần 3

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

## 9. Kết quả làm sớm PI 3.1–3.4

| PI | Đã làm và kiểm chứng ngày 10/12/2026 | Phần chưa nghiệm thu |
|---|---|---|
| 3.1 Dữ liệu MySQL | Kết nối đọc MySQL 8.0.25; 24 bảng nghiệp vụ, thêm migrations/typeorm_metadata là bảng kỹ thuật; 34 FK, 8 CHECK, 20 UNIQUE trên schema; đã áp dụng InitSchema và MonthlyRoomWater. DDL invoices có active_flag và khóa duy nhất đúng tài liệu. | Dựng DB sạch, thử rollback/cạnh tranh, cập nhật thiết kế gia hạn/quyết toán tuần 4; không reset hoặc seed DB đang dùng. |
| 3.2 Server/client và tích hợp | Backend và frontend build thành công; frontend lint đạt. Hai trang công khai chạy trình duyệt với ba kích thước, không tràn ngang/lỗi JS. | Chưa thay thế kiểm tra đủ sáu màn hình, bàn phím, các luồng đăng nhập và hosting; tuần 5/6/8/9. |
| 3.3 Năm UC | Có đủ module; sửa duyệt phòng không còn phù hợp; thêm 7 ca, toàn bộ 45/45 unit test thuộc 8 suite đạt. | Gia hạn, quyết toán, kỳ quá khứ, phân bổ nước, hủy/thu đồng thời và giữ chỗ chưa đủ; TD-02/03/04/11. Không ghi 100% PI 3.3. |
| 3.4 Phi chức năng và AI | Kiểm lại unit test chặn truy cập chéo, PII, giá nước và bộ lọc AI; lỗi duyệt phòng bị chặn trước khi ghi/thông báo. | Provider thật, kiểm bảo mật toàn luồng, private file, rate limit qua proxy, p95 và audit chưa được nghiệm thu toàn bộ; TD-06/07/08. |

Bằng chứng lệnh và phạm vi nằm trong tasks/acceptance-report.md; dữ liệu kiểm giao diện tại tasks/week3-ui-check.json. Kết quả build không tự cập nhật tiến trình backend đang chạy bằng dist cũ; cần khởi động lại khi sử dụng bản mới. Không triển khai hoặc đẩy GitHub trong đợt này.

## 10. Tiến độ và bàn giao

Tuần 3 đã cập nhật đặc tả 5 UC với tiền/hậu điều kiện, bước chính, nhánh thay thế, ngoại lệ, mã lỗi, giới hạn thực tế và 36 ca kiểm tra có trạng thái. Chương 2 lấy cùng nội dung đặc tả; báo cáo tiến độ Word tuần 3 tóm tắt kết quả. Đây là hoàn thành đầu ra tài liệu tuần 3, không phải chứng nhận nghiệm thu sản phẩm.

Tuần 4 xử lý TD-02/03/04/09/11: ERD, sơ đồ lớp, kiến trúc và các quyết định ngày/điện/nước/giữ chỗ. Những phần triển khai an toàn có thể làm sớm sau khi chốt thiết kế; không phải đợi cứng đến tuần 7. Tuần 5 đối chiếu sáu màn hình và responsive; tuần 8 kiểm đầy đủ các ca CHỜ, tuần 9 kiểm môi trường triển khai. Sổ theo dõi liên tuần là nguồn trạng thái tiếp tục.
