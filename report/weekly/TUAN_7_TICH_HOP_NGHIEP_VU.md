# Báo cáo tiến độ tuần 7 Nhà trọ 826

Sinh viên Nguyễn Văn Nghiệp — DTC235180135 — KTPM K22B. GVHD PGS.TS Nguyễn Văn Núi.

## Tiến độ tuần 7 đợt 1 ngày 11/12/2026

Thực hiện sớm tuần 7 theo mục 9 H01 (24–30/12/2026), trọng tâm PI 3.3 và tích hợp AI cơ bản. Đã nối luồng yêu cầu → duyệt/giữ chỗ → hợp đồng → chỉ số điện → hóa đơn → thu hai đợt trên MySQL riêng. Chưa nghiệm thu toàn bộ tuần 7.

Yêu cầu thuê có khóa phòng rồi yêu cầu, unique yêu cầu mở/khách/phòng, chủ sở hữu giữ chỗ và chặn ngày quá khứ theo Việt Nam. Hợp đồng kiểm đúng phòng, yêu cầu và tài khoản người đại diện. Giữ chỗ thủ công bắt buộc lý do. Hóa đơn tính giao ngày đầu/cuối với tháng, dùng đơn giá tại kỳ sử dụng, khóa sinh trùng và khóa sửa chỉ số đã lập hóa đơn. Nước giữ 15.000 đồng/phòng/tháng; nếu có nhiều hợp đồng cùng phòng trong tháng thì báo chưa thể tạo, chờ bàn giao điện/phân bổ nước. Hóa đơn hủy còn phải thu bằng 0, giữ tổng tiền và khoản mục lịch sử.

Kiểm đạt: 58/58 unit trong 9 suite, 8/8 E2E API/MySQL, 6 nhóm Chrome với API thật; build hai phía và lint phần sửa đạt. Có ca gửi/duyệt/sinh hóa đơn đồng thời, hủy đối đầu thu tiền, hủy/lập lại, chặn đọc hóa đơn người khác. Ví dụ hồi tố mô phỏng tháng 11: 1.795.000 đồng, thu 1.500.000 còn 295.000 rồi thu đủ. Công cụ tìm phòng của chatbot không trả phòng vừa có hợp đồng; chưa kiểm provider LLM thật.

TD-11 đã triển khai phần lõi và có kiểm cạnh tranh, còn mở kiểm hồi quy tuần 8. TD-03 đã sửa tiền phòng và giá theo kỳ, chưa có meter_events/quỹ nước/sổ cọc/closing. TD-04 đã có kiểm cạnh tranh và lập lại trên MySQL, còn nhật ký thay thế/reversal và ca sửa/phát hành cạnh tranh. TD-02 planned/gia hạn/bàn giao điện vẫn chưa hoàn tất. Không đóng các TD này.

Migration 1796992000000 thêm open_flag/unique và reserved_request_id/reservation_note/FK; không thêm bảng nghiệp vụ. Preflight chỉ đọc đã kiểm cả DB hợp lệ và DB trùng bị chặn; không xóa bản ghi trùng hay tự gán giữ chỗ cũ. Hosting chưa nâng schema và chưa triển khai mã tuần 7. Cần truy cập quản trị Render/Aiven để kiểm dữ liệu, sao lưu và áp dụng migration trước khi cập nhật backend. Không đẩy thay đổi phụ thuộc schema lên main tự deploy khi DB chưa sẵn sàng.

Bằng chứng: tasks/week7-api-test-result.json, week7-unit-test-result.json, week7-browser-check.json, week7-preflight-ready.json, week7-preflight-blocked.json; ảnh report/images/week7-browser. Báo cáo chi tiết: report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md. Dữ liệu khảo sát/phỏng vấn và giao dịch kiểm thử là mô phỏng.

## Đối chiếu H01

| Nội dung | Kết quả đợt 1 | Phần còn mở |
|---|---|---|
| Mục 9 tuần 7 | Luồng nghiệp vụ liên tục đã kiểm API/MySQL và UI | Nghiệm thu toàn tuần, triển khai hosting |
| PI 3.1 | Migration mới trên schema riêng; 24 bảng nghiệp vụ + 2 kỹ thuật | Các bảng đích của TK chưa thêm |
| PI 3.2 | Giữ chỗ có lý do; giải thích hóa đơn bị bỏ qua; nợ hóa đơn hủy bằng 0 | UI gia hạn planned và quyết toán |
| PI 3.3 | Yêu cầu, hợp đồng, hóa đơn, thanh toán liên tục | Gia hạn, bàn giao điện, quỹ nước, sổ cọc, closing |
| PI 3.4 | Kiểm cạnh tranh, quyền đọc hóa đơn và công cụ AI theo DB | Provider LLM, hiệu năng, audit và hồi quy tuần 8 |

## Dữ liệu và cách tái kiểm

Schema nhatro826_w7_1796991127910 tách khỏi nhatro_826. Số lượng trong week7-db-evidence.json là ngay sau seed; các lần kiểm sau đó thêm phòng/hợp đồng/hóa đơn mô phỏng. Không coi số lượng seed là hiện trạng sau kiểm. DB nhatro826_w7_1796991027941 giữ tình huống yêu cầu mở trùng để kiểm preflight. Không reset hoặc seed hosting.

Chạy từ backend, cấu hình DB_NAME trỏ schema tuần 7: `npx jest --config test/jest-e2e.json --runInBand --testPathPatterns week7-reservation`. Unit: `npm test -- --runInBand`. Preflight chỉ đọc: `node test/week7-preflight.cjs`. Không in thông tin kết nối hoặc mật khẩu ra báo cáo.

