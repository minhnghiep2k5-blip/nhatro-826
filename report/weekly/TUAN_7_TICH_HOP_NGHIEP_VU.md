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


## Tiến độ tuần 7 đợt 3 ngày 12/12/2026

Đã triển khai TK-02/03 cho các hợp đồng nối tiếp cùng phòng/kỳ: nhập mốc điện cuối đoạn, xem trước ngày ở và phân bổ nước, xác nhận chốt sau cuối tháng, rồi sinh hóa đơn theo từng hợp đồng. Tổng nước là 15.000 đồng/phòng/tháng; ngày trống không gán cho khách; làm tròn xuống và chia phần dư theo phần thập phân lớn nhất, hòa theo contractId. Không ước lượng điện theo ngày. Phòng không có ngày ở không tạo khoản nước.

Migration 1797070000000 thêm room_month_charges và room_month_allocations; kèm snapshot đoạn sử dụng/chỉ số điện, version của bản xem trước và liên kết dòng nước. DB thử hiện có 27 bảng nghiệp vụ + 2 kỹ thuật. Chốt dùng khóa phòng; version cũ bị từ chối, hai lần xác nhận cùng version trả cùng bản chốt. Chặn thay đổi ngày ở của kỳ đã chốt qua tạo/gia hạn/kích hoạt/thanh lý và chặn sửa chỉ số của kỳ. Hủy hóa đơn chưa thu giải phóng liên kết allocation trong cùng transaction; lập lại dùng đúng phần nước và mốc điện cũ, giữ hóa đơn hủy để truy vết. Chưa có financial_events hoặc charge_key cho quyết toán.

Ví dụ mô phỏng tháng 11/2026: hợp đồng A ở 01–10/11, giá 1.500.000, điện 120→160; B ở 11–30/11, điện 160→240. Nước A=5.000, B=10.000; tiền điện theo giá tháng 11 là 3.500/kWh. Hóa đơn tương ứng 500.000+140.000+5.000=645.000 và 1.000.000+280.000+10.000=1.290.000 đồng, không có dịch vụ thêm trong ca này. Lập lại hóa đơn A giữ 645.000, không thu thêm một khoản nước cả phòng.

React bổ sung khối Điện bàn giao và phân bổ nước khi đổi khách trong màn hình Hóa đơn. Chọn phòng/hợp đồng bằng danh sách; nhập ngày cuối đoạn sử dụng, chỉ số điện cuối ngày; xem bảng ngày ở/phần nước/điện rồi xác nhận chốt. Thiếu hoặc mâu thuẫn chỉ số, tháng chưa kết thúc và hóa đơn cũ chưa đối chiếu đều báo lý do, không cho chốt. Sau tải lại vẫn thấy bản chốt. Đã sửa kiểu roomId từ kết quả SQL về number để giao diện không ẩn bản chốt.

Kiểm: 63/63 unit trong 10 suite; 12/12 E2E MySQL gồm yêu cầu, gia hạn và phân bổ nước đạt; ca phân bổ được kiểm lại sau sửa kiểu roomId và đạt. Build hai phía, lint phần sửa đạt. Chrome với API thật đạt 5 nhóm mới ở 360/1280px, không pageerror; bảng rộng cuộn trong vùng bảng, trang không tràn ngang. Có kiểm thiếu chỉ số, dữ liệu đổi/expectedVersion sai, quyền admin/customer, chốt đồng thời/idempotent, khóa mốc điện/ngày ở, tổng nước, tổng hóa đơn và hủy/lập lại. Bộ đơn vị có ca 10/20 ngày, 7/8 ngày có khoảng trống, phần dư, tháng nhuận, tháng không khách, chồng ngày và đầu vào sai.

Giới hạn: luồng một hợp đồng/kỳ cũ vẫn được giữ; không tự chuyển hóa đơn lịch sử sang quỹ nước. Khi kỳ đã có hóa đơn chưa hủy, chức năng chốt mới yêu cầu đối chiếu trước, không sửa snapshot đã phát hành/thu. Chưa có công cụ điều chỉnh bản chốt hoặc nhập sai mốc đã lưu. Chốt phân bổ không đồng nghĩa quyết toán cọc hoặc thanh lý hợp đồng. Dữ liệu kiểm tạo trước hợp đồng kết thúc bằng luồng cũ chỉ là fixture, không nghiệm thu TK-04. Dịch vụ khác vẫn tính theo snapshot hợp đồng hiện hành, chưa thay quy tắc chia dịch vụ khi đổi khách.

TD-02 đã nối mốc điện vào hóa đơn nhiều hợp đồng/kỳ; tiếp tục hồi quy tuần 8. TD-03 hoàn thành phân bổ nước/điện trong phạm vi trên, còn closing, deposit_received, sổ cọc, khoản bù nợ/hoàn và hóa đơn quyết toán không lặp khoản. TD-04 đã kiểm hủy/lập lại với allocation, còn financial_events/reversal/charge_key. Tuần 7 chưa hoàn tất. Hosting chưa nhận migration 1796992000000, 1796993000000, 1797070000000; không merge main tự deploy trước kiểm DB hosting.

