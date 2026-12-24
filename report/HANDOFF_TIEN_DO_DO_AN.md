## Dashboard công nợ — cập nhật 24/12/2026

Đã kiểm API hosting trước sửa: 9 hóa đơn seed cũ, tổng số dư 18.150.000. Người dùng phản ánh con số này gây hiểu nhầm trên tổng quan. Đã thêm phân loại đủ dữ liệu/chờ kiểm tra dựa trên chi tiết, tổng tiền, phiếu thu chưa đảo và số dư; không hardcode ID và không ghi dữ liệu tài chính. Giữ các trường tổng ghi sổ cũ để tương thích API. KPI mới hiển thị phần đủ dữ liệu, luôn có cảnh báo/đường dẫn đến hồ sơ thiếu chứng từ; 0 ở nhóm đủ dữ liệu không có nghĩa hết nợ.

Bảy điều kiện trên MySQL bảng tạm đạt. Backend/frontend build, lint đạt. Browser local 1280/360px kiểm 9 hồ sơ thiếu chi tiết, tổng chờ 18.150.000, nhóm đủ dữ liệu 0, liên kết mở hóa đơn và trạng thái lỗi tải. Đã push và xác minh hosting 357883f bằng Chrome: phân loại khớp, mở hóa đơn, mobile không tràn, không pageerror; tasks/dashboard-quality-hosting.json. Chi tiết report/weekly/CAI_THIEN_CONG_NO_20261224.md; tasks/dashboard-debt-quality-test.json và dashboard-quality-local.json. Chưa xuất lại Word/slide theo thay đổi dashboard này.


## Làm trước phần phục hồi tuần 9 — 24/12/2026

Người dùng muốn làm phần tiếp theo trước và quay lại luyện bảo vệ sau. H01 có 10 tuần, không tạo tuần 11. Đã hoàn tất diễn tập W9-05 theo phạm vi local: 30 bảng Aiven phục hồi schema mới, 31 ảnh đang được DB tham chiếu sao lưu/phục hồi/kiểm byte; không ghi hosting. API local kiểm đăng nhập, hóa đơn 22/25, ảnh public và private 200/403/401/public404, replay phiếu đã đảo không thu lại; số tiền và trạng thái toàn bộ hóa đơn/phiếu không đổi. Browser 1280/360px đọc hai phiếu thu, không pageerror/tràn trang. Tệp riêng nằm .local; không commit SQL/manifest/ảnh hồ sơ.

Nguồn tasks/recovery-{db,assets,app,browser}-20261224.json; báo cáo report/weekly/DIEN_TAP_PHUC_HOI_20261224.md; hướng dẫn deploy/RECOVERY_REHEARSAL.md. Chốt W9-05 trong phạm vi đã thử, không đại diện khôi phục cloud mới/object mồ côi/snapshot DB+tệp nguyên tử. 20 hóa đơn seed cũ vẫn thiếu chi tiết. Word 67 trang và slide 14 trang đã xuất/kiểm render, không tràn chữ slide; tasks/artifacts-recovery-20261224.json. Phần thuyết trình 8 phút và góp ý GVHD tạm để quay lại theo yêu cầu người dùng.

## Chuẩn bị bảo vệ và rà trạng thái — 24/12/2026

Đã lập report/weekly/DOI_CHIEU_H01_TRUOC_BAO_VE.md: 12 PI, nguồn minh chứng và giới hạn; kiểm 25 đường dẫn đều tồn tại (không coi tồn tại là nghiệm thu nội dung). Cập nhật KICH_BAN_BAO_VE_8_PHUT.md thành 10 đoạn liên tục tổng 480 giây, thêm phiếu diễn tập chưa điền. CAU_HOI_ON_BAO_VE.md có 16 câu về kiến trúc, tài chính, AI, bảo mật và nguồn dữ liệu. tasks/defense-doc-check-20261224.json.

Preflight hosting chỉ đọc nghiệp vụ: web/API truy cập được, backend 6e146fe; hóa đơn 22 thu đủ 1.655.000 bằng hai phiếu, hóa đơn 25 hủy/hai phiếu đã đảo/thu hợp lệ 0. Không tạo giao dịch tiền mới. tasks/defense-preflight-20261224.json; script deploy/check-defense-preflight.cjs đọc tài khoản riêng từ .local, không ghi thông tin đăng nhập vào kết quả.

Sửa W9-03 đã có chuỗi UI hosting; giữ mở W9-05 phục hồi toàn hệ thống. Tách 20 hóa đơn seed cũ thiếu chi tiết khỏi bộ demo đã đối soát, không yêu cầu dựng chứng từ giả. Chưa có diễn thuyết 8 phút thật, góp ý GVHD mới hoặc khảo sát thực địa được xác nhận. Word 66 trang/slide 14 giữ bản xuất đã kiểm ngày 23/12; lượt này bổ sung tài liệu luyện bảo vệ riêng, không xuất lại hai tệp đó.

## Thu tiền chống gửi lặp — cập nhật 23/12/2026

Đã triển khai mã yêu cầu backend/frontend, 9 E2E + 7 kiểm lưu intent + 15 hồi quy đạt. Browser cục bộ xác minh mất phản hồi sau commit → reload → replay không thêm phiếu. Backup phục hồi và migration hosting đã đạt, giữ nguyên 24 hóa đơn/5 khoản thu. Đã push 6e146fe và kiểm live Chrome: mất phản hồi → reload → cùng phiếu, đồng thời không thu lặp, hoàn tác/hủy và replay không thu lại. Phòng 16/hợp đồng 25/hóa đơn 25 mô phỏng, tiền hợp lệ 0; 24 hóa đơn cũ không đổi. Word 66 trang/slide 14 trang đã xuất và kiểm render; 0 ô chữ tràn slide. tasks/artifacts-idempotency-20261223.json. Chi tiết report/weekly/BO_SUNG_KIEM_THU_GUI_LAP_20261223.md và tasks/payment-idempotency-*.json. Thông tin chưa có idempotency bên dưới là lịch sử trước thay đổi.

## Mở rộng kiểm tài chính và sửa tiền lẻ — 23/12/2026

Đạt 13 phép kiểm API hosting trên phòng ẩn MP-EDGE-DEC23: quyền ghi, nháp, số tiền 0/âm/vượt nợ, sinh trùng kỳ, cạnh tranh hai lần thu toàn bộ nợ, chặn hủy đã thu, hoàn tác có replay, chặn đảo lần hai, lập lại có liên kết và giữ nguyên 22 hóa đơn có trước. Hợp đồng 24, hóa đơn 23–24 đều đã hủy, phiếu thu 5 giữ dấu hoàn tác; SELECT xác nhận một phiếu thu và một sự kiện đảo, tiền thu hợp lệ bằng 0. Không xóa lịch sử, không hoàn tiền ngân hàng. tasks/hosted-edge-dec23.json và hosted-edge-consistency-dec23.json.

Giao diện thật đọc lại lịch sử: thấy Đã hoàn tác, chuyển sang bản thay thế rồi quay về bản cũ; ảnh desktop/mobile, 360px không tràn ngang. tasks/hosted-edge-browser-dec23.json. Các thao tác ghi ngoại lệ ở đợt này qua API, không suy tất cả là UI.

Phát hiện validator cũ nhận 1,5 đồng. Sửa RecordPaymentDto yêu cầu số nguyên, 1–999.999.999.999; giao diện khóa xác nhận và báo lỗi tiền lẻ. Bảy ca qua AppValidationPipe đạt; build/lint backend/frontend đạt. Commit 6e583ed đã live, health xác minh đúng revision; probe số lẻ/vượt giới hạn trả SYS_002, số nguyên trên hóa đơn đã hủy đi qua validation rồi trả PAY_002, không ghi tiền. Browser nhập tiền lẻ khóa nút, số nguyên mở nút; không bấm xác nhận. tasks/payment-input-unit-dec23.json, payment-input-hosting-dec23.json, payment-input-browser-dec23.json. Lần probe health đầu fetch failed, GET lại 200 rồi mới kiểm tiếp; không tự retry giao dịch tiền.

CSDL thử riêng nhatro826_w7_1798037233208: hồi quy 15/15 ca gia hạn, cọc, bàn giao, phân bổ nước. Lần đầu 14/15 vì một ca vượt timeout 5 giây, giữ week10-finance-regression-first-run.json; chạy lại 60 giây/test đạt, không đổi assertions. Không tác động Aiven bằng bộ hồi quy này.

Giới hạn mới cần xử lý: thu thường chưa có idempotency riêng, nên kết quả cạnh tranh thu toàn bộ nợ không chứng minh gửi lại một khoản thu từng phần an toàn. Không tự retry POST khoản thu. Đã ghi việc tiếp theo vào kế hoạch tuần 10. Báo cáo Word 65 trang và slide 14 trang đồng bộ; kiểm render phần thay đổi và toàn bộ slide, bằng chứng tasks/artifacts-edge-20261223.json. Chưa coi mọi nhánh H01 đã nghiệm thu.

## Kiểm toàn chuỗi trên hosting và đồng bộ hồ sơ — 21/12/2026

Bổ sung UI sinh hóa đơn theo một hợp đồng đang thuê, dùng contractIds sẵn có; chặn chưa chọn, giữ chế độ tất cả. Build/lint đạt; kiểm payload local và 360px không tràn. Đã push e2594da và xác minh giao diện mới trên Vercel trước demo.

Chrome thao tác thật trên Vercel/Render, không giả phản hồi: tạo phòng MP-UI-DEC21 → khách gửi yêu cầu → chủ trọ duyệt → tạo/liên kết khách mô phỏng → hợp đồng → điện 40 kWh → sinh riêng một hóa đơn → phát hành → thu mô phỏng 1.500.000 và 155.000 → khách xem đã thanh toán ở 360px. Một lượt mới không checkpoint, không pageerror. Phòng id14 đã ẩn; hợp đồng23, hóa đơn22 tổng1.655.000, nước15.000/phòng/tháng, nợ0. Đối chiếu SELECT: 21 hóa đơn có trước không đổi tổng/đã thu/trạng thái; 3 dòng và 2 khoản thu mới khớp. Khoản thu mang tham chiếu MO-PHONG-UI-DEC21 và có tính vào dashboard; không coi là doanh thu thật. tasks/hosted-ui-cycle-dec21.json, hosted-ui-cycle-consistency.json, ảnh report/images/hosted-ui-cycle-dec21.

Widget chat online kiểm riêng tiếp theo: HTTP201/SSE done, nước đúng15.000/phòng/tháng; bản ghi có responseSource=llm, providerAttempted=true, providerFailed=false, có token. tasks/hosted-ui-chat-dec21.json. Lượt đầu công cụ kiểm kỳ vọng sai HTTP200 nên báo fail dù API dùng201; đã sửa phép kiểm chấp nhận2xx, chạy lại và kiểm nội dung/nguồn. Không coi lỗi công cụ là lỗi ứng dụng.

Đã đồng bộ Chương4, slide14 và kịch bản8phút theo hồ sơ mới. Word/slide được xuất lại và kiểm render ở lượt này (xem tasks/artifacts-hosted-cycle-20261221.json). Đạt một chuỗi nghiệp vụ UI online và một câu chat; không suy nghiệm thu mọi nhánh gia hạn/thanh lý/hoàn tác, tải tối đa hoặc thuyết trình8phút. 20 hóa đơn seed cũ vẫn giữ nguyên, không có chi tiết gốc để phục hồi.

## Diễn tập liên tục và truy nguồn 20 hóa đơn cũ — 21/12/2026

Đã dựng schema cục bộ mới nhatro826_w9_1797866260309 (30 bảng), đủ 10 phòng/20 khách/20 hợp đồng/20 hóa đơn, 100 dòng chi tiết và 8 khoản thu trước demo. Chrome chạy một lượt mới không checkpoint, không lỗi pageerror: khách gửi yêu cầu P103 → duyệt → hợp đồng mô phỏng → điện 40 kWh → phát hành 1.655.000 → thu 1.500.000 và 155.000 → nợ 0 → khách xem ở 360px. Script hoàn thành 27 giây; đây là tự động hóa, không phải diễn thuyết 8 phút. Chatbot fallback chạy tiếp sau luồng, loại P103 đã thuê. Sau demo có 21 hóa đơn, 103 dòng, 10 khoản thu; 0 lệch tổng/thu, 0 hóa đơn thiếu chi tiết, 0 phòng thiếu tiện ích. Bằng chứng tasks/week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json. Các bằng chứng này thay lượt cục bộ có checkpoint trước đây; lịch sử Git giữ lượt cũ.

Đã truy nguồn trên hosting bằng SELECT trong transaction READ ONLY: 21 hóa đơn, 20 thiếu chi tiết. Cả 20 khớp kỳ/tổng/đã thu/trạng thái của seed cũ ở commits 055234b và 563beca. Mã cũ chỉ INSERT invoices, không INSERT invoice_items/payments. Bộ seed hiện tại tuy trùng mã nhưng không khớp đủ dữ liệu của bất kỳ hóa đơn cũ nào. Không có dòng gốc để phục hồi; tuyệt đối không suy 2.350.000 thành các khoản phí mới. tasks/legacy-invoice-source-audit.json và deploy/audit-legacy-invoices.cjs. Bộ demo riêng là dữ liệu thay thế để trình diễn, không phải sửa 20 hóa đơn hosting. Không thay đổi CSDL hosting trong lượt này.

Đạt diễn tập chuỗi nghiệp vụ cục bộ liên tục. Chưa đạt toàn vòng ghi qua UI trên hosting, chưa diễn thuyết có bấm giờ 8 phút. Word/slide vẫn là bản 6f556ac trước lượt kiểm này; nhật ký/Markdown cập nhật trước, không tuyên bố đã xuất lại.

## Đồng bộ hồ sơ bảo vệ và chuẩn bị tuần 10 — 21/12/2026

Đã xuất lại Word 63 trang và PowerPoint 14 slide theo demo tài chính online và kiểm giao diện đăng nhập. Đã xem bản render bìa, Chương 4 (trang 55–63) và toàn bộ 14 slide; không thấy cắt chữ, kiểm khung slide 0 overflow. Các trang 2–54 không thay đổi nội dung, đã kiểm ở lượt trước. Bằng chứng tasks/artifacts-refresh-20261221.json. Các ghi chú “chưa xuất Word/slide” trong nhật ký cũ bên dưới đã được thay thế bởi kết quả này.

Chuẩn bị sớm tuần 10 bằng report/weekly/KICH_BAN_BAO_VE_8_PHUT.md và tasks/week10-plan.md. Đây là kịch bản, chưa phải kết quả diễn tập đủ 8 phút. Còn dữ liệu 20 hóa đơn cũ thiếu chi tiết, diễn tập toàn vòng bằng giao diện và rà bản cuối với GVHD; không đánh dấu nghiệm thu toàn bộ tuần 9/10. Không thay đổi mã ứng dụng hoặc dữ liệu hosting trong lượt đồng bộ tài liệu này.

## Xác minh giao diện login đã deploy — 21/12/2026

Đã mở https://nhatro-826.vercel.app/login bằng Chrome headless và intercept riêng auth refresh/login để mô phỏng mạng chậm/lỗi, không gửi đăng nhập thử tới server. Sau 8 giây có status hướng dẫn chờ; abort kết nối có thông báo inline mới; bấm thử lại gửi đúng một request mới, tổng 2 request, không tự retry. Kiểm 1280/360px và xem hai ảnh, không tràn ngang trang. Script report/scripts/check-login-deploy.cjs, bằng chứng tasks/login-deploy-verification-20261221.json, ảnh report/images/login-deploy-20261221. Đã xác minh nội dung UI mới có trên hosting. Chưa mô phỏng chờ hết timeout 60 giây trong lượt này. Lượt đăng nhập thật thành công trước đó giữ riêng tại tasks/login-hosting-check-20261221.json.

