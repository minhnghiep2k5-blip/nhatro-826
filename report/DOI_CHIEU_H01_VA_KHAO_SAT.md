# Kết quả kiểm giao diện PI 2.3 ngày 11/12/2026

Đã dùng Playwright theo đồng ý của người dùng để kiểm sáu mockup ở 360/768/1280px (18 tổ hợp), native validation và bảy nhóm luồng. Ảnh mới ở report/images/week5-browser. Website online public kiểm danh sách/chi tiết/chat; React cục bộ với API fixture kiểm hủy hóa đơn và bàn phím. Không có pageerror. Đã bổ sung vòng focus Modal, build/lint đạt; Vercel triển khai thành công commit 70665cc. PI 2.3 hoàn thành đầu ra thiết kế nội bộ; TD-07 còn hiệu năng, TD-04 còn tranh chấp MySQL và các phần nghiệp vụ chưa triển khai vẫn theo lịch tuần 6–8. Không coi đây là nghiệm thu GVHD hoặc kiểm LLM thật. Các mục dưới giữ lịch sử.

# Cập nhật PI 2.3 tuần 5 ngày 11/12/2026

Đã bổ sung sáu mockup HTML theo H01, bảng trạng thái và luồng khách gửi/chủ trọ hẹn xem mẫu theo Ke-hoach-H01. Chương 3 mục 3.3 và báo cáo tuần 5 đồng bộ. Frontend build/lint, 13 kiểm logic đạt; chưa nghiệm thu trực quan, bàn phím và ảnh bản mới do công cụ trình duyệt không kết nối. Không dùng ảnh cũ chứng minh bản mới. planned/closing/chốt nước là thiết kế chưa có API; nước 15.000 đồng/phòng/tháng. Chi tiết report/weekly/TUAN_5_THIET_KE_GIAO_DIEN.md. Phần dưới giữ lịch sử đối chiếu.

# Đối chiếu H01 và dữ liệu khảo sát Nhà trọ 826

Cập nhật ngày 10/12/2026. Tài liệu liên kết đề cương H01, kế hoạch bổ sung, dữ liệu phản hồi và phiên bản mã nguồn cục bộ để theo dõi phạm vi cùng minh chứng kiểm tra.

## Nguồn và quyết định nghiệp vụ

- Đề cương H01 của Nguyễn Văn Nghiệp, mục 7, 8 và 9 là cơ sở về sản phẩm, cấu trúc báo cáo và lộ trình. Bản nguồn nằm trong thư mục sources.
- Kế hoạch Ke-hoach-H01.md bổ sung cách thực hiện từng tuần. Ví dụ nước 4 × 15.000 đồng trong tài liệu nguồn đã được thay bằng quy tắc người dùng xác nhận, 15.000 đồng/phòng/tháng.
- Tệp khảo sát có 18 dòng trả lời và 15 câu hỏi, ngoài cột thời gian. Có 15 dòng chứa nhãn GIẢ LẬP, còn 3 dòng chưa được xác minh nguồn gốc. Các số đếm dưới đây mô tả chính tệp đã cung cấp.
- Câu trả lời về nước tính theo người nằm trong nhóm giả lập. Hệ thống áp dụng 15.000 đồng cho cả phòng mỗi kỳ tháng.
- Gửi yêu cầu cần tài khoản để theo dõi và kiểm tra quyền. Chủ trọ xác nhận lịch xem, duyệt yêu cầu và lập hợp đồng. Phòng chuyển đang thuê khi lập hợp đồng có hiệu lực.
- Giá thuê, phí điện, dịch vụ, thời gian chốt và chính sách cọc trong dữ liệu demo cần được đối chiếu với chủ trọ khi dùng thực tế.

## Kết quả mô tả tệp phản hồi

| Câu hỏi và lựa chọn | Toàn tệp 18 dòng | Có nhãn giả lập 15 dòng | Chưa xác minh 3 dòng |
|---|---:|---:|---:|
| Câu 1 · Người đã hoặc đang thuê tại 826 | 8 | 6 | 2 |
| Câu 1 · Người đã hỏi hoặc xem phòng tại 826 | 5 | 5 | 0 |
| Câu 1 · Người có kinh nghiệm tìm hoặc thuê phòng ở nơi khác | 3 | 3 | 0 |
| Câu 1 · Chủ trọ hoặc người trực tiếp quản lý nhà trọ 826 | 2 | 1 | 1 |
| Câu 2 · Zalo hoặc Facebook | 7 | 6 | 1 |
| Câu 2 · Gặp trực tiếp | 5 | 4 | 1 |
| Câu 2 · Điện thoại | 4 | 4 | 0 |
| Câu 2 · Website hoặc ứng dụng | 2 | 1 | 1 |
| Câu 12 · Tìm phòng còn trống theo nhu cầu | 5 | 4 | 1 |
| Câu 12 · Tra cứu điện nước, hóa đơn và thanh toán | 4 | 3 | 1 |
| Câu 12 · Theo dõi khách thuê và hợp đồng | 3 | 2 | 1 |
| Câu 12 · Gửi và theo dõi yêu cầu thuê | 3 | 3 | 0 |
| Câu 12 · Hỏi đáp và tư vấn chọn phòng | 3 | 3 | 0 |
| Câu 14 · Thông báo phần chưa xác minh và hướng dẫn liên hệ chủ trọ | 8 | 7 | 1 |
| Câu 14 · Gợi ý phòng khác có thông tin đã xác minh | 7 | 5 | 2 |
| Câu 14 · Hỏi thêm nếu nhu cầu của tôi chưa rõ | 3 | 3 | 0 |
| Câu 15 · Thông tin cá nhân, hợp đồng và hóa đơn chỉ hiển thị cho người có quyền | 4 | 3 | 1 |
| Câu 15 · Tra cứu nhanh khi tìm phòng hoặc xem hóa đơn | 4 | 2 | 2 |
| Câu 15 · Thông tin giá và trạng thái phòng chính xác, cập nhật | 4 | 4 | 0 |
| Câu 15 · Dễ thao tác trên điện thoại | 4 | 4 | 0 |
| Câu 15 · Giao diện dễ hiểu, ít bước thao tác | 2 | 2 | 0 |