Bằng chứng: tasks/week7-water-unit-result.json, week7-water-combined-api-result.json, week7-water-api-result.json, week7-water-browser-check.json, week7-water-preflight.json; ảnh report/images/week7-water. Script kiểm trình duyệt report/scripts/check-week7-water-web.cjs, API 3007/Vite 5177, schema riêng nhatro826_w7_1796991127910. Toàn bộ dữ liệu mới là mô phỏng. Báo cáo Markdown được cập nhật; Word tổng chưa xuất lại trong đợt này.


## Tiến độ tuần 7 đợt 4 ngày 12/12/2026

Tiếp tục thực hiện sớm mục 9 tuần 7 H01 (24–30/12/2026), bổ sung PI 3.1–3.4 cho TK-04/TD-03: nhận cọc thực tế, ghi trả phòng, đối chiếu hóa đơn, bù nợ từ cọc và xác nhận hoàn cọc. Đây là kết quả triển khai/kiểm nội bộ với dữ liệu mô phỏng, không phải xác nhận khảo sát hoặc nghiệm thu của chủ trọ/GVHD.

Cọc thỏa thuận và cọc thực nhận tách biệt. Migration 1797071000000 thêm contracts.deposit_received mặc định 0, financial_events và charge_key/active_charge_key trên khoản mục hóa đơn; không suy tiền đã nhận từ hợp đồng cũ. Schema kiểm hiện có 28 bảng nghiệp vụ + 2 kỹ thuật. Nhận cọc có số tiền, phương thức, tham chiếu, lý do và người ghi; tổng nhận không vượt thỏa thuận. Nhận cọc không được tính thành tiền thu hóa đơn.

Ghi trả phòng yêu cầu ngày thực tế trong hạn, chỉ số điện hợp lệ và không có gia hạn planned chưa xử lý. Ngày trả vẫn tính thuê; chỉ số cuối ngày biểu diễn bằng mốc đầu ngày kế tiếp theo quy ước đoạn sử dụng, không tự dự đoán điện. Hợp đồng chuyển closing (Chờ quyết toán), phòng available để nhận khách mới; không tự hoàn cọc. Không rút ngắn thời gian ở nếu ảnh hưởng hóa đơn chưa đối chiếu hoặc kỳ đã chốt. Luồng terminate trực tiếp cũ trả 409 và UI dùng Cọc / Quyết toán.

Xem trước quyết toán liệt kê cọc đã nhận/bù nợ/hoàn/còn giữ, công nợ, hóa đơn, kỳ thiếu và các điều kiện chưa đủ. Trả phòng trong tháng phải chờ hết tháng để biết toàn bộ người ở và chốt nước 15.000 đồng/phòng/tháng. Tạo hóa đơn thiếu dùng cơ chế hóa đơn tháng hiện có; closing bắt buộc dùng phân bổ nước đã chốt. Không tạo thêm hóa đơn quyết toán chứa lại tiền phòng/điện/nước. Hóa đơn settlement lịch sử được yêu cầu đối chiếu, không tự sinh thêm hóa đơn tháng cùng kỳ. Sinh hóa đơn kiểm lại hợp đồng dưới khóa để chặn dùng dữ liệu trước khi khách vừa trả phòng.

Bù nợ từ cọc chỉ dùng số cọc thực còn giữ, không vượt nợ hóa đơn đã phát hành; ghi Payment method=deposit và sự kiện tài chính cùng transaction. API thu tiền thông thường không chấp nhận deposit để tránh bỏ qua sổ cọc. Không cho xóa trực tiếp khoản bù nợ; không xóa khoản thu trên hợp đồng đã quyết toán. Hoàn tất cần hết nợ, không còn hóa đơn nháp/kỳ thiếu, dữ liệu xem trước còn đúng và chứng từ đã hoàn số cọc còn giữ. UI yêu cầu xác nhận thực hoàn; hệ thống chỉ ghi nhận chứng từ, không chuyển tiền ngân hàng. Quyết toán hợp đồng cũ không sửa trạng thái phòng của khách mới.

Các thao tác tài chính có idempotencyKey UUID theo hợp đồng, hash loại thao tác/nội dung, expectedVersion khi quyết toán; gửi lại cùng nội dung trả cùng sự kiện, đổi nội dung cùng khóa trả 409. Transaction READ COMMITTED khóa phòng → hợp đồng → hóa đơn; nhật ký lưu người ghi, số trước/sau, lý do và tham chiếu. active_charge_key UNIQUE chống lặp khoản mới; hủy hóa đơn giải phóng khóa đang hoạt động và allocation trong cùng transaction, giữ charge_key/items lịch sử. Không tự backfill khóa hoặc tiền cọc lịch sử.

Ví dụ mô phỏng: thỏa thuận cọc 1.500.000, thực nhận 1.000.000. Ở 01–10/11/2026, giá thuê 1.500.000/tháng, điện 120→160 với giá 3.500/kWh, không có khách khác trong tháng và không dịch vụ thêm: 500.000 tiền phòng + 140.000 điện + 15.000 nước = 655.000. Bù nợ từ cọc 655.000, hoàn 345.000, số dư cọc 0. Khách vào tháng 12 vẫn occupied sau khi hợp đồng cũ quyết toán.