## Kiểm sự cố đăng nhập — 21/12/2026

Người dùng gặp toast không kết nối máy chủ. Probe health 200 sau 26,87 giây, GET rooms kế tiếp 200 sau 227 ms; OPTIONS login 204 với đúng origin Vercel và credentials=true. Chưa xác định chắc nguyên nhân ban đầu; có dấu hiệu dịch vụ phản hồi chậm lúc hoạt động lại. Kiểm Chrome headless đăng nhập thật qua frontend: login 200, mở /admin, không requestfailed. tasks/login-hosting-check-20261221.json. Không đổi mật khẩu hoặc cấu hình CORS.

Sửa UX login: sau 8 giây chờ hiện thông báo máy chủ có thể phản hồi chậm/khởi động; lỗi giữ trên trang, thông báo mạng không mặc định đổ lỗi người dùng; timeout riêng login 60 giây, không tự retry POST đăng nhập. Build frontend và lint phần sửa đạt. Chưa kiểm bản UX mới sau deploy; hosting cũ đã đăng nhập thành công ở lượt xác minh.

## Tổng quan mẫu vận hành — 20/12/2026

Theo yêu cầu demo sát thực tế hơn, thêm chuyển đổi Dữ liệu hệ thống / Xem mẫu vận hành. Mặc định vẫn dữ liệu hệ thống; mẫu có nhãn minh họa rõ ràng, không ghi DB, không tạo giao dịch. Kịch bản 10 phòng (8 thuê, 1 giữ, 1 trống), lập 20,25 triệu, thu 16,2 triệu, nợ 4,05 triệu từ 2 dòng; 3 yêu cầu + 2 hợp đồng cần rà soát = 5 việc. Biểu đồ lịch sử cũng ghi là giả lập. Mẫu không cho bấm hóa đơn giả sang hóa đơn thật, ẩn thao tác ghi khi đang xem mẫu.

Sửa thẻ Cần xử lý cộng yêu cầu và hợp đồng để tránh hiện 0 dù có HĐ cần rà soát. Đổi Doanh thu thành Đã thu trong tháng để phản ánh tổng receipts. Dữ liệu hệ thống vẫn gồm bản ghi mô phỏng trước đó và có chú thích, không coi là số liệu thực địa. Frontend build/lint đạt, xem render 1280/360 không tràn ngang toàn trang; bảng nợ mobile cuộn ngang nội bộ. Nguồn tasks/dashboard-sample-check.json và report/images/dashboard-sample. Chưa xác minh deploy mới; không coi mẫu UI là dữ liệu demo nghiệp vụ đã kiểm.

## Demo tài chính online đạt phạm vi API và đọc lại UI — 20/12/2026

Đăng nhập quản trị thật bằng file riêng. Tạo phòng ẩn MP-W9-DEC20 (id 13), khách mô phỏng 23, hợp đồng 22, kỳ tháng 12 mô phỏng đến 31/12. Sinh hóa đơn 21 chỉ cho contractIds=[22], 3 dòng tổng 1.655.000 (phòng 1.500.000 + điện 40x3.500 + nước 15.000); phát hành, thu mô phỏng 1.500.000 còn 155.000, thu lần hai 155.000 còn 0 và trạng thái paid. Nội dung ghi rõ không phải doanh thu thực. Khoản mô phỏng xuất hiện trong báo cáo quản trị, không được dùng làm chứng cứ doanh thu nhà trọ. Phòng ẩn khỏi public. 20 hóa đơn cũ giữ nguyên tổng, đã thu và trạng thái qua phép đối chiếu; không suy đã sửa các dòng chi tiết cũ.

Lượt tháng 11 trước đó bị INV_006 do nước chỉ có hiệu lực từ 11/12. Không sửa giá hồi tố; giữ bộ phòng/hợp đồng ẩn mô phỏng tháng 11 làm bằng chứng ca từ chối, không sinh hóa đơn/thu tiền. tasks/week9-online-finance-rejected-period.json.

Đăng nhập UI hosting thật và lọc MP-W9-DEC20 thấy tổng 1.655.000, đã thu đủ, nợ 0. Đã chụp/xem 1280px và 360px; mobile bảng có cuộn ngang nội bộ, không coi ảnh chụp là thấy mọi cột cùng lúc. Thao tác tạo/thu qua API, đọc lại qua browser; chưa phải toàn vòng tạo bằng browser. Bằng chứng tasks/week9-online-finance-result.json, week9-online-finance-browser.json, ảnh report/images/week9-online-finance. Word/slide cần xuất tiếp theo bằng chứng này; 20 hóa đơn cũ thiếu chi tiết vẫn là giới hạn dữ liệu cũ.

## Kiểm trực quan UI upload đã deploy — 20/12/2026

Đã mở frontend công khai trên Chrome headless ở 1280x900 và 360x900. Mọi API được intercept bằng fixture mô phỏng, không đăng nhập thật và không ghi server. Modal ảnh có nút tải trước/sau, hướng dẫn riêng tư, không tràn ngang, không pageerror; mobile cuộn xuống thao tác mặt sau được. Đã xem đủ ba ảnh desktop/mobile đầu/mobile cuối. tasks/week9-upload-ui-visual.json, report/images/week9-upload-ui, script report/scripts/check-upload-ui-visual.cjs. Đây là kiểm UI đã deploy với API giả, không thay demo tài chính online.

Demo online chờ ADMIN_EMAIL/ADMIN_PASSWORD trong .local/hosting-admin-check.env (Git bỏ qua); không yêu cầu mật khẩu qua chat. Chỉ dùng tài khoản quản trị hiện có; không cấp quyền bằng SQL hoặc tạo token giả. Sau đăng nhập sẽ tạo bộ bản ghi riêng có nhãn mô phỏng, phòng ẩn nếu API hỗ trợ, tính hóa đơn từ chi tiết rồi thu mô phỏng hai lần; không sửa 20 hóa đơn cũ hoặc ghi tiền vào hợp đồng khách hiện có. Chưa tạo dữ liệu tài chính trong lượt này. Word/slide hiện là bản trước kiểm UI này.

## Đồng bộ Word và slide — 20/12/2026

Đã xuất lại báo cáo tổng hợp 62 trang và PPTX 14 slide. Chương 4 và slide 13–14 cập nhật revision Render, Supabase giữ tệp qua redeploy, private 401/403, admin mở lại ảnh và điện thoại theo xác nhận người dùng. Ghi nhận giao diện tải ảnh mới và giới hạn kiểm. Đã xem contact sheet đủ 62 trang/14 slide; không thấy cắt chữ, kiểm khung slide 0 overflow. Bằng chứng tasks/artifacts-refresh-20261220.json; bản render chỉ lưu .local. Demo tài chính online và kiểm trực quan UI mới vẫn mở.

## Cải thiện thao tác tải ảnh và xác nhận điện thoại — 20/12/2026

Người dùng báo đã thử điện thoại ổn sau hướng dẫn kiểm mạng khác. Ghi là xác nhận người dùng, không tự suy thiết bị/trình duyệt hay độ trễ; tasks/week9-phone-user-confirmation.json.

Cải thiện UI tải ảnh theo vướng mắc thực tế: component ImageUpload dùng nút rõ nhãn Tải ảnh mặt trước/mặt sau/phòng, vùng bấm tối thiểu 44px, focus bàn phím, trạng thái đang tải, chặn thao tác lặp khi chờ, báo lỗi MIME/dung lượng >5MB trước khi gửi; cho chọn lại cùng tệp. Khung hướng dẫn ghi ảnh tự lưu sau khi chọn, hồ sơ chỉ quản trị; gallery phòng có số ảnh và alt theo mã phòng. Giữ tông emerald của website, responsive hai cột/ một cột. Backend vẫn kiểm MIME/dung lượng/quyền. Không thêm chức năng ngoài H01.

Frontend build và lint ba file đạt. Chưa kiểm trực quan bản mới sau deploy. Đợt này cải thiện khu vực tải ảnh, chưa phải thiết kế lại toàn hệ thống. Demo tài chính online và xuất lại Word/slide còn mở; không ghi hoàn tất tuần 9/10.

## Đạt kiểm chặn khách trên ảnh private hosting — 20/12/2026

Đăng nhập tài khoản khách do người dùng cung cấp trong file riêng trả 200; response xác nhận role customer. GET /admin/tenants/21/id-card/front bằng access token khách trả 403. Một lần đăng nhập, không đổi mật khẩu, không ghi email/mật khẩu/token vào bằng chứng. tasks/week9-private-hosting-customer.json.

Tổng hợp phạm vi ảnh hosting: bucket private, đường public bị chặn, anonymous API 401, customer API 403; quản trị upload và mở lại ảnh được theo xác nhận người dùng. Tệp ảnh phòng công khai Supabase đã qua kiểm byte sau redeploy; người dùng chủ động xóa liên kết phòng. Đã đủ bằng chứng các ca cụ thể này, không suy thành toàn bộ dữ liệu riêng đều được kiểm hoặc đã hoàn tất mọi mục tuần 9.

Còn W9-04 điện thoại thật trên mạng khác và W9-03 demo nghiệp vụ online/dữ liệu hóa đơn thiếu chi tiết. Word/slide chưa xuất lại theo đợt kiểm ảnh này. Không cần redeploy cho thay đổi tài liệu.

## Xác nhận người dùng và chuẩn bị kiểm khách — 20/12/2026

Người dùng xác nhận ảnh mẫu đã tải và quản trị mở lại thấy ảnh. Ghi riêng là xác nhận người dùng, không phải quan sát trình duyệt của agent; byte không khớp fixture không đủ phủ nhận nguồn ảnh người dùng. Đã cập nhật tasks/week9-private-hosting-upload.json.

Chuẩn bị deploy/check-private-hosting-customer.cjs: đăng nhập một lần bằng tài khoản khách do người dùng điền trong .local/hosting-customer-check.env (gitignored), kiểm role customer trước GET ảnh tenant 21, yêu cầu 403. Không log email/mật khẩu/token hoặc lưu ảnh trả về. Chưa chạy ca xác thực vì file còn trống; chưa đánh dấu 403 hosting đạt. Không tạo tài khoản/quyền bằng SQL hoặc thay mật khẩu.

## Kiểm upload private hosting — 20/12/2026

Tìm thấy mặt trước Supabase ở tenant 21, khớp tên hồ sơ trong ảnh người dùng (Khách thuê 100), không tìm thấy hồ sơ TEST-W9-PRIVATE/MO PHONG W9. Bucket private=false(public flag), backend storage credentials đọc 200, public object endpoint 400 (bị chặn), API tải ảnh anonymous 401. Byte ảnh không khớp fixture PNG đã chuẩn bị sau xử lý WebP cùng tham số; không coi là ảnh mô phỏng đã xác minh. Không hiển thị/tải ảnh vào báo cáo, không lưu URL private hoặc khóa trong bằng chứng. Chưa kiểm đăng nhập admin/customer qua ứng dụng. Không sửa/xóa hồ sơ hoặc ảnh người dùng. tasks/week9-private-hosting-upload.json.

## Kiểm private hosting bước chưa đăng nhập — 20/12/2026

GET /admin/tenants/1/id-card/front và /admin/payments/1/proof trên API hosting trả 401 khi không có token. Chỉ chứng minh chặn anonymous, không chứng minh tệp tồn tại hoặc admin/customer đúng quyền. tasks/week9-private-hosting-anonymous.json.

Đã tạo ảnh kiểm thử report/images/week9-private/anh-thu-rieng-tu.png có nhãn TEST ONLY, không phải giấy tờ định danh. Chờ người dùng tạo hồ sơ riêng tên MO PHONG W9 - KIEM ANH, số giấy tờ TEST-W9-PRIVATE, điện thoại mô phỏng 0900000000 và tải ảnh mẫu vào mặt trước để kiểm luồng thật. Không ghi lên hồ sơ khách hiện có. Công cụ browser/native không kết nối phiên đăng nhập; token trước hết hạn. Không tự cấp token hoặc đổi mật khẩu để vượt bước đăng nhập. Demo nghiệp vụ online vẫn chờ dữ liệu thử được xác định, không sửa 20 hóa đơn cũ để tạo kết quả đẹp.

## Kiểm ảnh sau redeploy — 20/12/2026

Backend đổi từ 782b747 sang aaaaa0a, health/API phòng trả 200. Tệp ảnh thử P204 trên Supabase vẫn trả 200, 1.015.376 byte, SHA-256 khớp trước deploy. Đạt lưu bền đối tượng ảnh công khai qua redeploy.

Liên kết room_images id 31 không còn; người dùng xác nhận đã tự xóa ảnh thử trong giao diện. Đây không phải bằng chứng deploy xóa bản ghi. Không khôi phục trái ý người dùng, không đánh dấu giữ nguyên liên kết phòng xuyên suốt vì đã bị xóa chủ động. Tệp cloud vẫn còn sau xóa liên kết: chức năng hiện tại chưa thu gom đối tượng không còn dùng; cần xem xét dọn có kiểm tra tham chiếu ở đợt vận hành sau. Không xóa đối tượng dùng làm bằng chứng trong lượt này.

Bằng chứng tasks/week9-supabase-after-deploy.json. W9-05 phần public object đã đạt; còn quyền private online. W9-04 điện thoại mạng khác và W9-03 dữ liệu/demo hosting vẫn mở. Word/slide chưa xuất lại theo lượt kiểm mới này.

## Ảnh P204 đã lưu Supabase qua hosting — 20/12/2026

Người dùng tải ảnh qua quản trị phòng P204. Kiểm API công khai thấy image id 31 có URL Supabase bucket nhatro-public, đường rooms/p204. GET ảnh trả 200, image/webp, 1.015.376 byte. Đã lưu SHA-256 để so sánh sau restart; không phải kiểm mật mã. Bằng chứng tasks/week9-p204-supabase-upload.json. Backend báo revision 782b747. Đã xác nhận upload công khai thực sự dùng Supabase trên hosting. Chưa kiểm restart, chưa kiểm tải private online. Ba ảnh mẫu cũ vẫn là đường /uploads, chưa chuyển kho.

## Xác minh revision Supabase trên hosting — 20/12/2026

GET /api/v1/health trả 200, revision 782b747fe64f2c4aad4c7d2227bfc3b5e8f76135 khớp commit tích hợp Supabase. Đã xác minh backend nhận mã mới, bao gồm cấu hình CA và sửa tải ảnh. Không suy revision thành bằng chứng STORAGE_PROVIDER đã bật hoặc ảnh sống qua restart. Phiên quản trị cũ hết hạn, không lấy mật khẩu người dùng; chờ upload ảnh thử qua website để kiểm URL Supabase. Bằng chứng tasks/week9-supabase-hosting-revision.json. Còn kiểm upload online, quyền tệp private online và giữ cùng tệp sau restart, điện thoại mạng khác và dữ liệu demo hóa đơn.

## Supabase Storage — 19/12/2026

Đã kiểm hai bucket từ cấu hình riêng: public=true và private=false. Tích hợp STORAGE_PROVIDER=supabase cho ảnh phòng/avatar và ảnh hồ sơ/minh chứng thanh toán. Ảnh private lưu tham chiếu supabase: và tải qua API sau kiểm role hiện có, không phát URL công khai. Trước upload private kiểm bucket không public. Lỗi remote không tự fallback xuống disk Render. Dữ liệu ảnh local cũ vẫn đọc theo đường dẫn cũ; chưa tự di chuyển ảnh hosting.