Kiểm Chrome: Vite 127.0.0.1:5177 nối API 127.0.0.1:3007, đặt WEEK7_DATABASE đúng schema evidence và PLAYWRIGHT_MODULE_PATH trỏ playwright-core; chạy `node report/scripts/check-week7-web.cjs` từ gốc repo. Script tạo dữ liệu mô phỏng qua API; chỉ dùng môi trường thử đã tách.

Ca giá theo kỳ dùng đơn giá điện mới mô phỏng 4.800 hiệu lực tháng 12, nhưng hóa đơn tháng 11 vẫn lấy 3.500. Nước 15.000/phòng/tháng không đổi. Ngày hợp đồng tháng 11 là dữ liệu hồi tố do quản trị nhập để kiểm, không phải bằng chứng giao dịch thực địa.

## Giới hạn cần xử lý tiếp

Gia hạn cũ chưa đáp ứng TK-01 về planned/ngày nối tiếp/chỉ số bàn giao, không dùng làm bằng chứng đạt. Thanh lý cũ chưa phải quy trình quyết toán TK-04. Chưa triển khai quỹ nước cho nhiều người thuê kế tiếp trong tháng; hệ thống từ chối sinh trường hợp đó để tránh thu lặp. Hủy/lập lại có hai bản ghi giữ lịch sử nhưng chưa có đầy đủ liên kết thay thế và financial_events. Kiểm công cụ tìm phòng không chứng minh chất lượng câu trả lời của nhà cung cấp AI.

Ưu tiên tiếp: TK-01 và bàn giao điện; TK-03 quỹ nước; TK-04 sổ cọc/quyết toán; sau đó hoàn thiện ca TK-05 và kiểm provider, trước khi đóng tuần 7. Bản Word tổng chưa được xuất lại trong đợt này; báo cáo Markdown này là nguồn tiến độ mới nhất.


## Tiến độ tuần 7 đợt 2 ngày 12/12/2026

Đã triển khai luồng gia hạn TK-01: tạo successor planned vào ngày kế tiếp endDate cũ, không kết thúc hợp đồng cũ sớm, electricStartReading để NULL khi chưa bàn giao. POST /admin/contracts/:id/activate yêu cầu admin, đến ngày hiệu lực và chỉ số nguyên không âm; đối chiếu chỉ số đầu cùng các mốc điện trước/sau, khóa phòng rồi hợp đồng và lưu mốc handover trong cùng transaction. Chỉ một yêu cầu kích hoạt/gia hạn đồng thời thành công. Hợp đồng cũ ended, hợp đồng mới active; phòng vẫn occupied và lịch sử hóa đơn giữ nguyên.

Migration 1796993000000 đã áp dụng riêng trên DB kiểm tuần 7: active_room_id generated UNIQUE, parent_contract_id UNIQUE, chỉ số đầu nullable, bảng meter_events với ba FK. Tổng đích hiện tại 25 bảng nghiệp vụ + 2 kỹ thuật; chưa tạo quỹ nước hoặc sổ tài chính. Migration kiểm trùng trước khi thay schema, không xóa dữ liệu; down từ chối nếu có planned/chỉ số NULL/mốc điện để không mất bằng chứng. Preflight đã mở rộng kiểm schema gia hạn, bằng chứng tasks/week7-renewal-preflight.json. Chưa áp dụng hosting.

React có nhãn/bộ lọc Chờ hiệu lực và biểu mẫu xác nhận bàn giao, không điền sẵn chỉ số cũ. Thiếu/âm bị chặn ở UI; chỉ số giảm bị API từ chối và giữ biểu mẫu. PDF planned hiển thị chờ bàn giao thay vì null. Sửa thông tin hợp đồng dùng khóa phòng → hợp đồng để không ghi đè trạng thái khi đang kích hoạt; thanh lý bị chặn nếu có gia hạn planned.

Kiểm ngày 12/12: backend/frontend build và lint phần sửa đạt; 58/58 unit đạt; 11/11 E2E MySQL gồm 8 ca đợt 1 và 3 ca gia hạn mở rộng đạt. Ca mới kiểm ngày nối tiếp, không sao chép chỉ số đầu, gửi/kích hoạt đồng thời, ngày chưa tới, thiếu/giảm chỉ số so với mốc đã ghi, quyền admin/customer, một mốc bàn giao, trạng thái phòng, quyền hợp đồng và hóa đơn lịch sử sau kích hoạt. Chrome đạt 4 nhóm mới, không pageerror; xem ảnh 360/1280px ở report/images/week7-renewal. Mọi phòng/hợp đồng mới trong ca kiểm đều mô phỏng.

TD-02 hoàn thành nhánh gia hạn planned/kích hoạt và kiểm quyền lịch sử trong phạm vi trên, chưa đóng toàn bộ: các mốc handover mới chưa được dùng sinh hóa đơn nhiều hợp đồng cùng phòng/kỳ. TD-03 tiếp tục quỹ nước 15.000/phòng/tháng, điện cuối đoạn, closing, deposit_received và sổ cọc/quyết toán. Chưa có hủy/sửa bản planned; thanh lý có planned hiện báo xung đột để tránh làm mất chuỗi gia hạn. Không dùng luồng thanh lý cũ làm bằng chứng đạt TK-04. Hosting vẫn chờ truy cập quản trị/backup/migration trước khi triển khai; bản tuần 7 lưu nhánh week7-integration.

Bằng chứng mới: tasks/week7-combined-api-result.json, week7-renewal-unit-result.json, week7-renewal-browser-check.json, week7-renewal-preflight.json. Script report/scripts/check-week7-renewal-web.cjs dùng API 3007/Vite 5177, PLAYWRIGHT_MODULE_PATH và WEEK7_DATABASE trỏ DB thử riêng. Báo cáo nguồn Markdown đã cập nhật; bản Word tổng chưa xuất lại trong đợt này.