Kiểm: 63/63 unit (10 suite), 14/14 E2E MySQL tuần 7 (4 suite), build hai phía và lint đạt. E2E kiểm quyền customer, gửi nhận/hoàn cọc đồng thời, khóa idempotency khác nội dung, vượt số dư/nợ, phiên xem trước cũ, hóa đơn lịch sử, xóa khoản bù nợ, trạng thái phòng khách mới và trả phòng trong tháng chưa được quyết toán. Chrome đạt 5 nhóm luồng cọc ở 360/1280px, không pageerror hoặc tràn ngang hộp thoại; đã xem ảnh. Hồi quy UI nước đạt 5 nhóm. Preflight chỉ đọc báo settlementReady/waterReady/renewalReady/backendSchemaReady=true trên schema thử riêng.

Bằng chứng hiện hành: tasks/week7-settlement-unit-result.json, week7-settlement-combined-api-result.json, week7-settlement-browser-check.json, week7-settlement-preflight.json; ảnh report/images/week7-settlement. Script report/scripts/check-week7-settlement-web.cjs dùng API 3007, Vite 5177 và WEEK7_DATABASE=nhatro826_w7_1796991127910. week7-settlement-api-result.json lưu lần kiểm ban đầu một ca; kết quả tổng hợp mới là nguồn hồi quy hiện hành.

Giới hạn còn mở: chưa có hoàn tác/reversal sổ cọc, liên kết hóa đơn thay thế đầy đủ, sửa mốc điện/quỹ đã chốt, chuyển cọc sang hợp đồng gia hạn hoặc UI riêng cho khấu trừ hư hỏng; không tự sửa hồ sơ cũ. Không coi sổ cọc là audit toàn bộ thanh toán. Chưa nghiệm thu provider AI/SMTP, hiệu năng và hồi quy sâu tuần 8–9. TD-03 đã triển khai luồng quyết toán cơ bản; TD-04 có khóa khoản và sổ cọc nhưng vẫn mở reversal/audit. Tuần 7 chưa hoàn tất toàn bộ.

Hosting chưa áp dụng bốn migration tuần 7 (1796992000000, 1796993000000, 1797070000000, 1797071000000). Cần quản trị DB để xác minh backup/preflight trước nâng schema rồi mới triển khai mã đồng bộ. Lưu trên nhánh week7-integration, không merge main tự deploy. Báo cáo Markdown cập nhật; bản Word tổng/tuần chưa xuất lại trong đợt này. Các đoạn đợt 1–3 phía trên là lịch sử tại thời điểm ghi, được cập nhật bởi đợt 4 này.


## Tuần 7 đợt 5 — Hoàn tác khoản thu, ngày 13/12/2026

Tiếp tục PI 3.1–3.4 và UC4/TK-05/TD-04 theo H01. Hoàn tác khoản thu thông thường thay cho xóa cứng: giữ phiếu gốc, số tiền, phương thức, tham chiếu và minh chứng riêng tư; ghi thời điểm, lý do và sự kiện payment_reversed có người thực hiện. Đây là sửa ghi nhầm trên sổ, không chuyển tiền hoàn qua ngân hàng và không tự đảo giao dịch cọc.

POST /admin/payments/:id/reverse chỉ admin, body {idempotencyKey UUID, note 3–500 ký tự}. Transaction READ COMMITTED khóa phòng → hợp đồng → hóa đơn → khoản thu; trừ paidAmount một lần, trả trạng thái paid/partially_paid/unpaid/overdue theo số còn lại và hạn trả. Cùng khóa/cùng nội dung trả cùng sự kiện; khóa dùng cho nội dung khác, khoản đã hoàn tác hoặc hợp đồng đã quyết toán trả 409. Khoản method=deposit vẫn chặn, chờ nghiệp vụ đảo sổ cọc riêng. DELETE /admin/payments/:id nay trả 409 hướng dẫn hoàn tác, không xóa dữ liệu.

Migration PaymentReversal1797150000000 thêm payments.reversed_at và reversal_reason nullable; dữ liệu trước đó vẫn hợp lệ, không xóa/suy diễn lịch sử. Không thêm bảng: 28 bảng nghiệp vụ + 2 kỹ thuật trên schema thử. Sự kiện payment_reversed dùng balance_before/after là tổng đã thu hợp lệ của hóa đơn, không phải số dư cọc; phép tổng hợp cọc bỏ qua loại này. Ghi payment_id và invoice_id để truy vết; chỉ một sự kiện gắn phiếu nhờ khóa duy nhất hiện có. down chặn nếu đã có khoản hoàn tác.

Báo cáo doanh thu và tổng quan chỉ cộng payments chưa reversed_at. Khoản ghi nhầm bị loại khỏi tháng paid_at ban đầu, không tính thành chi tiền của tháng hoàn tác; lịch sử sổ vẫn giữ thời điểm sửa. Công nợ dùng invoices.paidAmount đã cập nhật. Tiền cọc nhận chưa phân bổ vẫn không nằm trong doanh thu; bù cọc vào hóa đơn giữ xử lý riêng.