Build đạt; thử ảnh màu mô phỏng public 200, private anonymous bị chặn, backend đọc byte khớp từ một instance StorageService mới. Đây chưa phải restart Render. Bằng chứng tasks/week9-supabase-preflight.json và week9-supabase-storage-check.json. File .local/supabase-storage.env bị gitignore; không commit khóa.

Để bật trên Render: Environment thêm STORAGE_PROVIDER=supabase và bốn biến SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLIC_BUCKET, SUPABASE_PRIVATE_BUCKET từ file riêng. Save, rebuild/deploy; chưa đánh dấu hosting đã bật. Không đổi CSDL MySQL sang Supabase. Sau deploy cần upload ảnh mô phỏng qua web, kiểm quyền rồi restart và kiểm lại cùng ảnh.

## Chuẩn bị xác minh phiên bản và chặn lưu trữ — 19/12/2026

Health check bổ sung revision từ RENDER_GIT_COMMIT, chỉ trả SHA 40 ký tự hex hoặc null; không trả cấu hình bí mật. Build đạt, ba ca SHA đúng/sai/rỗng đạt. Cần đợi deploy rồi đối chiếu SHA; HTTP 200 không đủ.

Render Free không hỗ trợ persistent disk, filesystem mất thay đổi sau restart/redeploy theo https://render.com/docs/free. Chưa nâng gói hoặc tạo dịch vụ trả phí; đã hỏi người dùng chọn lưu trữ ngoài hoặc xem phương án trả phí. Điện thoại mạng khác chờ người dùng thử. Không thể đóng W9-04/05 trước hai đầu vào này. Bộ demo online còn thiếu chi tiết hóa đơn như bằng chứng trước; chưa sửa production.

## Hoàn tất kiểm quyền ảnh cục bộ — 19/12/2026

Đã xác định EADDRINUSE do tiến trình demo cũ giữ cổng 3009. Khi kiểm ảnh thật qua HTTP, Express sendFile từ chối đường dẫn tuyệt đối chứa .local, trả lỗi 500. Sửa controller dùng basename và root là thư mục tệp đã qua kiểm quyền/resolve; không mở static cho dữ liệu riêng.

Kiểm trên ảnh màu mô phỏng tenant 20 trong schema tuần 9: upload, sao lưu tệp, chép phục hồi, admin tải 200 và byte khớp; anonymous 401, customer 403, public static 404. Backend build đạt. Bằng chứng tasks/week9-private-http-check.json, script deploy/check-private-upload-http.cjs. Đây là phục hồi tệp cục bộ tại chỗ, không chứng minh disk Render bền hoặc phục hồi toàn hệ thống. W9-05 còn revision backend và lưu bền hosting. Word/slide chưa xuất lại theo lượt sửa này.


## Kiểm tiếp tuần 9 ngày 19/12/2026

Web hosting và GET /api/v1/health trả 200. Chưa xác minh revision Render. Kiểm chuỗi trong entry bundle frontend chưa bao gồm lazy chunks nên không kết luận bản sửa vắng mặt. Bằng chứng tasks/week9-postdeploy-check.json.

Đã chuẩn bị deploy/check-private-upload-http.cjs để kiểm ảnh mô phỏng sau phục hồi tệp, quyền admin/customer/anonymous và đường public. Chưa chạy đạt: API demo không truy cập được, lần khởi động lại lỗi. Không đánh dấu nghiệm thu quyền tải sau phục hồi. Script chỉ dành fixture local tuần 9, có thay ảnh mô phỏng tenant 20. Word/slide vẫn phản ánh lượt demo trước; không xuất lại vì lượt này chưa có kết quả nghiệm thu mới.

## Demo cục bộ và sửa lỗi nhập điện — 19/12/2026

Đã tạo schema mô phỏng riêng: 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 100 dòng hóa đơn, 8 lần thu và 30 liên kết tiện ích trước diễn tập. Không sửa dữ liệu hosting.

Đã thao tác qua trình duyệt: khách gửi yêu cầu P103 → quản trị duyệt → lập hợp đồng mô phỏng → nhập 40 kWh → phát hành hóa đơn 1.655.000 đồng (phòng 1.500.000 + điện 140.000 + nước 15.000, không đăng ký dịch vụ khác) → thu mô phỏng 1.500.000 rồi 155.000 → công nợ 0. Khách xem hóa đơn ở 360 px không tràn ngang. Lượt chạy có gián đoạn trình duyệt và tiếp tục từ checkpoint; không coi là một lượt liên tục trên hosting.

W9-B01 đã sửa: giao diện chỉ gửi những phòng sửa chỉ số, tránh phòng đã chốt hóa đơn nhưng không sửa làm cả lượt lưu bị từ chối. Chặn rỗng, số thập phân và số nhỏ hơn chỉ số cũ. Frontend build và lint file sửa đạt. Đối soát demo sau giao dịch không có hóa đơn lệch tổng chi tiết/thu tiền; không có phòng thiếu tiện ích. Chatbot dự phòng đọc lại dữ liệu, không đề xuất P103 vừa cho thuê; provider/email tắt trong demo này.

Minh chứng: tasks/week9-demo-db-evidence.json, week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json; ảnh report/images/week9-demo. Hướng dẫn deploy/LOCAL_DEMO.md. Web cục bộ http://127.0.0.1:5179. W9-03 chỉ bổ sung bằng chứng cục bộ, vẫn mở phần hosting; W9-04/05 còn điện thoại mạng khác, revision Render, lưu bền upload và quyền tải sau phục hồi.

## Xử lý CA và diễn tập phục hồi — 19/12/2026

Đã sửa cấu hình CA chung cho runtime, migration và db:create: rejectUnauthorized=true, verifyIdentity=true khi bật DB_SSL. Dùng chứng chỉ CA công khai do người dùng cung cấp trong assets/certificates, không chứa private key. Override qua DB_SSL_CA hoặc DB_SSL_CA_FILE. Bản sửa 6c38f34 đã push main, backend build/lint phần sửa đạt, 77/77 unit trong 13 bộ. Probe Aiven: CA đúng kết nối, CA sai bị từ chối. tasks/week9-ca-integration.json. API sau push trả 200 nhưng chưa xác nhận revision Render; không đánh dấu nghiệm thu TLS của tiến trình online từ probe riêng.

Đã sao lưu hiện trạng Aiven qua VERIFY_IDENTITY rồi phục hồi vào schema local mới, số dòng 30 bảng khớp nguồn. Phát hiện 20 hóa đơn không có invoice_items, payments và room_amenities rỗng; đối soát hóa đơn chưa đạt. Đây là thiếu dữ liệu online có sẵn. Không tự tạo thu tiền giả hoặc chạy lại seed production. tasks/week9-restore-check.json; dump chỉ lưu .local/backups.

Đã thử StorageService lưu ảnh mô phỏng public/private, backup/restore sang thư mục mới và đối chiếu byte; private nằm ngoài public. Chưa thử quyền HTTP tải file trong ca này, chưa xác minh storage bền trên Render. tasks/week9-upload-restore-check.json.

Đã xuất lại báo cáo tổng hợp 61 trang và PPTX 14 slide theo kết quả trên; kiểm hình render đủ trang/slide, không có cắt chữ nhìn thấy, 0 khung chữ slide bị tràn. Tuần 9 vẫn mở do chất lượng dữ liệu demo online, revision Render, upload bền, demo toàn vòng và điện thoại mạng khác.

## Bổ sung kiểm vận hành ngày 19/12/2026

Đã đo GET phòng trên hosting: 20 lượt tuần tự p95 366,58 ms; 10 lượt với đồng thời 2 p95 1.284,85 ms, không lỗi. Có 1 lượt đầu và 2 làm nóng riêng, tổng 33 yêu cầu. Mẫu nhỏ, không phải kiểm tải tối đa hoặc AI; không xác định cold start. Bằng chứng tasks/week9-hosting-performance.json, script deploy/check-hosting-performance.cjs.

Phát hiện cần phân biệt: công cụ kiểm Aiven dùng CA có xác thực, nhưng runtime backend và migration mặc định vẫn rejectUnauthorized=false. Chưa nghiệm thu xác thực chứng chỉ ứng dụng. Cần cấu hình CA đồng bộ trước đổi cờ/deploy để tránh mất kết nối. Storage ghi local filesystem, Compose có volume nhưng chưa xác minh mount bền của Render; backup DB không chứa upload. Đã ghi quy trình/giới hạn trong deploy/DEPLOY_GUIDE.md và bỏ khẳng định miễn phí 100%.

W9-06 hoàn tất phép đo giới hạn đã nêu; W9-05 vẫn mở. Không có thay đổi mã backend hoặc cấu hình production trong đợt này. Báo cáo Word/slide phản ánh mốc trước lượt đo này; đọc bổ sung này cùng bằng chứng mới, chưa khẳng định đã xuất lại hai artifact.

## Hoàn tất xuất slide ngày 19/12/2026

Người dùng đã đồng ý dùng PowerPoint cục bộ thay @oai/artifact-tool đang thiếu. Đã xuất lại report/deliverables/Slide_Bao_Ve_DATN_Nha_Tro_826.pptx gồm 14 slide, 14 trang ghi chú thuyết trình, hai bảng chỉnh sửa được. Giữ tông xanh và kích thước 16:9 của deck cũ; thay nội dung lỗi thời, bỏ nhận định khảo sát thực địa và hoàn thành 100%. Đã kiểm ảnh render của đủ 14 slide, kiểm khung chữ không tràn. Nước 15.000/phòng/tháng, tổng mẫu 1.795.000 đồng, AI tách 7 Gemini + 3 guard. Bằng chứng tasks/slides-refresh-20261219.json. Script report/scripts/export-slides-powerpoint.ps1 đọc Markdown, sao lưu bản trước trong .local và xuất qua PowerPoint.

Báo cáo bốn chương và slide đã đồng bộ bằng chứng đến 19/12. Việc xuất tài liệu không đóng các mục nghiệm thu còn mở: điện thoại mạng khác, tải hosting, demo toàn vòng, kiểm AI sâu và vận hành/khôi phục.

## Cập nhật 19/12/2026: báo cáo tổng hợp và bắt đầu tuần 9

Đã biên tập Chương 4 theo hiện trạng, xuất lại báo cáo bốn chương, sửa mô tả SSE ở Chương 1 và ví dụ nước trong kế hoạch H01 thành 15.000 đồng/phòng/tháng. Kịch bản 14 slide đã đồng bộ số liệu và giới hạn; file PPTX chưa xuất lại, đang chờ người dùng cho phép dùng PowerPoint cục bộ do thiếu @oai/artifact-tool theo skill Presentations. Không dùng deck cũ để khẳng định nghiệm thu.

Tuần 9 đã kiểm chỉ đọc HTTPS/CORS và Aiven TLS có xác thực CA. Online có 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn, nước 15.000/phòng/tháng. Không seed hoặc ghi nghiệp vụ production. Lượt phòng đầu 25,66 giây, chưa nghiệm thu hiệu năng. Bằng chứng tasks/week9-hosting-readonly-check.json, kế hoạch tasks/week9-plan.md, báo cáo report/weekly/TUAN_9_TRIEN_KHAI_THUC_TE.md.

Còn kiểm điện thoại mạng khác, demo toàn vòng, tải hosting, lưu bền upload và phục hồi hiện trạng. Các mục mở tuần 7–8 giữ nguyên; điều chỉnh kỳ đã chốt chỉ hỗ trợ điểm bàn giao nội bộ đủ điều kiện. Không đánh dấu hoàn thành toàn bộ H01.

## Xuất Word tuần 7 và 8 ngày 19/12/2026

Đã xuất report/deliverables/Bao_Cao_Tien_Do_Tuan_7_Nha_Tro_826.docx và Bao_Cao_Tien_Do_Tuan_8_Nha_Tro_826.docx, mỗi bản 2 trang, số liệu chốt ngày 18/12/2026. Người dùng đã cho phép dùng Python và Word cục bộ thay runtime Codex thiếu. Đã render bằng Word 2021 và kiểm trực quan đủ 4 trang, không cắt chữ/bảng, font và ngắt trang đã chỉnh. Bằng chứng tasks/week7-week8-word-export.json; nguồn chốt report/weekly/NOI_DUNG_WORD_TUAN_7_8.md; script report/scripts/build-week7-week8.py.

Hai báo cáo ghi đúng dữ liệu mô phỏng, phạm vi kiểm thử và công việc còn mở. Trạng thái “Word chưa xuất” trong các nhật ký cũ đã được giải quyết cho hai báo cáo tuần này. Chưa xuất lại báo cáo tổng hợp bốn chương hoặc slide, không đánh dấu nghiệm thu toàn bộ tuần 7–8.

## Xác minh hosting sau deploy ngày 18/12/2026

Commit chức năng 009bad6: trạng thái GitHub Vercel success; bundle giao diện công khai có biểu mẫu Lưu điều chỉnh có lịch sử. POST chat thử trả HTTP 200; đối chiếu metadata bản ghi assistant trên Aiven có responseSource=clarification-guard. Bằng chứng tasks/week8-hosting-feature-check.json. Đã xác minh hai tính năng mới hiện diện sau deploy; không ghi điều chỉnh tài chính trên hosting và không suy thành nghiệm thu toàn bộ giao dịch online.

### Kết quả Gemini sau sửa bước hỏi rõ

Lượt kiểm thứ hai ngày 18/12/2026: 10/10 câu đạt tiêu chí đã định nghĩa; AI01..06 và AI08 gọi Gemini thật (có token, nguồn llm), AI07/AI10 dùng clarification-guard, AI09 dùng privacy-guard. Đã đọc lại câu trả lời: giá, diện tích, sức chứa, tiện ích và thẻ phòng khớp fixture. Bằng chứng tasks/week8-live-ai-result.json. Đây là 7 lượt hỏi có provider trong bộ 10, không phải 10 lượt gọi Gemini. Lượt đầu có fallback vẫn được giữ để ghi nhận độ ổn định chưa tuyệt đối. Chưa nghiệm thu prompt injection/RAG toàn diện hoặc p95 AI.

Bản Word chưa xuất trong phiên này vì công cụ nạp workspace runtime/render của Documents không có. Nguồn Markdown là bản mới nhất; không coi bản Word tuần cũ đã đồng bộ.

## Điều chỉnh bàn giao kỳ đã chốt và kiểm tuần 8 ngày 18/12/2026

Đã có POST /admin/room-month-charges/correct-handover và giao diện quản trị. Phạm vi: sửa chỉ số bàn giao giữa hai đoạn ở liên tục trong cùng kỳ đã chốt, giữ nguyên hai mốc ngoài, ngày ở và nước 15.000 đồng/phòng/tháng. Không sửa meter_events, contract.electricStartReading hoặc snapshot hóa đơn cũ. Phân bổ điện đã điều chỉnh là dữ liệu dùng khi lập hóa đơn thay thế cho kỳ đó.

Điều kiện: quản trị; expectedVersion đúng; mọi hóa đơn chưa hủy trong phòng/kỳ phải được xử lý trước; không có hợp đồng đã quyết toán; chỉ số mới nằm giữa hai mốc ngoài và khác giá trị cũ. Hóa đơn đã thu không được hủy để lách điều kiện. Điều chỉnh điện đầu/cuối kỳ, ngày ở, số tiền nước, hóa đơn đã thu hoặc đã quyết toán vẫn ngoài phạm vi này và cần chứng từ/đối soát riêng.

