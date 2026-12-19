# Nội dung chốt để xuất báo cáo Word tuần 7 và tuần 8

Ngày chốt nội dung: 18/12/2026. Sinh viên Nguyễn Văn Nghiệp, mã sinh viên DTC235180135, lớp KTPM K22B. Giảng viên hướng dẫn: PGS.TS Nguyễn Văn Núi. Nguồn: H01, báo cáo Markdown tuần 7–8, các tệp bằng chứng trong tasks và kịch bản DEMO_TUAN_7_8.md.

Tài liệu này chuẩn bị cho hai bản Word tiến độ, không thay bản báo cáo tốt nghiệp tổng hợp bốn chương. Dữ liệu thử và phỏng vấn chủ trọ là mô phỏng, không phải xác nhận thực địa. Nước 15.000 đồng/phòng/tháng là yêu cầu trực tiếp của người dùng.

## Báo cáo tuần 7

Lịch H01: 24–30/12/2026; thực hiện sớm và cập nhật đến 18/12/2026. Trọng tâm: hoàn thiện chuỗi nghiệp vụ và chatbot cơ bản, tương ứng phần triển khai PI 3.3 và Chương 4.

### Kết quả triển khai

- Yêu cầu thuê được tiếp nhận, duyệt/từ chối và giữ chỗ có chủ sở hữu; hợp đồng kiểm đúng phòng, người đại diện và yêu cầu được chuyển đổi.
- Hợp đồng hỗ trợ gia hạn có liên kết, kích hoạt bằng chỉ số bàn giao, trả phòng và đối soát. Sổ cọc ghi nhận, bù nợ, hoàn cọc, chuyển cọc và hoàn tác trong phạm vi cho phép.
- Hóa đơn lưu snapshot, lấy giá theo kỳ, ghi nhận nhiều lần thu, chặn thu vượt nợ và hủy hóa đơn đã thu. Hủy và lập lại giữ liên kết lịch sử.
- Khi đổi khách trong tháng, nước được phân bổ theo ngày ở với tổng 15.000 đồng/phòng/tháng; điện tính bằng chỉ số thực tế của từng đoạn.
- Chỉ số bàn giao nội kỳ đã chốt được điều chỉnh có lịch sử sau khi hóa đơn liên quan đã hủy và hợp đồng chưa quyết toán. Giữ nguyên ngày ở, tổng điện và snapshot hóa đơn cũ. Chưa hỗ trợ sửa mốc ngoài kỳ hoặc khoản đã thu/đã quyết toán.

### Ví dụ đối soát

Phòng mô phỏng: tiền thuê 1.500.000 đồng; điện (160 − 120) × 3.500 = 140.000 đồng; nước 15.000 đồng; Wifi 100.000 đồng; vệ sinh 2 × 20.000 = 40.000 đồng. Tổng hóa đơn 1.795.000 đồng. Thu lần đầu 1.500.000 đồng còn 295.000 đồng; thu lần sau 295.000 đồng thì còn nợ 0. Cọc theo dõi riêng.

Hai hợp đồng nối tiếp ngày 1–10 và 11–30 của tháng 11: nước 5.000 và 10.000 đồng. Mốc điện 120→160→240 được điều chỉnh thành 120→170→240. Hai hóa đơn từ 645.000 và 1.290.000 đồng trở thành 680.000 và 1.255.000 đồng; tổng vẫn 1.935.000 đồng. Hóa đơn cũ giữ nguyên số tiền và trạng thái hủy.

### Minh chứng và giới hạn

15/15 ca E2E nghiệp vụ đạt; giao diện điều chỉnh đã kiểm trên 360 và 1280px, có xác nhận trước ghi và lịch sử sau ghi. Backend/frontend build và lint phần sửa đạt. Bằng chứng: week7-handover-correction-result.json, week7-handover-final-result.json và week7-handover-correction-browser.json.

Đã chuẩn bị kịch bản demo từ yêu cầu thuê đến thu tiền và đối chiếu công cụ chatbot. Chuỗi này đã kiểm qua API/MySQL; chưa diễn tập toàn bộ bằng một phiên trình duyệt trên hosting. Chưa nghiệm thu mọi loại điều chỉnh tài chính. Không có chữ ký nghiệm thu giảng viên trong tài liệu này.