Câu 3 là câu nhiều lựa chọn. Những đáp án có dấu phẩy bên trong, như “Chi phí điện, nước và dịch vụ”, được nhận diện theo toàn bộ nhãn lựa chọn.

| Thông tin mong muốn khi chọn phòng | Số dòng lựa chọn trên 18 |
|---|---:|
| Giá thuê và tiền cọc | 9 |
| Chi phí điện, nước và dịch vụ | 9 |
| Phòng còn trống | 9 |
| Diện tích và số người ở | 6 |
| Tiện ích trong phòng | 8 |
| Hình ảnh thực tế | 5 |
| Vị trí | 7 |

## Từ phản hồi đến chức năng và ca kiểm tra

| Nguồn | Yêu cầu triển khai | Minh chứng kiểm tra |
|---|---|---|
| Câu 3 và 12 | UC1 lọc giá thuê, số người, tiện ích, diện tích và tầng | Đổi bộ lọc, URL và danh sách cùng cập nhật. Giá và trạng thái lấy từ API. |
| Câu 8 và 13 | UC4 công khai đơn giá, ước tính chi phí trong chi tiết phòng | P101 1.500.000 + 40 × 3.500 + 15.000 + 100.000 + 2 × 20.000 = 1.795.000 đồng. |
| Câu 5, 6 và 13 | UC2 gửi yêu cầu, hẹn xem, duyệt và chuyển hợp đồng | Khách theo dõi trạng thái. AI hướng dẫn liên hệ khi hỏi giữ phòng hoặc ngày nhận tương lai. |
| Câu 7, 9, 10 và 11 | UC3, UC4 hợp đồng, hóa đơn PDF và ghi nhận từng lần thu | PDF tiếng Việt nhiều trang, hóa đơn hiển thị tổng, đã thu và còn phải thu. |
| Câu 14 | UC5 hỏi thêm khi thiếu dữ kiện và lấy giá từ dữ liệu hiện hành | Hỏi tổng chi phí phải làm rõ điện và dịch vụ. Câu về phòng tương lai cần chủ trọ xác nhận. |
| Câu 15 | NFR phân quyền, chính xác và dùng trên điện thoại | Kiểm tra API có xác thực, khung nhìn 360 px, hộp thoại và chatbot dùng được bằng bàn phím. |

## Ma trận truy vết các PI của H01

| PI | Phạm vi H01 | Tài liệu và mã nguồn | Tình trạng minh chứng |
|---|---|---|---|
| 1.1 | Biểu mẫu, BPMN, quy trình | TUAN_1_KHAO_SAT_VA_BPMN.md, Chương 2, sources | Hồ sơ mô phỏng và phản hồi được cung cấp. Cần xác minh các minh chứng thực địa. |
| 1.2 | Yêu cầu chức năng, phi chức năng | TUAN_2_PHAN_TICH_YEU_CAU_VA_USE_CASE.md | Có mã yêu cầu và tiêu chí đối chiếu bổ sung. |
| 1.3 | Sơ đồ UC và đặc tả 5 UC | TUAN_2, TUAN_3, images/uc_1_tong_quat.png | Có sơ đồ tổng quát và đặc tả. |
| 2.1 | Lớp thực thể, ERD và quan hệ | TUAN_4, share-docs/DATABASE.md, backend/src/core/database | Có 24 bảng, khóa, từ điển và migration phí nước. |
| 2.2 | UML kiến trúc hướng dịch vụ | TUAN_4, Chương 3, sơ đồ kiến trúc và tuần tự AI | React, NestJS Web API, MySQL, dịch vụ AI và các dịch vụ nghiệp vụ. |
| 2.3 | Sáu màn hình chính | TUAN_5_MOCKUP.html, mã frontend, ảnh giao diện | Có mockup và website cục bộ được chỉnh lại theo dữ liệu bổ sung. |
| 3.1 | Thi công MySQL | Migrations, base.seed.ts, demo-pi42.seed.ts | Migration có phiên bản và seed phục vụ thử nghiệm. |
| 3.2 | Web, API và responsive | frontend/src, backend/src, Dockerfile | Hai bản build cùng kiểm tra trình duyệt. |
| 3.3 | Năm UC và chuỗi nghiệp vụ | room, rental-request, tenant, contract, billing, chatbot | Kiểm thử nghiệp vụ và thử các màn hình trên dữ liệu cục bộ. |
| 3.4 | Quyền, hiệu năng, AI bám dữ liệu | Guards, tests, tasks/acceptance-report.md | Kết quả mới ghi riêng trong phần kiểm chứng, tiếp tục đo môi trường triển khai ở tuần 8–9. |
| 4.1 | Website và API trên hosting/server | deploy/DEPLOY_GUIDE.md | Có hướng dẫn và địa chỉ của bản trước. Bản sửa ngày 10/12 mới kiểm chứng cục bộ. |
| 4.2 | Bộ dữ liệu thử và 10 câu AI | Seed PI 4.2, báo cáo kiểm thử | Dữ liệu thử dự kiến 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn. Kiểm tra kết quả theo dữ liệu tại lần chạy. |