Lưu sự kiện room_month_corrected trong financial_events của hợp đồng bàn giao, amount=0, balanceBefore=balanceAfter. Đây là nhật ký điều chỉnh phân bổ, không phải thu/chi cọc. response_json giữ before/after, chargeId, boundaryDate và version; requestHash/idempotencyKey chống lặp. Transaction khóa phòng rồi hợp đồng; cập nhật hai phân bổ và nhật ký nguyên tử. Không thêm migration. UI hiển thị lịch sử và bắt buộc xác nhận.

Đã kiểm 15/15 E2E nghiệp vụ. Ví dụ 120→160→240 sửa thành 120→170→240: hóa đơn 645.000/1.290.000 đổi thành 680.000/1.255.000; tổng giữ 1.935.000, nước vẫn 5.000+10.000. Hóa đơn đã hủy giữ số cũ. Bằng chứng tasks/week7-handover-correction-result.json. UI 360/1280px qua luồng chốt, điều chỉnh, lưu lịch sử và sinh hóa đơn thay thế; tasks/week7-handover-correction-browser.json, ảnh report/images/week7-handover-correction. Chưa coi đây là xử lý mọi loại điều chỉnh tài chính.

Kiểm Gemini thật lần đầu trên bộ 10 phòng: 3 câu fallback, 4 câu LLM đạt, 1 câu bảo vệ riêng tư đạt, 2 câu cần xem lại; tasks/week8-live-ai-before-clarification.json. Phát hiện W8-B02: LLM tự hiểu tầng thấp là tầng 1. Đã thêm clarification-guard trước provider cho tầng mơ hồ/tổng chi phí thiếu điều kiện; giữ nguyên logic hỏi rõ đã có ở local. 73/73 unit đạt, tasks/week8-clarification-unit-result.json. Các lượt guard không được tính là gọi Gemini.

Đo GET /rooms cục bộ: 25 mẫu tuần tự sau 3 lượt làm nóng, p95=10,24ms, 0 lỗi; tasks/week8-read-performance.json ghi cấu hình máy/phương pháp. Đây không phải tải đồng thời hay p95 hosting/AI. Website và API công khai đều trả 200 ở lượt kiểm; API mất khoảng 24,8 giây. HTTP 200 không chứng minh đã deploy đúng commit.

## Tuần 8 đợt đầu ngày 18/12/2026

Bắt đầu sớm theo H01 mục 9. Tạo schema MySQL riêng từ migration và seed: 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn; giữ bộ dữ liệu chatbot cố định. Bộ 10 câu đã phát hiện W8-B01: chuẩn hóa Đ/đ làm bộ lọc điều hòa trả rỗng. Đã sửa tại ToolRegistryService, chạy lại đạt.

Kết quả: 13/13 E2E chatbot (10 câu HTTP, trạng thái cập nhật cùng phiên, provider lỗi giả lập, quyền đọc/ghi phiên); 15/15 hồi quy nghiệp vụ tuần 7; 71/71 unit; backend build và lint phần sửa đạt. Bằng chứng tasks/week8-chatbot-api-result.json, week8-business-regression-result.json, week8-unit-result.json và week8-db-evidence.json; trước sửa lưu week8-chatbot-before-fix.json.

Đây là kiểm DB và nhánh local/fallback với provider giả lập, không phải 10 câu Gemini thật. Không sửa dữ liệu hosting. Chưa kiểm bản mới sau deploy, chưa nghiệm thu toàn bộ năm UC/mobile/p95/RAG. Tuần 7 vẫn còn điều chỉnh kỳ đã chốt, demo cuối và Word. Kế hoạch tasks/week8-plan.md; báo cáo report/weekly/TUAN_8_KIEM_THU_VA_SUA_LOI.md.

## Hoàn tác chuyển cọc gia hạn — 18/12/2026

- API đảo giao dịch cọc hỗ trợ sự kiện chuyển đi trên hợp đồng nguồn. Tạo đồng thời hai bút toán đảo có liên kết, giữ nguyên lịch sử và không tạo phiếu thu tiền mặt.
- Chỉ quản trị được thao tác; hợp đồng nguồn phải ended, hợp đồng nhận chưa quyết toán và còn đủ số dư. Nếu cọc đã dùng khiến số dư thiếu, phải đối soát và hoàn tác khoản sử dụng trước. Không cho đảo riêng sự kiện chuyển vào.
- Kiểm MySQL trên schema thử độc lập: 15/15 E2E đạt, gồm thiếu quyền, retry đồng thời, mã lặp khác nội dung, đảo hai lần, thiếu số dư sau bù nợ, khôi phục số dư hai bên và chặn nguồn đã quyết toán. Bằng chứng: tasks/week7-transfer-reversal-api-result.json. Tất cả hồ sơ kiểm đều mô phỏng.
- Unit test đạt 71/71 (12 suites), bằng chứng tasks/week7-transfer-reversal-unit-result.json. Backend/frontend build và lint phần sửa đạt. Giao diện lịch sử bổ sung tên bút toán đảo chuyển; dùng thao tác Hoàn tác hiện có. Chưa kiểm thao tác ghi này bằng trình duyệt hoặc trên hosting.
- Không cần migration mới. Backend cũ không hiểu hai loại bút toán đảo mới; cần triển khai đồng bộ, không rollback về bản cũ sau khi đã ghi giao dịch đảo.
- W7-03/TD-03 còn điều chỉnh kỳ đã chốt. Rà mã xác nhận mốc điện của kỳ đã chốt vẫn bị khóa; hướng tiếp theo là chứng từ điều chỉnh có liên kết và số chênh lệch, giữ snapshot hóa đơn cũ, kiểm cả tăng/giảm công nợ và nước tổng 15.000 đồng/phòng/tháng. Đây là thiết kế dự kiến, chưa có API điều chỉnh kỳ.
- W7-05 còn bộ demo cuối và báo cáo Word. Tuần 7 chưa nghiệm thu toàn bộ; trạng thái này cập nhật các ghi chú “chưa hỗ trợ đảo chuyển” trong những đợt trước.

## Chuyển cọc gia hạn — 15/12/2026

- Bổ sung POST /admin/contracts/:id/deposit-transfers và mục chuyển cọc trong Cọc / Quyết toán. Chỉ từ hợp đồng ended sang bản gia hạn trực tiếp active, cùng phòng, ngày nối tiếp và cùng người đại diện; không tự chuyển lúc kích hoạt.
- Hợp đồng cũ phải đủ hóa đơn/kỳ nước, hết nợ và preview.ready=true. Kiểm expectedVersion, số tiền nguyên dương không vượt số dư nguồn hoặc cọc thỏa thuận còn nhận ở đích.
- Khóa room → hợp đồng nguồn → đích → hóa đơn; hai bút toán deposit_transfer_out/in trong cùng transaction, idempotency trên nguồn và mã liên kết ở đích. Không tạo Payment, không coi là doanh thu hay hoàn tiền thực; sự kiện nguồn liên kết targetEventId, sự kiện đích ghi sourceContractId.
- Preview thêm depositTransferredIn/Out và renewalTarget. depositReceived ở đích gồm cọc chuyển vào; UI ghi rõ Cọc nhận và chuyển vào. Chưa hỗ trợ đảo chuyển cọc; endpoint đảo cọc hiện tại không chấp nhận hai loại sự kiện chuyển. Không thay/xóa bút toán để sửa sai.
- Kiểm DB thử riêng: 15/15 E2E gồm phân quyền, còn nợ, vượt số dư, sai đích, retry đồng thời, đổi payload cùng mã, số dư hai bên và không tạo phiếu thu. 71/71 unit; backend/frontend build và lint phần sửa đạt. UI 360/1280px mở đúng mục, chặn xác nhận thiếu điều kiện, không tràn ngang/pageerror; chưa kiểm click ghi chuyển cọc bằng browser.
- Bằng chứng tasks/week7-transfer-api-result.json, week7-transfer-unit-result.json, week7-transfer-browser-check.json. Không có migration mới; không ghi chuyển cọc trên hosting. Cần backend/frontend mới đồng bộ trước dùng, không rollback backend cũ sau phát sinh transfer vì công thức cũ không hiểu sự kiện chuyển.
- Nhật ký chatbot mới đã kiểm online: responseSource=llm, providerAttempted=true, providerFailed=false, nước đúng; tasks/week7-chat-provenance-hosting.json.
- TD-03 đã bổ sung chuyển cọc trong phạm vi trên; còn điều chỉnh kỳ đã chốt và hồi quy sâu tuần 8. W7-05 còn bộ demo cuối và Word; tuần 7 chưa hoàn tất toàn bộ.

## Hoàn thiện kiểm chatbot cơ bản — 15/12/2026

- Đối chiếu H01 PI 3.3/3.4 và W7-04: đã có provider thật, truy vấn phòng/giá và kiểm dự phòng khi provider lỗi bằng mock. Thêm metadata responseSource (llm, database-local, database-fallback, privacy-guard, insufficient-information), providerAttempted và providerFailed; không lưu exception thô, không backfill lịch sử. Không thay schema hay phản hồi public.
- Ba ca online đạt: chặn PII khách khác; SSE trả các token và done với giá nước đúng; GET phiên chat thuộc user bằng khách vãng lai trả 404. Dữ liệu câu hỏi/phiên mới đều mô phỏng; không sửa phòng/hợp đồng/hóa đơn.
- 71/71 unit, 12 suites; backend build và eslint phần sửa đạt. Bằng chứng tasks/week7-chat-provenance-unit-result.json, tasks/week7-chatbot-acceptance-live.json. Các ca online kiểm bản đang chạy trước sửa metadata; metadata mới cần kiểm lại sau deploy.
- SSE hiện chia câu trả lời sau khi sinh xong, chưa streaming token từ provider. Chưa tuyên bố đạt kiểm prompt injection toàn diện, p95 hoặc trọn bộ 10 câu AI H01. Các mục này kiểm tiếp tuần 8.
- W7-04 đạt phạm vi chatbot cơ bản. W7-03 còn chuyển cọc gia hạn/điều chỉnh kỳ đã chốt; W7-05 còn chốt bộ demo và xuất Word. Không đóng toàn bộ tuần 7.

## Kiểm Gemini trên hosting sau Live — 15/12/2026

- Hai câu hỏi mô phỏng gửi qua API public trên Render đều HTTP 200: giá nước trả 15.000 đồng/phòng/tháng; tìm phòng không quá 2 triệu trả 4 thẻ phòng.
- Đối chiếu riêng bản ghi assistant của hai câu thử trên Aiven: có prompt_tokens/completion_tokens > 0 và functionCalls lần lượt get_pricing/search_rooms. Xác nhận có gọi provider và công cụ trên hosting. Không xuất khóa, sessionKey hoặc dữ liệu khách thuê vào bằng chứng.
- Bằng chứng tasks/week7-gemini-hosting-live-check.json. Đạt kiểm tích hợp Gemini online cho hai tình huống; chưa suy thành nghiệm thu toàn bộ RAG, SSE, chống prompt injection, quyền dữ liệu riêng hoặc toàn bộ tuần 7.
- Email đặt lại mật khẩu online đã được người dùng xác nhận nhận thư/đăng nhập. Các mục nghiệp vụ mở và kiểm sâu tiếp tục theo bảng theo dõi tuần.

## Gemini AI Studio kết nối thành công — 15/12/2026

- Khóa AI Studio mới đọc được danh sách model. Phát hiện tiền tố AQ. không đủ để suy ra Vertex Express; đã thay bằng cấu hình LLM_GEMINI_BACKEND (developer mặc định, vertex-express khi chọn rõ). Khóa gửi qua header, không query URL; không log exception thô.
- Google trả 404 với gemini-2.5-flash: không còn dành cho người dùng mới, đề xuất gemini-3.5-flash-lite. Đã cập nhật model cục bộ theo phản hồi và kiểm thật: 2 HTTP 200, gọi tool thành công, đáp đúng 15000/phòng/tháng với dữ liệu mô phỏng. Bằng chứng tasks/week7-provider-check.json.
- 69/69 unit (12 suites), backend build và eslint file sửa đạt. File riêng .local/render-gemini.env chuẩn bị cho Render, không commit.
- Cần cập nhật 5 biến trong Render rồi deploy và kiểm chatbot online. Chưa coi kết quả probe cục bộ là nghiệm thu hosting hoặc toàn bộ RAG/guardrails.

## Nghiệm thu luồng đặt lại mật khẩu trên hosting — 15/12/2026

- Tài khoản nhận thử tồn tại trên Aiven; POST /api/v1/auth/forgot-password trên Render trả HTTP 200.
- Người dùng xác nhận đã nhận email, đặt lại mật khẩu và đăng nhập thành công. Xác nhận phía người dùng, không thu thập mật khẩu hoặc liên kết reset.
- Bằng chứng: tasks/week7-hosting-password-reset-check.json. Luồng email đặt lại mật khẩu trên hosting đạt cho tài khoản thử đã xác nhận; không suy thành kiểm đầy đủ mọi trường hợp hết hạn/tái sử dụng token.
- Resend đang dùng sender thử onboarding@resend.dev; gửi cho khách thuê khác cần tên miền gửi được xác minh. Gemini vẫn 403 API_NOT_ENABLED theo lần kiểm 15/12; tuần 7 chưa nghiệm thu toàn bộ.

## Tiếp tục kiểm môi trường — 15/12/2026

- Probe Gemini mới vẫn 403 API_NOT_ENABLED: tasks/week7-provider-check-2026-12-15.json. Cần chủ tài khoản bật API đúng project; chưa nghiệm thu AI.
- Đã chuẩn bị .local/render-mail.env chứa đúng 3 biến MAIL_PROVIDER/RESEND_API_KEY/MAIL_FROM, bị Git bỏ qua, dành để nhập vào Render Environment. Chưa có quyền quản trị Render để tự nhập; không coi file trên máy là cấu hình hosting.
- Kiểm SELECT xác nhận email nhận thử của người dùng chưa có tài khoản website. Chưa gửi yêu cầu quên mật khẩu cho email không tồn tại, chưa tạo tài khoản hoặc đổi mật khẩu thay người dùng. Sau khi cấu hình Render, người dùng cần đăng ký tài khoản kiểm do mình kiểm soát để kiểm trọn luồng đặt lại mật khẩu.

## Xác nhận nhận email thử — 13/12/2026

- Người dùng xác nhận đã nhận thư thử Resend. Đã cập nhật tasks/week7-resend-live-check.json: inboxReceiptConfirmed=true. Đây là kiểm gửi từ máy cục bộ qua HTTPS; chưa nghiệm thu forgot-password trên hosting.
- Kiểm file private trên ổ đĩa: CA tồn tại, SMTP nhầm đã bỏ, provider Resend và người nhận đúng, có khóa. IDE đang giữ buffer cũ gây save conflict; cần bỏ buffer cũ và mở lại bản trên đĩa, không ghi đè.

## Gửi thử Resend thành công — 13/12/2026

- Theo yêu cầu rõ ràng của người dùng, dùng khóa hiện tại trong file private để gửi một thư kiểm thử đến hộp thư đã xác nhận. Resend trả HTTP 200 và message ID; dùng idempotency key để tránh gửi lặp.
- Bằng chứng tasks/week7-resend-live-check.json. Chỉ xác nhận nhà cung cấp đã chấp nhận, chưa xác nhận thư đến hộp thư. Gửi từ máy cục bộ qua HTTPS, chưa phải luồng đặt lại mật khẩu trên hosting.
- Mã tích hợp đã ở main f03a6e3; Render còn cần MAIL_PROVIDER=resend, RESEND_API_KEY, MAIL_FROM. Không đưa khóa hoặc message ID vào Git.