React có nút Lịch sử thu ở từng hóa đơn. Hộp thoại hiển thị số đã thu hợp lệ/còn nợ và từng phiếu; hoàn tác bắt buộc lý do, đánh dấu đã đối chiếu rồi xác nhận. Phiếu hoàn tác vẫn hiện số tiền/tham chiếu/lý do, không còn nút hoàn tác lần hai. API canReverse giúp ẩn thao tác trên khoản cọc/hợp đồng kết thúc; API vẫn kiểm lại trạng thái, không dựa vào UI. Sổ đối soát hợp đồng ghi rõ hoàn tác khoản thu không đổi cọc.

Ví dụ mô phỏng: hóa đơn 655.000, ghi nhầm thu 200.000 thì còn nợ 455.000; hoàn tác khôi phục đã thu 0, còn nợ 655.000. Số cọc không đổi. Kiểm dữ liệu chỉ trên nhatro826_w7_1796991127910, không seed/reset DB hoạt động hoặc hosting.

Bằng chứng: tasks/week7-reversal-unit-result.json, week7-reversal-combined-api-result.json, week7-reversal-browser-check.json, week7-reversal-preflight.json. Bộ E2E cọc được mở rộng kiểm quyền, lý do rỗng, hoàn tác đồng thời, khóa trùng khác nội dung, từ chối lần hai, giữ phiếu, doanh thu trước/sau, chặn DELETE và chặn sau quyết toán. UI Chrome đạt 4 nhóm ở 360/1280px; đã xem ảnh trong report/images/week7-reversal, không lỗi trang hoặc tràn ngang hộp thoại.

TD-04 hoàn thành nhánh hoàn tác khoản thu cash/bank_transfer trong phạm vi trên; vẫn mở đảo giao dịch cọc/hoàn cọc, liên kết hóa đơn thay thế và kiểm sâu cạnh tranh với thu/phát hành/hủy ở tuần 8. Không đánh dấu toàn tuần 7 hoàn tất. AI provider/SMTP, backup và hosting còn mở. Hosting cần thêm migration 1797150000000 sau bốn migration tuần 7 trước; chưa merge main/deploy. Word chưa xuất lại, Markdown là nguồn hiện hành.