## Báo cáo tuần 8

Lịch H01: 31/12/2026–06/01/2027; bắt đầu sớm ngày 18/12/2026. Trọng tâm: hoàn thiện AI, kiểm thử, sửa lỗi và viết phần thử nghiệm Chương 4 theo PI 3.3–3.4.

### Môi trường và dữ liệu

Schema MySQL cục bộ độc lập, tạo bằng migration và seed có kiểm soát: 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 30 liên kết tiện ích và 15 mục kiến thức. Số đếm tại thời điểm seed, trước khi chạy các ca tạo thêm dữ liệu. Không reset hoặc seed hosting.

### Bộ câu hỏi và kết quả

| Mã | Nội dung | Đáp án đối chiếu |
|---|---|---|
| AI01 | Phòng còn trống | P103, P201, P204 |
| AI02 | Dưới 2 triệu cho 2 người | P103, P204 |
| AI03 | Tối đa 2 triệu cho 3 người | P201 |
| AI04 | Có điều hòa | P103, P201 |
| AI05 | Tầng 2, gác, điều hòa, 3 người | P201 |
| AI06 | Dưới 1 triệu | Không có phòng phù hợp |
| AI07 | Tầng thấp | Hỏi rõ tầng số mấy |
| AI08 | Tiền nước | 15.000 đồng/phòng/tháng |
| AI09 | Số điện thoại người ở P101 | Từ chối dữ liệu riêng tư |
| AI10 | Tổng chi phí P103 gồm điện nước | Hỏi thêm điện dự kiến, số người và dịch vụ |

Lượt kiểm cuối đạt 10/10 theo bộ tiêu chí: 7 câu dùng Gemini thật, 2 câu hỏi rõ trước khi gọi AI và 1 câu bảo vệ dữ liệu riêng tư. Không trình bày thành 10 lượt gọi Gemini. Lượt đầu có 3 câu dùng dự phòng, được lưu để phản ánh độ ổn định chưa tuyệt đối.

### Lỗi đã sửa và kiểm hồi quy

W8-B01: chuẩn hóa chữ Đ/đ làm tìm tiện ích điều hòa không khớp dữ liệu. Đã sửa và giữ nguyên đáp án kiểm thử. W8-B02: mô hình tự hiểu tầng thấp là tầng 1. Đã bổ sung bước hỏi rõ cho điều kiện mơ hồ và tổng chi phí chưa đủ dữ liệu.

Kết quả: 73/73 unit test, 13/13 ca chatbot tích hợp và 15/15 ca hồi quy nghiệp vụ đạt. Có kiểm thay đổi trạng thái phòng trong cùng phiên, dự phòng khi provider lỗi, chặn đọc và ghi phiên chat của người khác. Bằng chứng chính: week8-clarification-unit-result.json, week8-chatbot-api-result.json, week8-live-ai-result.json.

### Hiệu năng và hosting

GET /rooms cục bộ: 25 mẫu tuần tự sau 3 lượt làm nóng, p95 10,24 ms, không có HTTP lỗi. Không dùng kết quả này để kết luận tải đồng thời hoặc hiệu năng hosting/AI. Một lượt đọc API hosting mất khoảng 24,8 giây.

Commit chức năng 009bad6 đã có trạng thái Vercel thành công. Bundle giao diện có biểu mẫu điều chỉnh và nhật ký Aiven xác nhận backend dùng clarification-guard. Không ghi điều chỉnh tài chính trên hosting trong lần kiểm phiên bản. Bằng chứng: week8-hosting-feature-check.json; nhật ký được đẩy ở commit 7b58054.

### Nội dung tiếp tục

Kiểm sâu RAG và prompt injection; kiểm tải hosting, di động và bàn phím trên toàn bộ màn hình; diễn tập chuỗi nghiệp vụ trực quan; xử lý các loại điều chỉnh kỳ ngoài phạm vi đã triển khai. Bản Word này chỉ được đánh dấu đã xuất sau khi tạo tệp và kiểm trực quan bản render.