## Bổ sung Resend HTTPS — 13/12/2026

- MailService hỗ trợ MAIL_PROVIDER=resend, RESEND_API_KEY, MAIL_FROM để gửi đặt lại mật khẩu qua HTTPS; giữ SMTP. Timeout 20 giây, không theo redirect, không log bí mật/lỗi thô; phản hồi public không thay đổi.
- 68/68 unit tests (11 suites), build backend và eslint các file sửa đạt. Bằng chứng tasks/week7-resend-unit-result.json.
- File private trên ổ đĩa chưa có RESEND_API_KEY khi kiểm; đã hỏi người dùng lưu lại đúng file. Chưa gửi email thật, chưa xác nhận hộp thư nhận. Hosting cần thêm ba biến Resend trong Render Environment; cấu hình private cục bộ không tự đồng bộ lên Render.
- Gemini vẫn chặn như ghi nhận trước; không đánh dấu nghiệm thu toàn bộ tuần 7.

## Kiểm nghiệp vụ có đăng nhập và chẩn đoán AI/email — 13/12/2026

- Đăng nhập quản trị hosting qua API và Chrome thành công. Dashboard, báo cáo doanh thu, chi tiết hợp đồng/hóa đơn trả 200; xem trước quyết toán và phân bổ nước trả 201. Không ghi giao dịch tài chính.
- Trình duyệt mở danh sách hợp đồng/hóa đơn và hộp thoại Cọc / Quyết toán, không có pageerror. Bằng chứng: tasks/week7-hosting-authenticated-check.json, tasks/week7-hosting-admin-browser-check.json. Đây chưa phải kiểm toàn bộ luồng ghi thu tiền/hoàn tác trên production.
- Chat public với câu hỏi mô phỏng trả đúng nước 15.000 đồng/phòng/tháng; chưa chứng minh Gemini thực thi. Probe khóa cục bộ vẫn 403 API_NOT_ENABLED.
- Phát hiện SMTP trong file private điền nhầm kết nối MySQL Aiven; kiểm protocol thất bại EPROTOCOL. Đã xóa các trường SMTP sai trong file private, giữ nguyên DB. Chưa gửi thư.
- Render Free chặn cổng SMTP 25/465/587: https://render.com/articles/can-i-send-email-over-smtp-from-render . Cần cấu hình nhà cung cấp email qua HTTPS hoặc đổi phương án hosting; không tự nâng gói trả phí. Đang chờ người dùng chỉ định hộp thư nhận thử.
- AI/email chưa nghiệm thu; cần bật API đúng project Google và cấp cấu hình dịch vụ email đúng. Bằng chứng: tasks/week7-hosting-ai-mail-check.json và tasks/week7-smtp-connection-check.json.

## Kiểm tra sau Resume/Live — 13/12/2026

- Sau người dùng báo Live, API /pricing và /rooms trả 200; kiểm giá nước công khai và chi tiết phòng đạt 15.000 đồng/phòng/tháng.
- Hai route POST settlement-preview và deposit-events/reverse trả 401 khi chưa xác thực. Đây là kiểm tồn tại route và chặn truy cập, không phải nghiệm thu giao dịch.
- Frontend Vercel có bundle quyết toán/đảo cọc và liên kết hóa đơn thay thế tuần 7. Trang chủ 360/1280px không có pageerror hoặc tràn ngang; đã xem ảnh mobile.
- Bằng chứng: tasks/week7-hosting-live-check.json và tasks/week7-hosting-browser-check.json. Chưa đối chiếu revision backend từ dashboard, chưa kiểm nghiệp vụ có đăng nhập trên hosting; AI/SMTP vẫn chưa nghiệm thu.

## Nâng CSDL hosting tuần 7 — 13/12/2026

- Người dùng đã Suspend Render; xác minh API trả 503 cùng thông báo suspended.
- Đã tạo backup mới qua VERIFY_IDENTITY, khôi phục vào DB cục bộ riêng và đối chiếu số dòng đủ 26 bảng trước nâng cấp. Backup và CA chỉ lưu `.local/`, không đưa Git.
- Đã áp dụng đúng 7 migration tuần 7 trên Aiven. Kiểm sau nâng: `backendSchemaReady=true`; số dòng của 25 bảng nghiệp vụ cũ giữ nguyên; giá nước per_room 15000. Không chạy seed hoặc migration giá nước cũ.
- Backend/frontend build đạt. Bằng chứng: `tasks/week7-hosting-migration-result.json`, `tasks/week7-hosting-preflight-ready.json`, `tasks/week7-hosting-data-check.json`.
- CSDL đã sẵn sàng để triển khai. Render đang Suspend, cần Resume và Deploy latest commit sau khi push main; chưa xác nhận bản mới chạy online. AI/SMTP chưa nghiệm thu; các hạng mục tuần 7 khác giữ trạng thái đang theo dõi.

## Cập nhật kết nối Aiven và sao lưu — 13/12/2026

- Đã nhận CA, lưu trong `.local/aiven-ca.pem` bị Git bỏ qua; kết nối Aiven xác minh TLS thành công. Không đưa thông tin xác thực vào báo cáo.
- Hosting có 26 bảng; migrations chỉ ghi InitSchema1764000000000. Preflight không phát hiện yêu cầu mở/hợp đồng active/successor trùng; chưa đủ schema tuần 7.
- Đã dùng mysqldump với VERIFY_IDENTITY, sao lưu ở `.local/backups/`; khôi phục đủ 26 bảng vào DB thử riêng và chạy thành công 7 migration tuần 7 trên bản sao. Không chạy migration giá nước cũ.
- Bằng chứng: `tasks/week7-hosting-upgrade-preparation.json`. Hosting chưa bị sửa; chưa deploy. Cần bố trí tạm dừng ghi của ứng dụng, làm mới backup/preflight trước nâng bản thật; AI/SMTP vẫn còn chặn như trước.

## Kiểm điểm chặn môi trường — 13/12/2026

Đã kiểm lại công cụ: CUA vẫn không có app/browser, native pipe/browser access host unavailable; không có CLI gcloud/avn/render hoặc biến môi trường quản trị tương ứng. Chỉ tìm thấy backend/.env với DB localhost, SMTP_USER/PASS trống. Không dùng kết nối cục bộ để chạy migration hosting.

Probe Gemini dùng endpoint Vertex Express. Đã đọc phản hồi lỗi dưới dạng nhãn cố định, không ghi message/metadata thô hoặc khóa. HTTP 403 phân loại API_NOT_ENABLED: API chưa được dùng/bật hoặc bị tắt trong project gắn với khóa. Đây là chẩn đoán cụ thể hơn ACCESS_DENIED, không khẳng định quota/khóa rò rỉ. Cần chủ tài khoản bật aiplatform.googleapis.com trong đúng project hoặc cấp cấu hình hợp lệ; chưa có quyền thực hiện từ phiên này. Ba ca kiểm classifier đạt: nhận diện key-leaked qua thông báo giả mà không lộ dữ liệu, không suy sai từ 403 chung, phân loại API tắt/quota. Không tính ba ca này vào 66 unit của hệ thống.

Đã tạo .local/hosting-week7.env nếu chưa tồn tại, có các trường Aiven/SMTP/Render trống để người dùng điền trên máy. Git check-ignore xác nhận file bị bỏ qua; không ghi giá trị vào chat/Git. Không nạp file hoặc chạy migration/gửi email khi thiếu cấu hình. Đã hỏi người dùng bật API và bổ sung thông tin tại file; đây là thiếu quyền/kết nối, không phải chờ duyệt sửa mã. Giữ nhánh week7-integration, chưa triển khai hosting hoặc gửi thư thật. Không đánh dấu TD-08/tuần 7 hoàn tất.

Bằng chứng: tasks/week7-provider-check.json, backend/test/provider-diagnostics.cjs và provider-diagnostics.test.cjs. Chỉ có kiểm chẩn đoán mới; không báo chạy lại toàn bộ E2E/build trong lượt này.


## Cập nhật tuần 7 đợt 7 — 13/12/2026

Đã hoàn tác nhận cọc/bù nợ ghi nhầm trước quyết toán, giữ giao dịch gốc và liên kết reverses_event_id UNIQUE. Cọc đã bù phải đảo bù trước khi đảo nhận; công nợ/số dư cập nhật nguyên tử. UI bắt buộc lý do/xác nhận. Migration 1797152000000 đã áp dụng DB thử, giữ 28 bảng nghiệp vụ + 2 kỹ thuật. 66/66 unit, 14/14 E2E và 4 nhóm UI đạt; build/lint/preflight đạt. Bằng chứng tasks/week7-deposit-reversal-*.json và report/images/week7-deposit-reversal.

Đã thay SMTP stub bằng transport Nodemailer thực, bỏ log token/người nhận, kiểm 3 ca mock. Chưa gửi thư thật vì SMTP_USER/PASS trống. Probe Gemini thật với dữ liệu mô phỏng trả HTTP 403; chưa nghiệm thu AI. Công cụ trình duyệt không truy cập được Render/Aiven, chưa nâng DB hosting; không merge main. Đã hỏi bổ sung quyền truy cập/cấu hình cục bộ, không cần gửi mật khẩu vào chat. Bằng chứng tasks/week7-provider-check.json. TD-03/04 còn chuyển cọc gia hạn/điều chỉnh kỳ chốt và kiểm sâu tuần 8; TD-08 còn môi trường thật. Tuần 7 chưa hoàn tất, Word chưa xuất lại. Chi tiết báo cáo tuần 7 đợt 7.


## Cập nhật tuần 7 đợt 6 — 13/12/2026