## Lịch và tiến độ

Tuần 2 của mục 9 tương ứng phân tích yêu cầu và sơ đồ UC, liên quan PI 1.2 và một phần PI 1.3. PI 2.1 và 2.2 thuộc phần thiết kế ở Tuần 4, PI 2.3 thuộc Tuần 5. Các tài liệu thiết kế được đối chiếu đồng thời để giữ thống nhất với chức năng triển khai.

| Tuần | Khoảng ngày theo kế hoạch | Nội dung và trạng thái |
|---|---|---|
| 1 | 12–18/11/2026 | Đã rà soát PI 1.1, bổ sung KS-BB-01, mô tả AS01–AS08, ngoại lệ và biểu mẫu; chưa có xác nhận thực địa. |
| 2 | 19–25/11/2026 | Chốt PV-MP-01, 42 FR, 12 NFR, sơ đồ 5 UC và sổ TD-01..10; đặc tả chi tiết tiếp tục tuần 3. |
| 3 | 26/11–02/12/2026 | Có đặc tả 5 UC, đối chiếu quy tắc phí nước và AI. |
| 4 | 03–09/12/2026 | Có thiết kế dữ liệu và SOA, cập nhật cách tính nước theo phòng. |
| 5 | 10–16/12/2026 | Chỉnh website, bộ lọc, ước tính chi phí, chatbot, giao diện quản trị và PDF. |
| 6–8 | 17/12/2026–06/01/2027 | Tiếp tục kiểm thử tích hợp, đo hiệu năng, xác minh dữ liệu và hoàn thiện lỗi còn lại. |
| 9–10 | 07–21/01/2027 | Triển khai phiên bản mới, đối chiếu PI, nghiệm thu và hoàn thiện báo cáo. |


## Đường cơ sở mô phỏng và cập nhật liên tuần

[Phỏng vấn PV-MP-01](weekly/PHONG_VAN_MO_PHONG_VA_GIA_DINH.md) chốt GT-01..14 trong phạm vi mô phỏng. [Tuần 2](weekly/TUAN_2_PHAN_TICH_YEU_CAU_VA_USE_CASE.md) là nguồn bảng 42 FR và 12 NFR có tiêu chí. Bộ mã NFR đã thống nhất với mô tả bài toán; các số đo cũ không phải nghiệm thu NFR mới. [TD-01..10](../tasks/theo-doi-cap-nhat-theo-tuan.md) ghi từng phụ thuộc và tuần quay lại. Giữ chỗ dùng nhãn Đã giữ chỗ, không đồng nghĩa Đã cọc.

## Cập nhật tuần 3 ngày 10/12/2026

PI 1.3: đã cập nhật chi tiết 5 UC và 36 ca kiểm tra, đồng bộ Chương 2. PI 3.1–3.4: kiểm sớm theo hồ sơ tuần 3; MySQL hiện hành có 24 bảng nghiệp vụ, build hai phía đạt, 45 unit test đạt, kiểm hai trang công khai ở ba kích thước đạt. Chưa chốt nghiệm thu toàn bộ; gia hạn/quyết toán/AI provider/hiệu năng và các ca toàn luồng còn mở trong sổ TD. PI 2.1/2.2 tiếp tục tuần 4, PI 2.3 tuần 5.

## Đối chiếu tuần 4 ngày 11/12/2026

PI 2.1: lớp thực thể, ERD 24 bảng, từ điển từ metadata 34 FK/8 CHECK và thiết kế đích có kế hoạch migration. PI 2.2: UML thành phần Web/API/DB/AI và trình tự tool/fallback đúng mã hiện hành. Tuần 4 mục 9: phương án AI, TK-01..06 và TK-T01..13 đã cập nhật. PI 2.3 tiếp tục tuần 5; không chốt PI 3.3/3.4 toàn bộ từ 54 unit test.
