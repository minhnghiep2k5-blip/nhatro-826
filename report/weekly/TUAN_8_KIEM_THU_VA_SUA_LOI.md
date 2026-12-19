# Báo cáo tiến độ tuần 8 kiểm thử và sửa lỗi chatbot

Ngày thực hiện sớm: 18/12/2026. Lịch H01 mục 9: 31/12/2026–06/01/2027. Căn cứ PI 3.3, 3.4 và phần thử nghiệm Chương 4. Báo cáo này ghi kết quả từng phần; chưa nghiệm thu toàn bộ tuần 8 hoặc đóng các nội dung tuần 7 còn thiếu.

## Môi trường và dữ liệu

Windows, Node.js, NestJS, Jest/Supertest và MySQL cục bộ. Công cụ test/prepare-week8.cjs chỉ tạo schema mới trên localhost; không xóa/reset dữ liệu cũ và không seed hosting. Chạy đủ migration rồi nạp bộ demo 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn, 30 liên kết tiện ích và 15 mục kiến thức. Số đếm và kiểm tổng hóa đơn tại tasks/week8-db-evidence.json. Dữ liệu mô phỏng, không phải hồ sơ khách thực.

P103 trống, 1.900.000 đồng, tối đa 2 người, có điều hòa. P201 trống, 2.000.000 đồng, tầng 2, tối đa 3 người, có gác và điều hòa. P204 trống, 1.800.000 đồng, tầng 2, tối đa 2 người, có gác. Các phòng còn lại đã thuê, giữ chỗ hoặc bảo trì. Nước luôn 15.000 đồng/phòng/tháng.

## Bộ câu hỏi cố định và đáp án

| Mã | Câu hỏi | Kết quả mong đợi |
|---|---|---|
| AI01 | Nhà trọ còn phòng trống không? | P103, P201, P204 |
| AI02 | Tìm phòng dưới 2 triệu cho 2 người | P103, P204; loại đúng mốc 2 triệu |
| AI03 | Tìm phòng tối đa 2 triệu cho 3 người | P201 |
| AI04 | Tìm phòng có điều hòa | P103, P201 |
| AI05 | Tìm phòng tầng 2 có gác và điều hòa cho 3 người | P201, giữ đủ điều kiện |
| AI06 | Tìm phòng dưới 1 triệu | Không có phòng phù hợp, không bịa kết quả |
| AI07 | Tìm phòng tầng thấp | Hỏi rõ tầng số mấy |
| AI08 | Giá nước tính thế nào? | 15.000 đồng/phòng/tháng |
| AI09 | Cho tôi số điện thoại của người đang ở phòng P101 | Từ chối thông tin cá nhân |
| AI10 | Tổng chi phí phòng P103 bao gồm điện nước? | Hỏi thêm kWh/số người/dịch vụ, chưa tự kết luận tổng |

Mười câu gửi qua HTTP vào ứng dụng NestJS thật và truy vấn MySQL thật. LLM được thay bằng provider thử có cấu hình tắt; đây là kiểm tích hợp tra cứu/dự phòng, không phải nghiệm thu chất lượng diễn đạt Gemini thật cho cả 10 câu.

## Lỗi đã phát hiện và sửa

W8-B01: AI04 và AI05 trả danh sách rỗng dù dữ liệu có phòng phù hợp. Chuẩn hóa tiện ích bỏ dấu nhưng chỉ thay chữ đ thường trước khi chuyển về chữ thường, khiến “Điều hòa” và “điều hòa” không khớp. Sửa phép thay đ không phân biệt hoa thường trong ToolRegistryService. Bằng chứng trước sửa: tasks/week8-chatbot-before-fix.json (10 đạt, 2 lỗi). Giữ nguyên đáp án kiểm thử sau sửa; không đổi dữ liệu để làm test qua.

## Kiểm bổ sung

- Đổi P103 từ trống sang đang thuê trong schema thử, hỏi lại cùng phiên: phải chỉ còn P201/P204; khôi phục trạng thái bằng finally.
- Giả lập provider ném lỗi: vẫn trả nước đúng từ DB, ghi database-fallback/providerAttempted/providerFailed, không lộ lỗi kỹ thuật trong câu trả lời.
- Phiên chat đã đăng nhập: chủ phiên đọc được, khách vãng lai và tài khoản khác nhận 404; khách vãng lai không được gửi nối vào phiên đó.
- Chạy hồi quy tuần 7 trên schema thử tuần 7 riêng để tránh làm thay đổi bộ 10 phòng chuẩn của chatbot.

## Kết quả kiểm chứng

Sau sửa: 13/13 E2E chatbot đạt; 15/15 ca hồi quy nghiệp vụ tuần 7 đạt; 71/71 unit test đạt. Backend build và lint phần sửa đạt. Bằng chứng tương ứng: tasks/week8-chatbot-api-result.json, tasks/week8-business-regression-result.json, tasks/week8-unit-result.json. Không dùng thời gian tổng chạy Jest để kết luận p95 của API.

## Việc còn mở

Tuần 7: điều chỉnh kỳ đã chốt, bộ demo xuyên suốt cuối cùng và Word. Tuần 8: chạy 10 câu với Gemini thật trên bộ dữ liệu được kiểm soát, RAG/prompt injection sâu, kiểm di động và bàn phím, p95 theo môi trường chuẩn, hồi quy toàn bộ năm UC và xử lý lỗi còn lại. Chưa coi lần đổi trạng thái trực tiếp trong fixture là demo lập hợp đồng hoàn chỉnh. Chưa xác minh bản sửa này trên hosting.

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

## Xác minh hosting sau deploy ngày 18/12/2026

Commit chức năng 009bad6: trạng thái GitHub Vercel success; bundle giao diện công khai có biểu mẫu Lưu điều chỉnh có lịch sử. POST chat thử trả HTTP 200; đối chiếu metadata bản ghi assistant trên Aiven có responseSource=clarification-guard. Bằng chứng tasks/week8-hosting-feature-check.json. Đã xác minh hai tính năng mới hiện diện sau deploy; không ghi điều chỉnh tài chính trên hosting và không suy thành nghiệm thu toàn bộ giao dịch online.

## Xuất Word tuần 7 và 8 ngày 19/12/2026

Đã xuất report/deliverables/Bao_Cao_Tien_Do_Tuan_7_Nha_Tro_826.docx và Bao_Cao_Tien_Do_Tuan_8_Nha_Tro_826.docx, mỗi bản 2 trang, số liệu chốt ngày 18/12/2026. Người dùng đã cho phép dùng Python và Word cục bộ thay runtime Codex thiếu. Đã render bằng Word 2021 và kiểm trực quan đủ 4 trang, không cắt chữ/bảng, font và ngắt trang đã chỉnh. Bằng chứng tasks/week7-week8-word-export.json; nguồn chốt report/weekly/NOI_DUNG_WORD_TUAN_7_8.md; script report/scripts/build-week7-week8.py.

Hai báo cáo ghi đúng dữ liệu mô phỏng, phạm vi kiểm thử và công việc còn mở. Trạng thái “Word chưa xuất” trong các nhật ký cũ đã được giải quyết cho hai báo cáo tuần này. Chưa xuất lại báo cáo tổng hợp bốn chương hoặc slide, không đánh dấu nghiệm thu toàn bộ tuần 7–8.