Kiểm đợt 6 ngày 13/12/2026: 63/63 unit (10 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome; build hai phía và lint đạt. Preflight schema thử replacementReady=true, backendSchemaReady=true. Đã xem ảnh 360px; chỉ bản C còn nợ, A/B giữ tổng gốc và nợ 0.

Đã liên kết hóa đơn tháng lập lại với bản đã hủy ngay trước, UNIQUE/FK giữ chuỗi một-một. Giữ tổng/khoản mục/lý do bản cũ và công nợ bản hủy bằng 0; không ghép ngược lịch sử cũ. UI Lịch sử hóa đơn cho đi trước/sau trong chuỗi. Migration 1797151000000 đã áp dụng schema thử, giữ 28 bảng nghiệp vụ + 2 kỹ thuật. Dữ liệu kiểm mô phỏng; bằng chứng tasks/week7-replacement-*.json, ảnh report/images/week7-replacement. Chi tiết tại báo cáo tuần 7 đợt 6.

TD-04 có liên kết thay thế cơ bản; còn đảo sổ cọc và kiểm sâu draft/issue/reversal tuần 8. Tuần 7 vẫn mở AI/SMTP/hosting. Hosting cần đủ sáu migration tuần 7 trước triển khai; chưa merge main. Word chưa xuất lại.


## Cập nhật tuần 7 đợt 5 — 13/12/2026

Đã thay xóa khoản thu bằng hoàn tác có lý do và lịch sử cho cash/bank_transfer. Phiếu gốc/minh chứng giữ nguyên; công nợ cập nhật một lần dưới khóa, doanh thu loại khoản đã hoàn tác. UI Lịch sử thu yêu cầu đối chiếu trước xác nhận. Chặn khoản từ cọc, hợp đồng đã quyết toán và hoàn tác lần hai; gửi lại cùng idempotencyKey trả cùng kết quả.

Migration 1797150000000 thêm reversed_at/reversal_reason trên payments, đã áp dụng schema thử riêng; không thêm bảng (28 nghiệp vụ + 2 kỹ thuật). Bằng chứng tasks/week7-reversal-*.json; ảnh report/images/week7-reversal; báo cáo chi tiết report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md đợt 5. Dữ liệu kiểm mô phỏng. TD-04 còn đảo sổ cọc, liên kết thay thế và kiểm sâu tuần 8. AI/SMTP/hosting chưa nghiệm thu, chưa đóng tuần 7; Word chưa xuất lại. Hosting cần đủ năm migration tuần 7 trước triển khai.


## Cập nhật tuần 7 đợt 4 — 12/12/2026

Đã triển khai cọc thực nhận, trả phòng → closing, đối chiếu hóa đơn thiếu, bù nợ từ cọc, hoàn cọc có chứng từ và chốt quyết toán. Không suy cọc thực nhận từ cọc thỏa thuận; nước vẫn 15.000 đồng/phòng/tháng, chờ hết tháng mới chốt phân bổ. Có financial_events/idempotency, charge_key và khóa khoản hoạt động; không tạo trùng khoản từ hóa đơn lịch sử. Quyết toán khách cũ giữ nguyên phòng đang có khách mới. Dữ liệu kiểm là mô phỏng.

Kiểm hiện hành: 63/63 unit, 14/14 E2E MySQL, 5 nhóm UI cọc + 5 nhóm hồi quy UI nước; build hai phía/lint đạt. Preflight schema thử đạt; 28 bảng nghiệp vụ + 2 kỹ thuật. Bằng chứng tasks/week7-settlement-*.json; ảnh report/images/week7-settlement. Chi tiết nghiệp vụ, đối chiếu H01, cách kiểm và giới hạn tại [Báo cáo tuần 7](weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md), phần đợt 4.

TD-03 đã có quyết toán cơ bản; TD-04 vẫn mở reversal/audit, chuyển cọc gia hạn và xử lý sai dữ liệu đã chốt. Tuần 7 chưa hoàn tất: còn provider AI/SMTP, kiểm sâu và hosting. Chưa áp dụng migration hosting; giữ week7-integration, không merge main trước nâng DB. Markdown mới nhất; Word chưa xuất lại. Mọi trạng thái còn thiếu ở đợt 1–3 là lịch sử, xem cập nhật này và báo cáo đợt 4 để xác định hiện trạng.


## Tiến độ tuần 7 đợt 3 ngày 12/12/2026

Đã triển khai TK-02/03 cho các hợp đồng nối tiếp cùng phòng/kỳ: nhập mốc điện cuối đoạn, xem trước ngày ở và phân bổ nước, xác nhận chốt sau cuối tháng, rồi sinh hóa đơn theo từng hợp đồng. Tổng nước là 15.000 đồng/phòng/tháng; ngày trống không gán cho khách; làm tròn xuống và chia phần dư theo phần thập phân lớn nhất, hòa theo contractId. Không ước lượng điện theo ngày. Phòng không có ngày ở không tạo khoản nước.

Migration 1797070000000 thêm room_month_charges và room_month_allocations; kèm snapshot đoạn sử dụng/chỉ số điện, version của bản xem trước và liên kết dòng nước. DB thử hiện có 27 bảng nghiệp vụ + 2 kỹ thuật. Chốt dùng khóa phòng; version cũ bị từ chối, hai lần xác nhận cùng version trả cùng bản chốt. Chặn thay đổi ngày ở của kỳ đã chốt qua tạo/gia hạn/kích hoạt/thanh lý và chặn sửa chỉ số của kỳ. Hủy hóa đơn chưa thu giải phóng liên kết allocation trong cùng transaction; lập lại dùng đúng phần nước và mốc điện cũ, giữ hóa đơn hủy để truy vết. Chưa có financial_events hoặc charge_key cho quyết toán.

Ví dụ mô phỏng tháng 11/2026: hợp đồng A ở 01–10/11, giá 1.500.000, điện 120→160; B ở 11–30/11, điện 160→240. Nước A=5.000, B=10.000; tiền điện theo giá tháng 11 là 3.500/kWh. Hóa đơn tương ứng 500.000+140.000+5.000=645.000 và 1.000.000+280.000+10.000=1.290.000 đồng, không có dịch vụ thêm trong ca này. Lập lại hóa đơn A giữ 645.000, không thu thêm một khoản nước cả phòng.

React bổ sung khối Điện bàn giao và phân bổ nước khi đổi khách trong màn hình Hóa đơn. Chọn phòng/hợp đồng bằng danh sách; nhập ngày cuối đoạn sử dụng, chỉ số điện cuối ngày; xem bảng ngày ở/phần nước/điện rồi xác nhận chốt. Thiếu hoặc mâu thuẫn chỉ số, tháng chưa kết thúc và hóa đơn cũ chưa đối chiếu đều báo lý do, không cho chốt. Sau tải lại vẫn thấy bản chốt. Đã sửa kiểu roomId từ kết quả SQL về number để giao diện không ẩn bản chốt.

Kiểm: 63/63 unit trong 10 suite; 12/12 E2E MySQL gồm yêu cầu, gia hạn và phân bổ nước đạt; ca phân bổ được kiểm lại sau sửa kiểu roomId và đạt. Build hai phía, lint phần sửa đạt. Chrome với API thật đạt 5 nhóm mới ở 360/1280px, không pageerror; bảng rộng cuộn trong vùng bảng, trang không tràn ngang. Có kiểm thiếu chỉ số, dữ liệu đổi/expectedVersion sai, quyền admin/customer, chốt đồng thời/idempotent, khóa mốc điện/ngày ở, tổng nước, tổng hóa đơn và hủy/lập lại. Bộ đơn vị có ca 10/20 ngày, 7/8 ngày có khoảng trống, phần dư, tháng nhuận, tháng không khách, chồng ngày và đầu vào sai.

Giới hạn: luồng một hợp đồng/kỳ cũ vẫn được giữ; không tự chuyển hóa đơn lịch sử sang quỹ nước. Khi kỳ đã có hóa đơn chưa hủy, chức năng chốt mới yêu cầu đối chiếu trước, không sửa snapshot đã phát hành/thu. Chưa có công cụ điều chỉnh bản chốt hoặc nhập sai mốc đã lưu. Chốt phân bổ không đồng nghĩa quyết toán cọc hoặc thanh lý hợp đồng. Dữ liệu kiểm tạo trước hợp đồng kết thúc bằng luồng cũ chỉ là fixture, không nghiệm thu TK-04. Dịch vụ khác vẫn tính theo snapshot hợp đồng hiện hành, chưa thay quy tắc chia dịch vụ khi đổi khách.

TD-02 đã nối mốc điện vào hóa đơn nhiều hợp đồng/kỳ; tiếp tục hồi quy tuần 8. TD-03 hoàn thành phân bổ nước/điện trong phạm vi trên, còn closing, deposit_received, sổ cọc, khoản bù nợ/hoàn và hóa đơn quyết toán không lặp khoản. TD-04 đã kiểm hủy/lập lại với allocation, còn financial_events/reversal/charge_key. Tuần 7 chưa hoàn tất. Hosting chưa nhận migration 1796992000000, 1796993000000, 1797070000000; không merge main tự deploy trước kiểm DB hosting.

Bằng chứng: tasks/week7-water-unit-result.json, week7-water-combined-api-result.json, week7-water-api-result.json, week7-water-browser-check.json, week7-water-preflight.json; ảnh report/images/week7-water. Script kiểm trình duyệt report/scripts/check-week7-water-web.cjs, API 3007/Vite 5177, schema riêng nhatro826_w7_1796991127910. Toàn bộ dữ liệu mới là mô phỏng. Báo cáo Markdown được cập nhật; Word tổng chưa xuất lại trong đợt này.


## Tiến độ tuần 7 đợt 2 ngày 12/12/2026

Đã triển khai luồng gia hạn TK-01: tạo successor planned vào ngày kế tiếp endDate cũ, không kết thúc hợp đồng cũ sớm, electricStartReading để NULL khi chưa bàn giao. POST /admin/contracts/:id/activate yêu cầu admin, đến ngày hiệu lực và chỉ số nguyên không âm; đối chiếu chỉ số đầu cùng các mốc điện trước/sau, khóa phòng rồi hợp đồng và lưu mốc handover trong cùng transaction. Chỉ một yêu cầu kích hoạt/gia hạn đồng thời thành công. Hợp đồng cũ ended, hợp đồng mới active; phòng vẫn occupied và lịch sử hóa đơn giữ nguyên.

Migration 1796993000000 đã áp dụng riêng trên DB kiểm tuần 7: active_room_id generated UNIQUE, parent_contract_id UNIQUE, chỉ số đầu nullable, bảng meter_events với ba FK. Tổng đích hiện tại 25 bảng nghiệp vụ + 2 kỹ thuật; chưa tạo quỹ nước hoặc sổ tài chính. Migration kiểm trùng trước khi thay schema, không xóa dữ liệu; down từ chối nếu có planned/chỉ số NULL/mốc điện để không mất bằng chứng. Preflight đã mở rộng kiểm schema gia hạn, bằng chứng tasks/week7-renewal-preflight.json. Chưa áp dụng hosting.

React có nhãn/bộ lọc Chờ hiệu lực và biểu mẫu xác nhận bàn giao, không điền sẵn chỉ số cũ. Thiếu/âm bị chặn ở UI; chỉ số giảm bị API từ chối và giữ biểu mẫu. PDF planned hiển thị chờ bàn giao thay vì null. Sửa thông tin hợp đồng dùng khóa phòng → hợp đồng để không ghi đè trạng thái khi đang kích hoạt; thanh lý bị chặn nếu có gia hạn planned.

Kiểm ngày 12/12: backend/frontend build và lint phần sửa đạt; 58/58 unit đạt; 11/11 E2E MySQL gồm 8 ca đợt 1 và 3 ca gia hạn mở rộng đạt. Ca mới kiểm ngày nối tiếp, không sao chép chỉ số đầu, gửi/kích hoạt đồng thời, ngày chưa tới, thiếu/giảm chỉ số so với mốc đã ghi, quyền admin/customer, một mốc bàn giao, trạng thái phòng, quyền hợp đồng và hóa đơn lịch sử sau kích hoạt. Chrome đạt 4 nhóm mới, không pageerror; xem ảnh 360/1280px ở report/images/week7-renewal. Mọi phòng/hợp đồng mới trong ca kiểm đều mô phỏng.

TD-02 hoàn thành nhánh gia hạn planned/kích hoạt và kiểm quyền lịch sử trong phạm vi trên, chưa đóng toàn bộ: các mốc handover mới chưa được dùng sinh hóa đơn nhiều hợp đồng cùng phòng/kỳ. TD-03 tiếp tục quỹ nước 15.000/phòng/tháng, điện cuối đoạn, closing, deposit_received và sổ cọc/quyết toán. Chưa có hủy/sửa bản planned; thanh lý có planned hiện báo xung đột để tránh làm mất chuỗi gia hạn. Không dùng luồng thanh lý cũ làm bằng chứng đạt TK-04. Hosting vẫn chờ truy cập quản trị/backup/migration trước khi triển khai; bản tuần 7 lưu nhánh week7-integration.

Bằng chứng mới: tasks/week7-combined-api-result.json, week7-renewal-unit-result.json, week7-renewal-browser-check.json, week7-renewal-preflight.json. Script report/scripts/check-week7-renewal-web.cjs dùng API 3007/Vite 5177, PLAYWRIGHT_MODULE_PATH và WEEK7_DATABASE trỏ DB thử riêng. Báo cáo nguồn Markdown đã cập nhật; bản Word tổng chưa xuất lại trong đợt này.


## Tiến độ tuần 7 đợt 1 ngày 11/12/2026

Thực hiện sớm tuần 7 theo mục 9 H01 (24–30/12/2026), trọng tâm PI 3.3 và tích hợp AI cơ bản. Đã nối luồng yêu cầu → duyệt/giữ chỗ → hợp đồng → chỉ số điện → hóa đơn → thu hai đợt trên MySQL riêng. Chưa nghiệm thu toàn bộ tuần 7.

Yêu cầu thuê có khóa phòng rồi yêu cầu, unique yêu cầu mở/khách/phòng, chủ sở hữu giữ chỗ và chặn ngày quá khứ theo Việt Nam. Hợp đồng kiểm đúng phòng, yêu cầu và tài khoản người đại diện. Giữ chỗ thủ công bắt buộc lý do. Hóa đơn tính giao ngày đầu/cuối với tháng, dùng đơn giá tại kỳ sử dụng, khóa sinh trùng và khóa sửa chỉ số đã lập hóa đơn. Nước giữ 15.000 đồng/phòng/tháng; nếu có nhiều hợp đồng cùng phòng trong tháng thì báo chưa thể tạo, chờ bàn giao điện/phân bổ nước. Hóa đơn hủy còn phải thu bằng 0, giữ tổng tiền và khoản mục lịch sử.

Kiểm đạt: 58/58 unit trong 9 suite, 8/8 E2E API/MySQL, 6 nhóm Chrome với API thật; build hai phía và lint phần sửa đạt. Có ca gửi/duyệt/sinh hóa đơn đồng thời, hủy đối đầu thu tiền, hủy/lập lại, chặn đọc hóa đơn người khác. Ví dụ hồi tố mô phỏng tháng 11: 1.795.000 đồng, thu 1.500.000 còn 295.000 rồi thu đủ. Công cụ tìm phòng của chatbot không trả phòng vừa có hợp đồng; chưa kiểm provider LLM thật.

TD-11 đã triển khai phần lõi và có kiểm cạnh tranh, còn mở kiểm hồi quy tuần 8. TD-03 đã sửa tiền phòng và giá theo kỳ, chưa có meter_events/quỹ nước/sổ cọc/closing. TD-04 đã có kiểm cạnh tranh và lập lại trên MySQL, còn nhật ký thay thế/reversal và ca sửa/phát hành cạnh tranh. TD-02 planned/gia hạn/bàn giao điện vẫn chưa hoàn tất. Không đóng các TD này.

Migration 1796992000000 thêm open_flag/unique và reserved_request_id/reservation_note/FK; không thêm bảng nghiệp vụ. Preflight chỉ đọc đã kiểm cả DB hợp lệ và DB trùng bị chặn; không xóa bản ghi trùng hay tự gán giữ chỗ cũ. Hosting chưa nâng schema và chưa triển khai mã tuần 7. Cần truy cập quản trị Render/Aiven để kiểm dữ liệu, sao lưu và áp dụng migration trước khi cập nhật backend. Không đẩy thay đổi phụ thuộc schema lên main tự deploy khi DB chưa sẵn sàng.

Bằng chứng: tasks/week7-api-test-result.json, week7-unit-test-result.json, week7-browser-check.json, week7-preflight-ready.json, week7-preflight-blocked.json; ảnh report/images/week7-browser. Báo cáo chi tiết: report/weekly/TUAN_7_TICH_HOP_NGHIEP_VU.md. Dữ liệu khảo sát/phỏng vấn và giao dịch kiểm thử là mô phỏng.


### Xác minh GitHub và hosting tuần 6

Commit mã nguồn 9765865 đã push main. Vercel báo success, bundle online có thao tác Sửa hồ sơ. Backend online chuyển isTenant của tài khoản demo có hồ sơ liên kết từ false trước deploy sang true sau deploy; đã đăng xuất phiên kiểm. Kiểm công khai /pricing và chi tiết phòng đạt nước per_room=15000, ngày hiệu lực 2026-12-11. Không seed hoặc sửa dữ liệu phòng/khách/hợp đồng trên hosting. Bằng chứng tasks/week6-hosting-check.json; đây là smoke check, không thay kiểm SMTP/LLM/storage/backup hoặc toàn bộ E2E production.

## Cập nhật tuần 6 ngày 11/12/2026

Thực hiện sớm tuần 6 theo lịch H01 17–23/12. Đã dựng schema MySQL riêng từ rỗng, 24 bảng nghiệp vụ + 2 kỹ thuật, 34 FK/8 CHECK; seed mới 10 phòng/20 khách/20 hợp đồng/20 hóa đơn, 30 liên kết tiện ích. Seed demo có transaction và chặn chạy trên DB đã có dữ liệu/production; không reset DB đang dùng hoặc hosting.

Đã sửa JWT kiểm tài khoản hiện tại để khóa có hiệu lực với token cũ; chỉ liên kết hồ sơ tới customer hoạt động; isTenant theo hồ sơ liên kết active. React bổ sung sửa khách thuê và xóa email tùy chọn. 13/13 E2E MySQL, 54/54 unit hồi quy, build hai phía và lint phần sửa đạt. Chrome kiểm 8 nhóm với API thật: phòng/khách/tài khoản, tải lại, công khai, mobile và chặn customer vào quản trị; không pageerror. Bằng chứng tasks/week6-*.json, report/images/week6-browser; báo cáo report/weekly/TUAN_6_CSDL_VA_CHUC_NANG_CO_BAN.md.

TD-05 hoàn thành demo mới, dữ liệu cũ/hosting và nguồn R98620 còn chờ xác minh. TD-06 đã kiểm quyền tài khoản/phòng/khách/ảnh riêng, chưa đóng toàn bộ chat/audit/storage. TD-02/03/04/11 tiếp tục tuần 7; TD-07 p95 tuần 8–9; TD-08 SMTP/LLM/backup còn mở. Không coi TK-01..06 hoặc toàn bộ PI 3.3/3.4 đã triển khai/nghiệm thu. Khảo sát/phỏng vấn vẫn mô phỏng; nước 15.000 đồng/phòng/tháng.

## Hoàn tất kiểm trình duyệt tuần 5 ngày 11/12/2026

Người dùng đã cho phép dùng Playwright sau khi CUA không kết nối. Đã chạy Chrome 158.0.8127.109 trong profile kiểm thử riêng. Sáu mockup × ba độ rộng 360/768/1280px đều không tràn ngang, mỗi màn hình có một h1 và ảnh tải đủ. Bảy nhóm kịch bản trình duyệt đạt: ngân sách, native validation (tên/điện thoại/ngày/sức chứa), khách chưa đăng nhập và gửi/hẹn xem cùng yêu cầu, tải/lỗi/rỗng, trạng thái hợp đồng/hóa đơn, AI lỗi/fallback và Tab/Enter. Không có pageerror.

Website online: danh sách/chi tiết phòng và mở/đóng chatbot đạt ở ba độ rộng; bảng chi phí hiện 15.000 đồng/phòng/tháng. Phiên online chỉ cho GET/HEAD; refresh bị chặn trong bài kiểm để giữ khách vãng lai, không gửi chat/yêu cầu thuê hoặc thanh toán thật. React cục bộ dùng API fixture: ẩn hủy với hóa đơn đã thu, lý do trắng bị chặn, trim khi gửi, giữ lý do khi API lỗi và retry thành công. Đã bổ sung vòng focus Tab/Shift+Tab cho Modal; cả ba độ rộng đạt Escape và trả focus về nút mở. Build/lint frontend đạt. Bảng quản trị cuộn ngang trong vùng bảng trên mobile, trang không tràn ngang.

Bằng chứng máy đọc: tasks/week5-browser-check.json và tasks/week5-web-check.json; scripts tái chạy tại report/scripts/check-week5-browser.cjs và check-week5-web.cjs, cần PLAYWRIGHT_MODULE_PATH trỏ playwright-core có sẵn; script web cần Vite ở 127.0.0.1:5173. Ảnh mới ở report/images/week5-browser, phân biệt mockup, online và React fixture trong README. Các ảnh đã được xem để kiểm bố cục; không coi các phép kiểm này là chứng nhận WCAG, p95 hoặc kiểm provider AI.

TD-09 hoàn thành bộ đầu ra thiết kế và kiểm nội bộ PI 2.3; chưa có xác nhận nghiệm thu của GVHD/người dùng cuối. TD-07 hoàn thành phần responsive/bàn phím tuần 5 trong phạm vi trên; vẫn mở đo hiệu năng và kiểm sâu tuần 8–9. TD-04 còn kiểm cạnh tranh MySQL và lập lại hóa đơn. TD-08 đã sửa nước/ngày online; còn SMTP, LLM, storage và phục hồi backup. Không thay các trạng thái TK đề xuất thành chức năng đã triển khai.

## Khắc phục bảng giá online ngày 11/12/2026

Đã xác minh qua API quản trị: hosting chỉ có giá nước cũ per_unit 25.000, trong khi PricingService chọn per_room; vì vậy /pricing trả water=null. Đã thêm bản giá id=3, per_room, 15.000 đồng/phòng/tháng, ngày hiệu lực gửi lên 2026-12-11 bằng POST /admin/utility-prices. Giữ nguyên bản cũ id=2; không seed, reset, chạy migration hàng loạt hoặc sửa snapshot hóa đơn. /pricing và chi tiết phòng công khai đều trả mức nước đúng.

Phát hiện tiếp GET trả ngày 2026-12-10 dù POST nhận 2026-12-11. Tái hiện MySQL tại TZ=UTC: mysql2 đọc DATE thành Date ở +07:00, TypeORM lấy ngày địa phương UTC nên lùi một ngày. Sửa cả cấu hình Nest và CLI bằng dateStrings=['DATE']; DATETIME vẫn là Date. Kiểm read-only bốn ngày (thông thường, đầu/cuối năm, năm nhuận) ở UTC và Asia/Ho_Chi_Minh đều đạt. Script backend/test/calendar-date.integration.cjs dùng MySQL cấu hình hiện hành, chỉ SELECT; deploy/check-public-pricing.cjs kiểm public pricing và chi tiết phòng, có EXPECTED_WATER_DATE để kiểm ngày sau deploy.

Trực quan vẫn chưa kiểm: cua.getState và mở trình duyệt tích hợp đều báo browser host unavailable; đã đề nghị người dùng mở lại ứng dụng/trình duyệt. Không coi kiểm HTTP hoặc unit test là kiểm layout/bàn phím. TD-07/09 vẫn mở. TD-08 đã xử lý dữ liệu nước; SMTP, provider, storage và backup vẫn cần kiểm riêng. Bản sửa ngày đã push ở commit 58afd48. Backend đạt 54/54 unit test, build và lint hai tệp cấu hình; kiểm MySQL read-only tám trường hợp qua hai múi giờ đạt. Đã xác minh backend online nhận bản sửa: GET /pricing trả nước per_room=15000, effectiveFrom=2026-12-11; chi tiết phòng trả cùng phương thức/đơn giá (không có trường ngày hiệu lực trong DTO); script kiểm với EXPECTED_WATER_DATE đạt. Lỗi dữ liệu nước và lệch ngày đã xử lý; kiểm trực quan vẫn chờ kết nối trình duyệt.

# Bàn giao tuần 5 ngày 11/12/2026

Tuần 4 đã push commit 667f68d, GitHub báo Vercel success. API pricing online vẫn water=null. Tuần 5 đã cập nhật sáu mockup, bảng trạng thái và nối khách gửi/chủ trọ hẹn xem trong bộ nhớ prototype; P101 tổng 1.795.000, thu 1.500.000 còn 295.000. Website thực thêm modal hủy có lý do, chỉ hiện draft/unpaid paidAmount=0; nhãn truy cập và chặn số thu không hợp lệ.

Kiểm: frontend npm run build và npm run lint đạt; node report/scripts/check-week5-mockup.cjs đạt 13/13 kiểm syntax/logic bằng DOM stub. Không phải E2E hoặc kiểm native validation. Trình duyệt không kết nối native pipe/browser host, nên chưa chụp ảnh mới hay nghiệm thu trực quan/bàn phím. Chi tiết report/weekly/TUAN_5_THIET_KE_GIAO_DIEN.md; báo cáo Word tuần 5 và Chương 3 đồng bộ. Không chạy migration/seed/reset DB. planned/closing/chốt nước vẫn thiết kế đề xuất, không gọi API chưa tồn tại. TD-07/09 kiểm lại tuần 6/8; TD-02/03/11 triển khai 6–7; TD-08 còn hosting.

Các mục phía dưới là lịch sử của các đợt trước; kết quả kiểm cũ không chứng minh bản mới.

# Hoàn thiện thiết kế tuần 4 ngày 11/12/2026

Đã cập nhật PI 2.1/2.2 từ metadata MySQL cục bộ: 24 bảng nghiệp vụ, 34 FK, 8 CHECK; từ điển đầy đủ tại share-docs/DATABASE_DICTIONARY_WEEK4.md và evidence tasks/week4-schema-evidence.json. Vẽ lại lớp, ERD tổng quan/5 nhóm, component SOA và sequence AI bằng scripts/build-week4-diagrams.cjs; nguồn DOT/SVG trong report/diagrams. Chương 3 lấy cùng hồ sơ tuần 4, giữ phần UI tuần 5 để tiếp tục rà.

Chốt TK-01..06: ngày hợp đồng inclusive, successor ngày kế và planned; tiền phòng giao kỳ/điện bàn giao; quỹ nước 15.000/phòng/tháng phân bổ theo ngày có khách và chốt cuối kỳ; closing/quyết toán/sổ cọc; hủy-thay thế có khóa; unique request mở/quyền giữ chỗ. Đây là thiết kế mô phỏng, chưa xác nhận thực địa. Đích dự kiến 28 bảng khi triển khai, DB hiện vẫn 24; chưa chạy migration/seed.

Đã sửa InvoiceService.cancel dùng transaction + pessimistic_write cùng dòng với PaymentService, chặn paidAmount khác 0 và lý do rỗng. Thêm invoice-cancel.service.spec.ts 9 ca; RED 4 lỗi, GREEN 54/54 test trong 9 suite đạt. Backend build và lint hai tệp sửa đạt. Chưa kiểm hai kết nối MySQL tranh chấp. Báo cáo tiến độ Word tuần 4 có 5 trang, xuất từ scripts/build-week4.py và đã kiểm ảnh render. Backend cục bộ đã khởi động lại dùng bản tuần 4; health và frontend HTTP 200.

Tiếp tục tuần 5 PI 2.3: 6 mockup theo thiết kế mới. TD-02/03/04/11 còn triển khai 6–7 và kiểm 8; TD-05 cần dữ liệu tiện ích (11 phòng active đều chưa có room_amenities), R98620 cần phân loại nguồn. Hosting còn quyền Render/migration nước null, không coi bản cục bộ là đã deploy. Các trạng thái ĐÃ XONG trong lịch sử cũ chỉ có giá trị ở thời điểm trước; dùng bảng TD và phần này làm nguồn hiện hành.

# Khởi động lại backend và đồng bộ GitHub ngày 10/12/2026

Theo yêu cầu tiếp tục của người dùng, đã khởi động lại backend từ dist chứa bản sửa tuần 3. Kiểm tra /api/v1/health, /api/v1/rooms, /api/v1/pricing và frontend localhost:5173 đều HTTP 200. Mã ứng dụng, hồ sơ tuần 1–3 và báo cáo được chia commit để đồng bộ origin/main. Các ghi chú chưa push/chưa restart phía dưới là trạng thái lịch sử trước đợt đồng bộ này. Không coi push GitHub là bằng chứng hosting đã triển khai thành công.

# Cập nhật tuần 3 ngày 10/12/2026

Tuần 3 đã thay đặc tả dự thảo bằng 5 UC có bước chính, thay thế, ngoại lệ, quyền, giới hạn triển khai và 36 ca kiểm tra phân biệt UNIT/UI/CHỜ. Chương 2 đồng bộ; báo cáo tiến độ tại deliverables/Bao_Cao_Tien_Do_Tuan_3_Nha_Tro_826.docx. Hồ sơ tuần 3 là nguồn hiện hành khi phần lịch sử bên dưới mâu thuẫn.

Đã làm sớm PI 3.1–3.4 trong phạm vi đủ căn cứ: đọc MySQL 8.0.25 với 24 bảng nghiệp vụ (26 kể cả hai bảng kỹ thuật), kiểm active_flag hỗ trợ hủy/lập lại; backend/frontend build, frontend lint và lint hai tệp backend sửa đạt. Sửa duyệt yêu cầu khi phòng đã occupied/maintenance/xóa; thêm 7 unit test, 45/45 test thuộc 8 suite đạt. Trang chủ/danh sách kiểm 360/768/1280px không tràn ngang, không lỗi JS (tasks/week3-ui-check.json). Không đồng nghĩa đã nghiệm thu toàn bộ PI 3.x hoặc hosting.

Còn mở: TD-02 gia hạn/chỉ số điện/ngày; TD-03 quyết toán, tháng cuối, nước đổi khách và giá theo kỳ; TD-04 E2E hủy/lập lại và cạnh tranh hủy/thu; TD-11 tính nguyên tử duyệt/giữ chỗ, ngày và gửi trùng đồng thời. SSE chia câu trả lời hoàn tất, chưa phải token stream từ provider. Tuần 4 ưu tiên các mục trên cùng TD-09. Không seed/reset DB, chưa push hoặc deploy. Backend chạy dist cần khởi động lại để dùng mã mới.

# Hoàn thiện phân tích tuần 2 ngày 10/12/2026

PV-MP-01 tại weekly/PHONG_VAN_MO_PHONG_VA_GIA_DINH.md ghi 14 giả định GT-01..14, do AI nhập vai chủ trọ theo yêu cầu người dùng. Đây là mô phỏng, không phải xác nhận khảo sát thực địa. Tuần 2 có 42 FR kèm tiêu chí kiểm tra và 12 NFR thống nhất mã với share-docs/MO_TA_BAI_TOAN.md. Sơ đồ tổng quát đúng 5 UC đã vẽ lại; đăng nhập là tiền điều kiện, không dùng include/extend làm luồng tuần tự. Tuần 3 có bản đặc tả dự thảo đã sửa mã và nhánh gia hạn/quyết toán.

Web đã đổi nhãn reserved thành Đã giữ chỗ ở badge và quản trị phòng, vì giữ chỗ không tự chứng minh đã thu cọc. Không đổi DB hoặc công thức hóa đơn trong đợt phân tích này.

BẮT ĐẦU MỖI TUẦN: đọc tasks/theo-doi-cap-nhat-theo-tuan.md, xử lý TD đến hạn và cập nhật kết quả/bằng chứng khi kết thúc tuần. TD-01 ở tuần 3; TD-02/03/04 thiết kế 3–4, triển khai 7 và kiểm thử 8; TD-05 dữ liệu 4/6/8; TD-06 quyền 6–9; TD-07 hiệu năng/UI 5/8/9; TD-08 môi trường 7–9; TD-09 thiết kế 4–5; TD-10 xác minh thực địa khi có chứng từ. Chỉ đóng TD khi đủ tiêu chí. Không dùng số test lịch sử để chốt tính năng chưa triển khai.

Báo cáo tiến độ tuần 2 được tạo bởi scripts/build-week2.py; báo cáo chính dùng scripts/export-docx.py. Các mục cũ dưới đây lưu lịch sử, phần này ưu tiên khi mâu thuẫn.

# Rà soát chi tiết tuần 1 ngày 10/12/2026

Đã đọc lại H01 trang 2–4, chốt tuần 1 mục 9 tương ứng PI 1.1. Hồ sơ weekly/TUAN_1_KHAO_SAT_VA_BPMN.md bổ sung nguồn KS-01..05, phiếu KS-BB-01, câu hỏi xác minh, bước AS01..08 và ngoại lệ. Biểu mẫu bỏ các khẳng định chưa xác minh về thời hạn tối thiểu, cọc bắt buộc, khóa vân tay và nội quy. Chương 2 và phụ lục Chương 4 đã đồng bộ. BPMN AS-IS được vẽ lại với hai lane và luồng tuần tự nét liền. Báo cáo Word tuần 1 được xây dựng từ scripts/build-week1.py.

Tuần này chưa thay logic ứng dụng hoặc DB vì quy tắc nước và trường hợp đồng đã có. Khảo sát thực địa vẫn chưa đủ bằng chứng, không ghi đạt 100% PI 1.1. Bước tiếp theo là bảng FR/NFR và sơ đồ 5 UC tuần 2 dựa trên những quy tắc đã chốt, giữ câu hỏi còn mở trong hồ sơ.

# Sắp xếp repository ngày 10/12/2026

Repository gốc là fullstack-docs. Mô tả bài toán đã chuyển vào share-docs/MO_TA_BAI_TOAN.md. Báo cáo chia thành chapters, weekly, deliverables, images, scripts và sources. Công cụ hỗ trợ cục bộ nằm trong .local/agent-skills-main, không đưa lên Git. Đường dẫn và công cụ xuất báo cáo đã cập nhật theo cấu trúc mới. .env, dữ liệu riêng tư, H01 PDF và Excel khảo sát gốc giữ cục bộ. Các đường dẫn trong phần lịch sử có thể phản ánh cấu trúc cũ, dùng README ở gốc để tra cứu hiện hành.

Lệnh dọn thư mục .tmp-h01-tools bị chính sách thực thi chặn, chưa xóa thư mục này. Không xóa node_modules, uploads hay dữ liệu MySQL đang sử dụng.

# Trạng thái hiện hành ngày 10 tháng 12 năm 2026

Phần này cập nhật trạng thái mới nhất. Nội dung phía dưới giữ làm lịch sử, bao gồm kết quả kiểm thử và hosting của phiên trước.

## Nguồn và quy tắc

- H01 là căn cứ 5 UC và các PI. Nguồn H01, kế hoạch bổ sung và Excel được lưu tại report/sources. Bảng hợp nhất nằm trong DOI_CHIEU_H01_VA_KHAO_SAT.md.
- Excel gồm 18 dòng, 15 dòng ghi GIẢ LẬP, 3 dòng chưa xác minh. Không coi là 18 người khảo sát thực tế.
- Người dùng xác nhận nước 15.000 đồng/phòng/tháng. Không nhân số người hoặc m³. Nguồn được giữ nguyên để truy vết, quy tắc hiện hành ưu tiên xác nhận này. Hóa đơn cũ giữ snapshot.
- Tuần 1 có Word đã sửa tiền nước. Tuần 2 có FR/NFR, 5 UC và Word tiến độ. PI 2.1/2.2 thuộc thiết kế tuần 4, PI 2.3 thuộc tuần 5.

## Bản web hiện hành

Giao diện xanh đậm, nền sáng, trang chủ mới, lọc phòng theo URL, tính chi phí từ API, cải thiện đăng nhập và khu quản trị. Các trang hợp đồng, hóa đơn, khách thuê tải theo nhu cầu. Chatbot sửa thẻ phòng SSE, hủy phản hồi, xuống dòng, bộ lọc tiện ích/tầng, hỏi thêm khi thiếu dữ liệu tính tổng tiền và không tự hứa giữ phòng. Kiểm tra chủ sở hữu phiên chat trước khi nhận tin nhắn mới.

PDF hợp đồng/hóa đơn dùng PDFKit và Noto Sans theo OFL, hỗ trợ tiếng Việt, nhiều trang. Docker chứa phông chữ. Backend nâng các gói NestJS và xử lý ảnh.

## Kiểm chứng và việc còn lại

Chi tiết nằm trong tasks/acceptance-report.md. Frontend build/lint thành công. Backend build/unit test được kiểm tra. Browser kiểm tra đăng nhập quản trị, phòng, yêu cầu, hợp đồng, hóa đơn, đơn giá, kho AI và màn hình 360px. Đây chưa phải nghiệm thu toàn bộ E2E.

Bản mới chạy http://localhost:5173, API http://localhost:3000/api/v1, chưa triển khai bản mới lên hosting. Audit runtime còn 3 cảnh báo moderate từ TypeORM/glob/minimatch, không còn high/critical ở lần kiểm tra. Bộ công cụ dev còn cảnh báo cần xử lý trước phát hành.

Cần xác nhận khảo sát, nội quy, liên hệ, tiện ích và ảnh với chủ trọ. Dữ liệu demo có phòng ghi điều hòa trong tên nhưng chưa gắn tiện ích, nên lọc theo bảng tiện ích có thể không trả phòng đó. Không tự gán như đã xác minh. Cần nghiệm thu các luồng ghi dữ liệu, nhà cung cấp LLM và hosting trước khi chốt PI 4.1/4.2.

## Dọn thư mục

Đã bỏ tài nguyên Vite không dùng App.css, icons.svg, react.svg, vite.svg, hero.png và hai chương gộp CHUONG_1_2_TONG_QUAN_VA_PHAN_TICH.md, CHUONG_3_4_TRIEN_KHAI_VA_KIEM_THU.md đã có bốn chương thay thế. Word tuần 1 cập nhật đã hợp nhất vào tên chính. Giữ nguồn, migration, uploads và dữ liệu đang sử dụng.

---

## Lịch sử bàn giao

# HANDOFF NGỮ CẢNH ĐỒ ÁN TỐT NGHIỆP — NHÀ TRỌ 826

> **Mục đích:** File tổng hợp trạng thái dự án để bất kỳ phiên chat mới nào cũng nắm được ngay toàn bộ bối cảnh, những gì đã làm xong và việc cần làm tiếp theo mà không bị mất trí nhớ ngữ cảnh.
> **Phiên trước:** [Hội thoại trước](conversation://438b2868-8b5c-4225-bf73-828401cc85d9)
> **Log đầy đủ của phiên trước (nếu cần tra cứu chi tiết):** `C:\Users\Admin\.gemini\antigravity\brain\438b2868-8b5c-4225-bf73-828401cc85d9\.system_generated\logs\transcript.jsonl`

---

## 0. Bản đồ toàn bộ thư mục `d:\ĐATN Phòng trọ\`
- `d:\ĐATN Phòng trọ\MO_TA_BAI_TOAN.md` — Đặc tả bài toán gốc, 5 UC, FR/NFR, BR-01..BR-13, công thức hóa đơn, 10 câu hỏi test AI.
- `d:\ĐATN Phòng trọ\agent-skills-main\` — Bộ 25 engineering skills, checklists và reviewer personas.
- `d:\ĐATN Phòng trọ\fullstack-docs\CLAUDE.md` — Tài liệu ngữ cảnh gốc và quy tắc bất biến (`Non-Negotiable Rules`).
- `d:\ĐATN Phòng trọ\fullstack-docs\share-docs\` — `DATABASE.md` & `API_SPEC.md`.
- `d:\ĐATN Phòng trọ\fullstack-docs\backend\` — NestJS v11 + TypeORM + MySQL 8.0 (`BE-ARCHITECTURE.md`, `BE-PROJECT-RULES.md`, 9 feature modules, 24-table migration `1764000000000_init_schema.ts`, seeds `base.seed.ts` & `demo-pi42.seed.ts`, 3 ảnh WebP tại `uploads/public/rooms/`).
- `d:\ĐATN Phòng trọ\fullstack-docs\frontend\` — React 19 + Vite + TypeScript + Tailwind CSS v4 (`FE-ARCHITECTURE.md`, `FE-PROJECT-RULES.md`, 10 feature modules, `vercel.json`).
- `d:\ĐATN Phòng trọ\fullstack-docs\deploy\` — `DEPLOY_GUIDE.md`, `nginx.conf`, `backup-db.sh`, `docker-compose.yml`.
- `d:\ĐATN Phòng trọ\fullstack-docs\tasks\` — `plan.md`, `todo.md`, `acceptance-report.md` (đã test live 5 UC; chấm lại bộ câu hỏi AI ngày 28/11 được 9/10 do điều kiện ngân sách).
- `d:\ĐATN Phòng trọ\fullstack-docs\report\` — Hồ sơ Báo cáo ĐATN chuẩn Mục 8 Đề cương H01 (`CHUONG_1..4`, `TUAN_1..4`, `images/bpmn_1..3.png`, `images/uc_1..2.png`, `images/uml_1..3.png`, `images/erd_24_bang_mysql.png`, `SLIDE_BAO_VE_DO_AN.md`, `Bao_Cao_DATN_Nha_Tro_826.docx`, `Slide_Bao_Ve_DATN_Nha_Tro_826.pptx`, `export-docx.py`).

## 0b. Yêu cầu chi tiết PI theo Đề cương ĐATN H01 (Mục 6 & Mục 7 PDF đã đọc)
- **PI 1.1 (Tuần 1):** Khảo sát quy trình Nhà trọ 826; thu thập biểu mẫu hợp đồng, hóa đơn, thông tin phòng; vẽ sơ đồ BPMN + mô tả chi tiết quy trình.
- **PI 1.2 (Tuần 2):** Bảng FR Website & AI Chatbot; Bảng NFR (bảo mật, hiệu năng, tính dễ sử dụng).
- **PI 1.3 (Tuần 2–3):** Sơ đồ UC tổng quát (5 UC chính) + Đặc tả chi tiết các Use Case.
- **PI 2.1 (Tuần 4):** Sơ đồ lớp thực thể; Thiết kế CSDL và mối quan hệ giữa các bảng.
- **PI 2.2 (Tuần 4):** Kiến trúc hệ thống bằng UML theo hướng dịch vụ (SOA: Web, Web API, DB, AI).
- **PI 2.3 (Tuần 5):** Thiết kế UI/UX (Figma/mockup/wireframe các trang chính: danh sách, chi tiết, đăng ký thuê, hợp đồng, hóa đơn, AI Chatbot).
- **PI 3.1 – 3.4 (Tuần 6–8):** Thi công MySQL 24 bảng, Web API + Web Responsive (PC & Mobile), đủ 5 UC, tích hợp AI Chatbot (chống sai lệch, bảo mật, phân quyền).
- **PI 4.1 – 4.2 (Tuần 9–10):** Triển khai ngoài localhost (Vercel + Render + Aiven MySQL SSL + cấu hình bảo mật); bộ dữ liệu thử nghiệm (10 phòng, 20 khách thuê, 20 HĐ, 20 hóa đơn, 10 câu hỏi kiểm thử AI) & báo cáo 4 chương.

---

## 1. Thông tin Đề tài & Đề cương H01 (ICTU)
- **Đề tài:** Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên.
- **Sinh viên:** Nguyễn Văn Nghiệp — MSSV: `DTC235180135` — Lớp: `KTPM K22B` — SĐT: `0369695642` — Email: `dtc235180135@ictu.edu.vn`.
- **GVHD:** PGS.TS Nguyễn Văn Núi — Bộ môn Công nghệ phần mềm — SĐT: `0964719929` — Email: `nvnui@ictu.edu.vn`.
- **Thời gian:** 10 tuần (`12/11/2026` → `21/01/2027`).
- **Cấu trúc bắt buộc của quyển báo cáo (Mục 8 Đề cương H01):**
  1. **Chương 1. Cơ sở lý thuyết** *(Những công nghệ chính sử dụng trong đồ án)* → `report/chapters/CHUONG_1_CO_SO_LY_THUYET.md`
  2. **Chương 2. Khảo sát và phân tích hệ thống** *(PI 1.1, 1.2, 1.3)* → `report/chapters/CHUONG_2_KHAO_SAT_VA_PHAN_TICH.md`
  3. **Chương 3. Thiết kế hệ thống** *(PI 2.1, 2.2, 2.3)* → `report/chapters/CHUONG_3_THIET_KE_HE_THONG.md`
  4. **Chương 4. Triển khai** *(Cách cài đặt, bảo vệ, hoạt động thử nghiệm, tài liệu hướng dẫn — PI 3.1..3.4 & 4.1..4.2)* → `report/chapters/CHUONG_4_TRIEN_KHAI.md`

---

## 2. Hạ tầng & Mã nguồn Fullstack hiện tại
- **Codebase:** `d:\ĐATN Phòng trọ\fullstack-docs\` (NestJS v11 + TypeORM + MySQL 8.0 + React 19 + Vite + Tailwind CSS v4 + AI Chatbot Function Calling & RAG).
- **CSDL thực tế:** 24 bảng InnoDB (`InitSchema1764000000000`), seed 10 phòng `P101–P302` (mỗi phòng có ảnh WebP), 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 15 bài KB.
- **Triển khai trực tuyến (PI 4.1):**
  - GitHub: `https://github.com/minhnghiep2k5-blip/nhatro-826`
  - Frontend (Vercel): `https://nhatro-826.vercel.app`
  - Backend (Render): `https://nhatro-826-api.onrender.com/api/v1`
  - MySQL Cloud (Aiven SSL): đã migrate & seed PI 4.2.
- **Script xuất Word báo cáo:** `python "d:\ĐATN Phòng trọ\fullstack-docs\report\scripts\export-docx.py"` → tạo `report/deliverables/Bao_Cao_DATN_Nha_Tro_826.docx` (tự động nhúng ảnh PNG từ `report/images/`).

---

## 3. Tiến độ làm việc theo từng tuần (Mục 9 Đề cương H01)

| Tuần | Mục H01 | Trạng thái | Sản phẩm đã hoàn thiện |
|---|---|---|---|
| **Tuần 1** | Khảo sát thực tế (PI 1.1) | **Có hồ sơ mô phỏng; chờ minh chứng thực địa** | `TUAN_1_KHAO_SAT_VA_BPMN.md`, `Bao_Cao_Tien_Do_Tuan_1_Nha_Tro_826.docx`, biểu mẫu phòng – hợp đồng – hóa đơn, 3 sơ đồ và mục 2.1 Chương 2. PI 1.2 và 1.3 có đầu vào để phát triển ở Tuần 2–3. |
| **Tuần 2** | Phân tích yêu cầu & Sơ đồ UC (`PI 1.2` + sơ đồ `PI 1.3`) | **ĐÃ XONG** | `report/weekly/TUAN_2_PHAN_TICH_YEU_CAU_VA_USE_CASE.md`, Bảng `FR-01..FR-57` & `NFR-01..NFR-10`, 2 ảnh UML Use Case (`images/uc_1_tong_quat.png`, `uc_2_phan_ra_5_uc.png`), cập nhật Mục `2.2` & `2.3.1–2.3.2` Chương 2. *(Đã rà soát đối chiếu Mục 7 & 9 Đề cương H01: ĐẠT 100%.)* |
| **Tuần 3** | Phân tích đặc tả các UseCase chính (`PI 1.3` phần còn lại) | **ĐÃ XONG** | `report/weekly/TUAN_3_DAC_TA_USE_CASE.md`, ma trận truy vết UC–Actor–FR–BR, bảng đặc tả chi tiết UC1–UC5 (Tác nhân, Tiền/Hậu điều kiện, Main Flow, Alternative/Exception Flow + mã lỗi `API_SPEC.md`, BR/NFR) & tóm tắt UC0/UC6/UC7; tích hợp vào Mục `2.3.3` Chương 2 + cập nhật `export-docx.py` hỗ trợ xuống dòng `<br>` trong bảng & xuất lại `Bao_Cao_DATN_Nha_Tro_826.docx`. |
| **Tuần 4** | Thiết kế kiến trúc, CSDL & phương án AI (`PI 2.1`, `PI 2.2`) | **ĐÃ XONG** | `report/weekly/TUAN_4_THIET_KE_KIEN_TRUC_VA_CSDL.md`, 4 ảnh UML/ERD chất lượng cao (`images/uml_1_class_diagram.png`, `erd_24_bang_mysql.png`, `uml_2_kien_truc_soa.png`, `uml_3_sequence_ai_chatbot.png`), bảng đặc tả đầy đủ 24 bảng khớp migration `1764000000000_init_schema.ts`, kiến trúc SOA 4 tầng & phương án AI Hybrid Grounding; cập nhật Mục `3.1` & `3.2` Chương 3 + đồng bộ `CLAUDE.md` (`24 bảng`) + xuất lại `Bao_Cao_DATN_Nha_Tro_826.docx`. |
| **Tuần 5** | Thiết kế UI/UX (`PI 2.3`) | **ĐÃ LÀM** | `report/weekly/TUAN_5_MOCKUP.html`, `report/weekly/TUAN_5_THIET_KE_GIAO_DIEN.md`, sáu hình giao diện ở Mục 3.3. Bản cục bộ đã sửa điều hướng, luồng chat → đăng ký và điều kiện ngân sách. Chưa triển khai phiên bản này lên hosting. |
| **Tuần 6–10** | Rà soát & nâng cấp Code, PDF tiếng Việt, AI, Kiểm thử, Triển khai, Báo cáo (`PI 3.x`, `4.x`) | **CẦN RÀ SOÁT** | Lưu ý kỹ thuật cần nâng cấp ở Tuần 7: `backend/src/core/pdf/pdf.service.ts` đang dùng `toAsciiSafe()` bỏ dấu tiếng Việt → cần nâng cấp xuất PDF tiếng Việt có dấu đúng mẫu Nhà trọ 826; chèn ảnh chụp UI thực tế vào Chương 4 và cập nhật lại Slide `.pptx` theo nguồn Markdown đã đính chính câu hỏi AI số 2 (9/10 ở lần chạy ngày 28/11). |

---

## 4. Quy tắc làm việc thống nhất với người dùng
- Đóng vai chuyên gia phần mềm 15 năm kinh nghiệm: rà soát từng tuần / từng nội dung, chỉ rõ cái gì **Giữ nguyên**, **Sửa/Tối ưu**, **Bổ sung**, rồi triển khai trực tiếp và kiểm chứng (`read_file` ảnh, chạy script/test/build).
- Bám sát 100% cấu trúc 4 chương (Mục 8) và bảng PI (Mục 6, 7) của Đề cương ĐATN H01.


Kiểm đợt 5 ngày 13/12/2026: 63/63 unit (10 suite), 14/14 E2E tuần 7 (4 suite), 4 nhóm UI Chrome, build backend/frontend và lint đạt; preflight thử reversalReady=true. Báo cáo doanh thu đã kiểm tăng 200.000 khi ghi thu và trở lại mức trước khi hoàn tác.


Kiểm hosting chỉ đọc 13/12/2026: lần đầu timeout 30 giây, thử lại đạt giá nước công khai và chi tiết phòng 15.000 đồng/phòng/tháng. Bằng chứng tasks/week7-hosting-public-check.json; không suy đã nâng schema hoặc triển khai tuần 7 từ kiểm công khai này.