Kiểm đợt 5 ngày 13/12/2026: 63/63 unit (10 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome, build backend/frontend và lint đạt; preflight thử reversalReady=true. Báo cáo doanh thu đã kiểm tăng 200.000 khi ghi thu và trở lại mức trước khi hoàn tác.


## Tuần 7 đợt 6 — Liên kết hóa đơn thay thế, ngày 13/12/2026

Tiếp tục UC4/PI 3.1–3.4, TK-05/TD-04 theo H01. Khi lập lại hóa đơn tháng, hệ thống ghi liên kết tới hóa đơn monthly đã hủy gần nhất của cùng hợp đồng/kỳ trong transaction khóa phòng → hợp đồng → hóa đơn. Nếu đã có hóa đơn chưa hủy thì không tạo thêm. Không thay snapshot tiền, khoản mục hoặc lý do của bản cũ; chỉ hóa đơn đang hoạt động có công nợ. Giữ cơ chế active_charge_key và liên kết phân bổ nước, nước vẫn 15.000 đồng/phòng/tháng.

Migration InvoiceReplacement1797151000000 thêm invoices.replaces_invoice_id BIGINT NULL, UNIQUE uq_invoice_replacement và FK tự tham chiếu ON DELETE RESTRICT. Mỗi bản cũ chỉ có một bản thay thế trực tiếp; hủy/lập lại nhiều lần tạo chuỗi A → B → C. Dữ liệu trước migration để NULL, không tự ghép lại các chuỗi lịch sử chưa xác minh. Liên kết mới chỉ được hệ thống ghi khi tạo bản thay thế, không cho client tự gán. down chặn nếu đã có liên kết. Không thêm bảng, giữ 28 bảng nghiệp vụ + 2 kỹ thuật trên schema thử.

Chi tiết hóa đơn admin bổ sung replacesInvoiceId, replacesInvoice {id,code}|null và replacementInvoice {id,code}|null. Modal Lịch sử thu được mở rộng thành lịch sử hóa đơn: tổng gốc, trạng thái đã hủy, lý do và hai nút Xem hóa đơn trước/Xem hóa đơn thay thế. Có thể đi qua từng bản trong chuỗi mà vẫn thấy lịch sử thu của chính bản đang xem. Quyền khách thuê giữ kiểm tư cách hợp đồng và chặn truy cập bản nháp/hủy; không mở rộng quyền vì có liên kết.

Kiểm E2E mở rộng ca hủy/lập lại: A/B/C cùng kỳ, liên kết đúng bản ngay trước, A vẫn trỏ B sau khi C tạo, hai yêu cầu lập lại đồng thời chỉ tạo một bản; giữ tổng gốc và công nợ bản hủy bằng 0. Tiếp tục ca thu tiền đối đầu hủy. Bằng chứng tasks/week7-replacement-*.json, script report/scripts/check-week7-replacement-web.cjs và ảnh report/images/week7-replacement. Tất cả dữ liệu kiểm là mô phỏng trên schema riêng, không phải nghiệm thu chủ trọ/hosting.

Phạm vi: chuỗi thay thế hóa đơn tháng cùng hợp đồng/kỳ; không suy liên kết cho hóa đơn settlement lịch sử, không sửa/hoàn tiền hóa đơn đã quyết toán. TD-04 đã có liên kết thay thế cơ bản; còn kiểm sâu sửa/phát hành/hoàn tác cạnh tranh tuần 8 và đảo sổ cọc riêng. Tuần 7 còn AI/SMTP/hosting; chưa đóng toàn tuần, Word chưa xuất lại. Hosting cần migration 1797151000000 sau năm migration tuần 7 trước, chưa merge main tự deploy.


Kiểm đợt 6 ngày 13/12/2026: 63/63 unit (10 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome; build hai phía và lint đạt. Preflight schema thử replacementReady=true, backendSchemaReady=true. Đã xem ảnh 360px; chỉ bản C còn nợ, A/B giữ tổng gốc và nợ 0.


## Tuần 7 đợt 7 — Hoàn tác cọc và kiểm môi trường, ngày 13/12/2026

Tiếp tục TK-04/05, TD-03/04/08 và PI 3.1–3.4 theo H01. Đã triển khai hoàn tác toàn bộ một giao dịch nhận cọc hoặc bù nợ từ cọc ghi nhầm trước quyết toán. Không sửa/xóa giao dịch gốc, không chuyển tiền ngân hàng và không mở lại khoản hoàn cọc/hợp đồng đã quyết toán.

POST /admin/contracts/:id/deposit-events/:eventId/reverse chỉ ADMIN, body {idempotencyKey UUID, note 3–500}. Khóa phòng → hợp đồng → hóa đơn → phiếu thu trong transaction READ COMMITTED. Đảo nhận cọc chỉ khi cọc còn giữ đủ khoản gốc; nếu đã dùng bù nợ phải đảo khoản bù trước. Đảo bù nợ đánh dấu Payment deposit đã hoàn tác, khôi phục công nợ và cộng lại cọc còn giữ cùng transaction; dashboard đã lọc khoản thu hoàn tác. Cùng key/nội dung trả cùng sự kiện, đổi nội dung hoặc đảo lần hai bị chặn. Sự kiện gốc không thuộc hợp đồng trả 404. Không đảo checkout, payment_reversed hoặc settlement_confirmed qua endpoint này.

Migration DepositReversal1797152000000 thêm financial_events.reverses_event_id nullable UNIQUE, FK tự tham chiếu ON DELETE RESTRICT; một giao dịch gốc tối đa một giao dịch đảo. Hai loại mới deposit_receipt_reversed và deposit_application_reversed. Cọc thực nhận hợp lệ = tổng deposit_received − tổng deposit_receipt_reversed; cọc bù nợ hợp lệ = tổng deposit_applied − tổng deposit_application_reversed; cọc còn giữ = nhận hợp lệ − bù hợp lệ − đã hoàn. contracts.deposit_received cập nhật theo nhận hợp lệ. Nhật ký vẫn giữ tổng gốc để đối soát. down chặn nếu đã có giao dịch đảo. Không thêm bảng: 28 nghiệp vụ + 2 kỹ thuật.

UI Cọc / Quyết toán hiển thị nút hoàn tác trên giao dịch đủ điều kiện, bắt buộc nhập lý do mới và xác nhận đã đối chiếu. Giao dịch gốc hiện Đã hoàn tác, giao dịch đảo hiện ID gốc; sau tải lại vẫn giữ chuỗi và số dư. Ví dụ mô phỏng: nhận 1.000.000, bù 655.000, cọc còn 345.000; đảo bù khôi phục cọc 1.000.000 và nợ 655.000; đảo nhận đưa cọc hợp lệ về 0, nợ vẫn 655.000. Không cho đảo nhận trước khi khôi phục phần đã bù.

SMTP: phát hiện mã cũ chỉ log Queued/DEV MAIL, chưa gửi thư và từng ghi token reset vào log. Đã thay bằng Nodemailer transport thực, TLS bắt buộc, timeout hữu hạn, nội dung thuần văn bản; không log email người nhận, token, thông tin đăng nhập hoặc lỗi provider thô. Thiếu cấu hình thì cảnh báo chưa gửi, không báo đã xếp hàng giả. Lỗi gửi giữ phản hồi quên mật khẩu chung; SMTP chấp nhận thư không phải bằng chứng thư đã vào inbox. Ba unit test mock kiểm gửi/TLS, thiếu cấu hình không lộ token và lỗi provider được xử lý. Chưa gửi email ra ngoài trong đợt này vì SMTP_USER/SMTP_PASS trống.

AI: kiểm LlmClientService với Gemini/gemini-2.5-flash thật bằng câu hỏi giá nước mô phỏng, không gửi dữ liệu khách/CCCD và không in khóa. Provider trả HTTP 403; chưa tới bước tool-call thành công, chưa nghiệm thu AI thật. Không suy chắc nguyên nhân là khóa sai/quota: cần đối chiếu quyền project/provider và khóa hợp lệ. Bằng chứng tasks/week7-provider-check.json; script backend/test/week7-provider-check.cjs chỉ thử dữ liệu giả, dùng cấu hình cục bộ, không gửi email.

Hosting: CUA inventory không có browser/app và báo native pipe/browser access host unavailable; không có connector Render/Aiven phù hợp. DB trong cấu hình hiện có là localhost, không dùng thay cho DB hosting. Đã yêu cầu người dùng kết nối quản trị hoặc chỉ đường dẫn cấu hình cục bộ, không yêu cầu dán mật khẩu vào chat. Chưa có backup/migration hosting; không merge main tự deploy. Bản mới cần thêm migration 1797152000000 sau sáu migration tuần 7 trước.

Kiểm đạt: 66/66 unit (11 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome 360/1280; build hai phía/lint đạt, preflight depositReversalReady=true trên DB thử. E2E kiểm quyền, đảo bù đồng thời, chặn đảo nhận khi cọc đã dùng, chặn lặp, nhận/bù lại rồi quyết toán đúng số còn giữ. SMTP chỉ kiểm mock, không tính là gửi email thật. Audit dependency production hiện 3 moderate, 0 high/critical; giữ TD-06 để đánh giá, không chạy audit fix --force. Đây không phải chứng nhận bảo mật.

Bằng chứng tasks/week7-deposit-reversal-*.json, week7-provider-check.json, week7-production-dependency-audit.json; ảnh report/images/week7-deposit-reversal. Dữ liệu nghiệp vụ đều mô phỏng. TD-03/04 đã có hoàn tác nhận/bù cọc cơ bản; còn chuyển cọc gia hạn, điều chỉnh kỳ đã chốt và kiểm sâu tuần 8. TD-08 bị chặn bởi Gemini 403, SMTP credentials và quyền quản trị hosting. Tuần 7 chưa hoàn tất toàn bộ; Markdown đã cập nhật, Word chưa xuất lại.


Kiểm hosting chỉ đọc 13/12/2026: lần đầu timeout 30 giây, thử lại đạt giá nước công khai và chi tiết phòng 15.000 đồng/phòng/tháng. Bằng chứng tasks/week7-hosting-public-check.json; không suy đã nâng schema hoặc triển khai tuần 7 từ kiểm công khai này.


## Kiểm điểm chặn môi trường — 13/12/2026

Đã kiểm lại công cụ: CUA vẫn không có app/browser, native pipe/browser access host unavailable; không có CLI gcloud/avn/render hoặc biến môi trường quản trị tương ứng. Chỉ tìm thấy backend/.env với DB localhost, SMTP_USER/PASS trống. Không dùng kết nối cục bộ để chạy migration hosting.

Probe Gemini dùng endpoint Vertex Express. Đã đọc phản hồi lỗi dưới dạng nhãn cố định, không ghi message/metadata thô hoặc khóa. HTTP 403 phân loại API_NOT_ENABLED: API chưa được dùng/bật hoặc bị tắt trong project gắn với khóa. Đây là chẩn đoán cụ thể hơn ACCESS_DENIED, không khẳng định quota/khóa rò rỉ. Cần chủ tài khoản bật aiplatform.googleapis.com trong đúng project hoặc cấp cấu hình hợp lệ; chưa có quyền thực hiện từ phiên này. Ba ca kiểm classifier đạt: nhận diện key-leaked qua thông báo giả mà không lộ dữ liệu, không suy sai từ 403 chung, phân loại API tắt/quota. Không tính ba ca này vào 66 unit của hệ thống.

Đã tạo .local/hosting-week7.env nếu chưa tồn tại, có các trường Aiven/SMTP/Render trống để người dùng điền trên máy. Git check-ignore xác nhận file bị bỏ qua; không ghi giá trị vào chat/Git. Không nạp file hoặc chạy migration/gửi email khi thiếu cấu hình. Đã hỏi người dùng bật API và bổ sung thông tin tại file; đây là thiếu quyền/kết nối, không phải chờ duyệt sửa mã. Giữ nhánh week7-integration, chưa triển khai hosting hoặc gửi thư thật. Không đánh dấu TD-08/tuần 7 hoàn tất.

Bằng chứng: tasks/week7-provider-check.json, backend/test/provider-diagnostics.cjs và provider-diagnostics.test.cjs. Chỉ có kiểm chẩn đoán mới; không báo chạy lại toàn bộ E2E/build trong lượt này.


## Nâng CSDL hosting tuần 7 — 13/12/2026

- Người dùng đã Suspend Render; xác minh API trả 503 cùng thông báo suspended.
- Đã tạo backup mới qua VERIFY_IDENTITY, khôi phục vào DB cục bộ riêng và đối chiếu số dòng đủ 26 bảng trước nâng cấp. Backup và CA chỉ lưu `.local/`, không đưa Git.
- Đã áp dụng đúng 7 migration tuần 7 trên Aiven. Kiểm sau nâng: `backendSchemaReady=true`; số dòng của 25 bảng nghiệp vụ cũ giữ nguyên; giá nước per_room 15000. Không chạy seed hoặc migration giá nước cũ.
- Backend/frontend build đạt. Bằng chứng: `tasks/week7-hosting-migration-result.json`, `tasks/week7-hosting-preflight-ready.json`, `tasks/week7-hosting-data-check.json`.
- CSDL đã sẵn sàng để triển khai. Render đang Suspend, cần Resume và Deploy latest commit sau khi push main; chưa xác nhận bản mới chạy online. AI/SMTP chưa nghiệm thu; các hạng mục tuần 7 khác giữ trạng thái đang theo dõi.

## Kiểm tra sau Resume/Live — 13/12/2026

- Sau người dùng báo Live, API /pricing và /rooms trả 200; kiểm giá nước công khai và chi tiết phòng đạt 15.000 đồng/phòng/tháng.
- Hai route POST settlement-preview và deposit-events/reverse trả 401 khi chưa xác thực. Đây là kiểm tồn tại route và chặn truy cập, không phải nghiệm thu giao dịch.
- Frontend Vercel có bundle quyết toán/đảo cọc và liên kết hóa đơn thay thế tuần 7. Trang chủ 360/1280px không có pageerror hoặc tràn ngang; đã xem ảnh mobile.
- Bằng chứng: tasks/week7-hosting-live-check.json và tasks/week7-hosting-browser-check.json. Chưa đối chiếu revision backend từ dashboard, chưa kiểm nghiệp vụ có đăng nhập trên hosting; AI/SMTP vẫn chưa nghiệm thu.

## Kiểm nghiệp vụ có đăng nhập và chẩn đoán AI/email — 13/12/2026

- Đăng nhập quản trị hosting qua API và Chrome thành công. Dashboard, báo cáo doanh thu, chi tiết hợp đồng/hóa đơn trả 200; xem trước quyết toán và phân bổ nước trả 201. Không ghi giao dịch tài chính.
- Trình duyệt mở danh sách hợp đồng/hóa đơn và hộp thoại Cọc / Quyết toán, không có pageerror. Bằng chứng: tasks/week7-hosting-authenticated-check.json, tasks/week7-hosting-admin-browser-check.json. Đây chưa phải kiểm toàn bộ luồng ghi thu tiền/hoàn tác trên production.
- Chat public với câu hỏi mô phỏng trả đúng nước 15.000 đồng/phòng/tháng; chưa chứng minh Gemini thực thi. Probe khóa cục bộ vẫn 403 API_NOT_ENABLED.
- Phát hiện SMTP trong file private điền nhầm kết nối MySQL Aiven; kiểm protocol thất bại EPROTOCOL. Đã xóa các trường SMTP sai trong file private, giữ nguyên DB. Chưa gửi thư.
- Render Free chặn cổng SMTP 25/465/587: https://render.com/articles/can-i-send-email-over-smtp-from-render . Cần cấu hình nhà cung cấp email qua HTTPS hoặc đổi phương án hosting; không tự nâng gói trả phí. Đang chờ người dùng chỉ định hộp thư nhận thử.
- AI/email chưa nghiệm thu; cần bật API đúng project Google và cấp cấu hình dịch vụ email đúng. Bằng chứng: tasks/week7-hosting-ai-mail-check.json và tasks/week7-smtp-connection-check.json.

## Nghiệm thu luồng đặt lại mật khẩu trên hosting — 15/12/2026

- Tài khoản nhận thử tồn tại trên Aiven; POST /api/v1/auth/forgot-password trên Render trả HTTP 200.
- Người dùng xác nhận đã nhận email, đặt lại mật khẩu và đăng nhập thành công. Xác nhận phía người dùng, không thu thập mật khẩu hoặc liên kết reset.
- Bằng chứng: tasks/week7-hosting-password-reset-check.json. Luồng email đặt lại mật khẩu trên hosting đạt cho tài khoản thử đã xác nhận; không suy thành kiểm đầy đủ mọi trường hợp hết hạn/tái sử dụng token.
- Resend đang dùng sender thử onboarding@resend.dev; gửi cho khách thuê khác cần tên miền gửi được xác minh. Gemini vẫn 403 API_NOT_ENABLED theo lần kiểm 15/12; tuần 7 chưa nghiệm thu toàn bộ.

## Gemini AI Studio kết nối thành công — 15/12/2026

- Khóa AI Studio mới đọc được danh sách model. Phát hiện tiền tố AQ. không đủ để suy ra Vertex Express; đã thay bằng cấu hình LLM_GEMINI_BACKEND (developer mặc định, vertex-express khi chọn rõ). Khóa gửi qua header, không query URL; không log exception thô.
- Google trả 404 với gemini-2.5-flash: không còn dành cho người dùng mới, đề xuất gemini-3.5-flash-lite. Đã cập nhật model cục bộ theo phản hồi và kiểm thật: 2 HTTP 200, gọi tool thành công, đáp đúng 15000/phòng/tháng với dữ liệu mô phỏng. Bằng chứng tasks/week7-provider-check.json.
- 69/69 unit (12 suites), backend build và eslint file sửa đạt. File riêng .local/render-gemini.env chuẩn bị cho Render, không commit.
- Cần cập nhật 5 biến trong Render rồi deploy và kiểm chatbot online. Chưa coi kết quả probe cục bộ là nghiệm thu hosting hoặc toàn bộ RAG/guardrails.

## Kiểm Gemini trên hosting sau Live — 15/12/2026

- Hai câu hỏi mô phỏng gửi qua API public trên Render đều HTTP 200: giá nước trả 15.000 đồng/phòng/tháng; tìm phòng không quá 2 triệu trả 4 thẻ phòng.
- Đối chiếu riêng bản ghi assistant của hai câu thử trên Aiven: có prompt_tokens/completion_tokens > 0 và functionCalls lần lượt get_pricing/search_rooms. Xác nhận có gọi provider và công cụ trên hosting. Không xuất khóa, sessionKey hoặc dữ liệu khách thuê vào bằng chứng.
- Bằng chứng tasks/week7-gemini-hosting-live-check.json. Đạt kiểm tích hợp Gemini online cho hai tình huống; chưa suy thành nghiệm thu toàn bộ RAG, SSE, chống prompt injection, quyền dữ liệu riêng hoặc toàn bộ tuần 7.
- Email đặt lại mật khẩu online đã được người dùng xác nhận nhận thư/đăng nhập. Các mục nghiệp vụ mở và kiểm sâu tiếp tục theo bảng theo dõi tuần.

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

## Điều chỉnh bàn giao kỳ đã chốt và kiểm tuần 8 ngày 18/12/2026

Đã có POST /admin/room-month-charges/correct-handover và giao diện quản trị. Phạm vi: sửa chỉ số bàn giao giữa hai đoạn ở liên tục trong cùng kỳ đã chốt, giữ nguyên hai mốc ngoài, ngày ở và nước 15.000 đồng/phòng/tháng. Không sửa meter_events, contract.electricStartReading hoặc snapshot hóa đơn cũ. Phân bổ điện đã điều chỉnh là dữ liệu dùng khi lập hóa đơn thay thế cho kỳ đó.

Điều kiện: quản trị; expectedVersion đúng; mọi hóa đơn chưa hủy trong phòng/kỳ phải được xử lý trước; không có hợp đồng đã quyết toán; chỉ số mới nằm giữa hai mốc ngoài và khác giá trị cũ. Hóa đơn đã thu không được hủy để lách điều kiện. Điều chỉnh điện đầu/cuối kỳ, ngày ở, số tiền nước, hóa đơn đã thu hoặc đã quyết toán vẫn ngoài phạm vi này và cần chứng từ/đối soát riêng.

Lưu sự kiện room_month_corrected trong financial_events của hợp đồng bàn giao, amount=0, balanceBefore=balanceAfter. Đây là nhật ký điều chỉnh phân bổ, không phải thu/chi cọc. response_json giữ before/after, chargeId, boundaryDate và version; requestHash/idempotencyKey chống lặp. Transaction khóa phòng rồi hợp đồng; cập nhật hai phân bổ và nhật ký nguyên tử. Không thêm migration. UI hiển thị lịch sử và bắt buộc xác nhận.

Đã kiểm 15/15 E2E nghiệp vụ. Ví dụ 120→160→240 sửa thành 120→170→240: hóa đơn 645.000/1.290.000 đổi thành 680.000/1.255.000; tổng giữ 1.935.000, nước vẫn 5.000+10.000. Hóa đơn đã hủy giữ số cũ. Bằng chứng tasks/week7-handover-correction-result.json. UI 360/1280px qua luồng chốt, điều chỉnh, lưu lịch sử và sinh hóa đơn thay thế; tasks/week7-handover-correction-browser.json, ảnh report/images/week7-handover-correction. Chưa coi đây là xử lý mọi loại điều chỉnh tài chính.

Kiểm Gemini thật lần đầu trên bộ 10 phòng: 3 câu fallback, 4 câu LLM đạt, 1 câu bảo vệ riêng tư đạt, 2 câu cần xem lại; tasks/week8-live-ai-before-clarification.json. Phát hiện W8-B02: LLM tự hiểu tầng thấp là tầng 1. Đã thêm clarification-guard trước provider cho tầng mơ hồ/tổng chi phí thiếu điều kiện; giữ nguyên logic hỏi rõ đã có ở local. 73/73 unit đạt, tasks/week8-clarification-unit-result.json. Các lượt guard không được tính là gọi Gemini.

Đo GET /rooms cục bộ: 25 mẫu tuần tự sau 3 lượt làm nóng, p95=10,24ms, 0 lỗi; tasks/week8-read-performance.json ghi cấu hình máy/phương pháp. Đây không phải tải đồng thời hay p95 hosting/AI. Website và API công khai đều trả 200 ở lượt kiểm; API mất khoảng 24,8 giây. HTTP 200 không chứng minh đã deploy đúng commit.

## Xuất Word tuần 7 và 8 ngày 19/12/2026

Đã xuất report/deliverables/Bao_Cao_Tien_Do_Tuan_7_Nha_Tro_826.docx và Bao_Cao_Tien_Do_Tuan_8_Nha_Tro_826.docx, mỗi bản 2 trang, số liệu chốt ngày 18/12/2026. Người dùng đã cho phép dùng Python và Word cục bộ thay runtime Codex thiếu. Đã render bằng Word 2021 và kiểm trực quan đủ 4 trang, không cắt chữ/bảng, font và ngắt trang đã chỉnh. Bằng chứng tasks/week7-week8-word-export.json; nguồn chốt report/weekly/NOI_DUNG_WORD_TUAN_7_8.md; script report/scripts/build-week7-week8.py.

Hai báo cáo ghi đúng dữ liệu mô phỏng, phạm vi kiểm thử và công việc còn mở. Trạng thái “Word chưa xuất” trong các nhật ký cũ đã được giải quyết cho hai báo cáo tuần này. Chưa xuất lại báo cáo tổng hợp bốn chương hoặc slide, không đánh dấu nghiệm thu toàn bộ tuần 7–8.
