## Xử lý CA và diễn tập phục hồi — 19/12/2026

Đã sửa cấu hình CA chung cho runtime, migration và db:create: rejectUnauthorized=true, verifyIdentity=true khi bật DB_SSL. Dùng chứng chỉ CA công khai do người dùng cung cấp trong assets/certificates, không chứa private key. Override qua DB_SSL_CA hoặc DB_SSL_CA_FILE. Bản sửa 6c38f34 đã push main, backend build/lint phần sửa đạt, 77/77 unit trong 13 bộ. Probe Aiven: CA đúng kết nối, CA sai bị từ chối. tasks/week9-ca-integration.json. API sau push trả 200 nhưng chưa xác nhận revision Render; không đánh dấu nghiệm thu TLS của tiến trình online từ probe riêng.

Đã sao lưu hiện trạng Aiven qua VERIFY_IDENTITY rồi phục hồi vào schema local mới, số dòng 30 bảng khớp nguồn. Phát hiện 20 hóa đơn không có invoice_items, payments và room_amenities rỗng; đối soát hóa đơn chưa đạt. Đây là thiếu dữ liệu online có sẵn. Không tự tạo thu tiền giả hoặc chạy lại seed production. tasks/week9-restore-check.json; dump chỉ lưu .local/backups.

Đã thử StorageService lưu ảnh mô phỏng public/private, backup/restore sang thư mục mới và đối chiếu byte; private nằm ngoài public. Chưa thử quyền HTTP tải file trong ca này, chưa xác minh storage bền trên Render. tasks/week9-upload-restore-check.json.

Đã xuất lại báo cáo tổng hợp 61 trang và PPTX 14 slide theo kết quả trên; kiểm hình render đủ trang/slide, không có cắt chữ nhìn thấy, 0 khung chữ slide bị tràn. Tuần 9 vẫn mở do chất lượng dữ liệu demo online, revision Render, upload bền, demo toàn vòng và điện thoại mạng khác.

## Bổ sung kiểm vận hành ngày 19/12/2026

Đã đo GET phòng trên hosting: 20 lượt tuần tự p95 366,58 ms; 10 lượt với đồng thời 2 p95 1.284,85 ms, không lỗi. Có 1 lượt đầu và 2 làm nóng riêng, tổng 33 yêu cầu. Mẫu nhỏ, không phải kiểm tải tối đa hoặc AI; không xác định cold start. Bằng chứng tasks/week9-hosting-performance.json, script deploy/check-hosting-performance.cjs.

Phát hiện cần phân biệt: công cụ kiểm Aiven dùng CA có xác thực, nhưng runtime backend và migration mặc định vẫn rejectUnauthorized=false. Chưa nghiệm thu xác thực chứng chỉ ứng dụng. Cần cấu hình CA đồng bộ trước đổi cờ/deploy để tránh mất kết nối. Storage ghi local filesystem, Compose có volume nhưng chưa xác minh mount bền của Render; backup DB không chứa upload. Đã ghi quy trình/giới hạn trong deploy/DEPLOY_GUIDE.md và bỏ khẳng định miễn phí 100%.

W9-06 hoàn tất phép đo giới hạn đã nêu; W9-05 vẫn mở. Không có thay đổi mã backend hoặc cấu hình production trong đợt này. Báo cáo Word/slide phản ánh mốc trước lượt đo này; đọc bổ sung này cùng bằng chứng mới, chưa khẳng định đã xuất lại hai artifact.

# Tuần 9 — Triển khai thực tế theo H01

Lịch H01: 07–13/01/2027. Thực hiện sớm ngày 19/12/2026, tiếp nối tuần 8. Chưa nghiệm thu toàn tuần.

## Phần đã làm

- Web và API phòng/giá trả HTTP 200 qua HTTPS.
- Preflight origin https://nhatro-826.vercel.app trả đúng allow-origin và credentials. Origin ngoài danh sách không có allow-origin; HTTP 204 riêng nó không chứng minh origin được cấp quyền.
- Aiven kết nối TLS xác thực chứng chỉ bằng CA. Kiểm chỉ đọc có 10 phòng, 20 khách, 20 hợp đồng, 20 hóa đơn; 5 phòng trống và 5 đang thuê. Không seed lại hoặc thay dữ liệu production.
- Giá nước online 15.000 đồng/phòng/tháng, phương thức per_room.
- Lượt đọc danh sách đầu 25.661 ms; giá 711 ms. Đây là từng lượt đo, chưa phải p95 hay kết luận nguyên nhân chậm.
- Bằng chứng: tasks/week9-hosting-readonly-check.json. Script tái kiểm: node report/scripts/check-week9-hosting.cjs, dùng cấu hình private và chỉ xuất số lượng, không xuất dữ liệu cá nhân.

## Phần còn làm và điều kiện đóng

| Mục | Điều kiện kiểm | Trạng thái |
|---|---|---|
| PI 4.1 triển khai | HTTPS, CORS, kết nối DB | Đã kiểm phần đọc công khai và CA |
| PI 4.2 số lượng dữ liệu | 10/20/20/20, phân bổ hợp lý | Đạt số lượng online; chưa kiểm toàn bộ liên kết và vòng demo |
| Thiết bị/mạng khác | Điện thoại thật dùng 4G/5G, đăng nhập, hóa đơn, chatbot | Chờ người dùng thực hiện trên thiết bị/mạng khác |
| Demo liền mạch | Yêu cầu đến thu tiền và hỏi lại bot | Có kịch bản, chưa có video/biên bản một vòng hosting |
| Vận hành | Phục hồi phiên bản hiện tại và file upload | Có bằng chứng phục hồi trước đợt migration 13/12; chưa diễn tập lại toàn bộ hiện trạng |
| Hiệu năng | Lưu môi trường, mẫu, độ đồng thời, p95 và lỗi | Mới có đo cục bộ và các lượt HTTP riêng |

## Cách kiểm điện thoại cho người dùng

Tắt Wi-Fi, bật dữ liệu di động rồi mở địa chỉ web. Đăng nhập bằng tài khoản thử của mình, xem hóa đơn thuộc quyền và hỏi bot giá nước. Ghi loại điện thoại, trình duyệt, thời điểm, kết quả và lỗi nếu có. Không gửi mật khẩu hoặc ảnh chứa thông tin cá nhân. Bước này không thể thay bằng cửa sổ trình duyệt desktop thu nhỏ.

## Đầu việc kế thừa

Tuần 8 còn kiểm sâu RAG/guardrails, toàn bộ năm UC, bàn phím và màn hình. Điều chỉnh kỳ đã chốt chỉ hỗ trợ điểm bàn giao nội bộ theo điều kiện; chưa đánh dấu hoàn thành mọi trường hợp sau thu/quyết toán. Bốn chương đã xuất lại thành 60 trang; PPTX 14 slide đã đồng bộ và kiểm trực quan bằng PowerPoint ngày 19/12 theo chấp thuận của người dùng. Không đổi các mục này thành đã nghiệm thu chỉ vì bắt đầu tuần 9.

## Demo cục bộ và sửa lỗi nhập điện — 19/12/2026

Đã tạo schema mô phỏng riêng: 10 phòng, 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 100 dòng hóa đơn, 8 lần thu và 30 liên kết tiện ích trước diễn tập. Không sửa dữ liệu hosting.

Đã thao tác qua trình duyệt: khách gửi yêu cầu P103 → quản trị duyệt → lập hợp đồng mô phỏng → nhập 40 kWh → phát hành hóa đơn 1.655.000 đồng (phòng 1.500.000 + điện 140.000 + nước 15.000, không đăng ký dịch vụ khác) → thu mô phỏng 1.500.000 rồi 155.000 → công nợ 0. Khách xem hóa đơn ở 360 px không tràn ngang. Lượt chạy có gián đoạn trình duyệt và tiếp tục từ checkpoint; không coi là một lượt liên tục trên hosting.

W9-B01 đã sửa: giao diện chỉ gửi những phòng sửa chỉ số, tránh phòng đã chốt hóa đơn nhưng không sửa làm cả lượt lưu bị từ chối. Chặn rỗng, số thập phân và số nhỏ hơn chỉ số cũ. Frontend build và lint file sửa đạt. Đối soát demo sau giao dịch không có hóa đơn lệch tổng chi tiết/thu tiền; không có phòng thiếu tiện ích. Chatbot dự phòng đọc lại dữ liệu, không đề xuất P103 vừa cho thuê; provider/email tắt trong demo này.

Minh chứng: tasks/week9-demo-db-evidence.json, week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json; ảnh report/images/week9-demo. Hướng dẫn deploy/LOCAL_DEMO.md. Web cục bộ http://127.0.0.1:5179. W9-03 chỉ bổ sung bằng chứng cục bộ, vẫn mở phần hosting; W9-04/05 còn điện thoại mạng khác, revision Render, lưu bền upload và quyền tải sau phục hồi.

## Kiểm tiếp tuần 9 ngày 19/12/2026

Web hosting và GET /api/v1/health trả 200. Chưa xác minh revision Render. Kiểm chuỗi trong entry bundle frontend chưa bao gồm lazy chunks nên không kết luận bản sửa vắng mặt. Bằng chứng tasks/week9-postdeploy-check.json.

Đã chuẩn bị deploy/check-private-upload-http.cjs để kiểm ảnh mô phỏng sau phục hồi tệp, quyền admin/customer/anonymous và đường public. Chưa chạy đạt: API demo không truy cập được, lần khởi động lại lỗi. Không đánh dấu nghiệm thu quyền tải sau phục hồi. Script chỉ dành fixture local tuần 9, có thay ảnh mô phỏng tenant 20. Word/slide vẫn phản ánh lượt demo trước; không xuất lại vì lượt này chưa có kết quả nghiệm thu mới.

## Hoàn tất kiểm quyền ảnh cục bộ — 19/12/2026

Đã xác định EADDRINUSE do tiến trình demo cũ giữ cổng 3009. Khi kiểm ảnh thật qua HTTP, Express sendFile từ chối đường dẫn tuyệt đối chứa .local, trả lỗi 500. Sửa controller dùng basename và root là thư mục tệp đã qua kiểm quyền/resolve; không mở static cho dữ liệu riêng.

Kiểm trên ảnh màu mô phỏng tenant 20 trong schema tuần 9: upload, sao lưu tệp, chép phục hồi, admin tải 200 và byte khớp; anonymous 401, customer 403, public static 404. Backend build đạt. Bằng chứng tasks/week9-private-http-check.json, script deploy/check-private-upload-http.cjs. Đây là phục hồi tệp cục bộ tại chỗ, không chứng minh disk Render bền hoặc phục hồi toàn hệ thống. W9-05 còn revision backend và lưu bền hosting. Word/slide chưa xuất lại theo lượt sửa này.

## Xác minh revision Supabase trên hosting — 20/12/2026

GET /api/v1/health trả 200, revision 782b747fe64f2c4aad4c7d2227bfc3b5e8f76135 khớp commit tích hợp Supabase. Đã xác minh backend nhận mã mới, bao gồm cấu hình CA và sửa tải ảnh. Không suy revision thành bằng chứng STORAGE_PROVIDER đã bật hoặc ảnh sống qua restart. Phiên quản trị cũ hết hạn, không lấy mật khẩu người dùng; chờ upload ảnh thử qua website để kiểm URL Supabase. Bằng chứng tasks/week9-supabase-hosting-revision.json. Còn kiểm upload online, quyền tệp private online và giữ cùng tệp sau restart, điện thoại mạng khác và dữ liệu demo hóa đơn.

## Ảnh P204 đã lưu Supabase qua hosting — 20/12/2026

Người dùng tải ảnh qua quản trị phòng P204. Kiểm API công khai thấy image id 31 có URL Supabase bucket nhatro-public, đường rooms/p204. GET ảnh trả 200, image/webp, 1.015.376 byte. Đã lưu SHA-256 để so sánh sau restart; không phải kiểm mật mã. Bằng chứng tasks/week9-p204-supabase-upload.json. Backend báo revision 782b747. Đã xác nhận upload công khai thực sự dùng Supabase trên hosting. Chưa kiểm restart, chưa kiểm tải private online. Ba ảnh mẫu cũ vẫn là đường /uploads, chưa chuyển kho.

## Kiểm ảnh sau redeploy — 20/12/2026

Backend đổi từ 782b747 sang aaaaa0a, health/API phòng trả 200. Tệp ảnh thử P204 trên Supabase vẫn trả 200, 1.015.376 byte, SHA-256 khớp trước deploy. Đạt lưu bền đối tượng ảnh công khai qua redeploy.

Liên kết room_images id 31 không còn; người dùng xác nhận đã tự xóa ảnh thử trong giao diện. Đây không phải bằng chứng deploy xóa bản ghi. Không khôi phục trái ý người dùng, không đánh dấu giữ nguyên liên kết phòng xuyên suốt vì đã bị xóa chủ động. Tệp cloud vẫn còn sau xóa liên kết: chức năng hiện tại chưa thu gom đối tượng không còn dùng; cần xem xét dọn có kiểm tra tham chiếu ở đợt vận hành sau. Không xóa đối tượng dùng làm bằng chứng trong lượt này.

Bằng chứng tasks/week9-supabase-after-deploy.json. W9-05 phần public object đã đạt; còn quyền private online. W9-04 điện thoại mạng khác và W9-03 dữ liệu/demo hosting vẫn mở. Word/slide chưa xuất lại theo lượt kiểm mới này.

## Kiểm private hosting bước chưa đăng nhập — 20/12/2026

GET /admin/tenants/1/id-card/front và /admin/payments/1/proof trên API hosting trả 401 khi không có token. Chỉ chứng minh chặn anonymous, không chứng minh tệp tồn tại hoặc admin/customer đúng quyền. tasks/week9-private-hosting-anonymous.json.

Đã tạo ảnh kiểm thử report/images/week9-private/anh-thu-rieng-tu.png có nhãn TEST ONLY, không phải giấy tờ định danh. Chờ người dùng tạo hồ sơ riêng tên MO PHONG W9 - KIEM ANH, số giấy tờ TEST-W9-PRIVATE, điện thoại mô phỏng 0900000000 và tải ảnh mẫu vào mặt trước để kiểm luồng thật. Không ghi lên hồ sơ khách hiện có. Công cụ browser/native không kết nối phiên đăng nhập; token trước hết hạn. Không tự cấp token hoặc đổi mật khẩu để vượt bước đăng nhập. Demo nghiệp vụ online vẫn chờ dữ liệu thử được xác định, không sửa 20 hóa đơn cũ để tạo kết quả đẹp.

## Đạt kiểm chặn khách trên ảnh private hosting — 20/12/2026

Đăng nhập tài khoản khách do người dùng cung cấp trong file riêng trả 200; response xác nhận role customer. GET /admin/tenants/21/id-card/front bằng access token khách trả 403. Một lần đăng nhập, không đổi mật khẩu, không ghi email/mật khẩu/token vào bằng chứng. tasks/week9-private-hosting-customer.json.

Tổng hợp phạm vi ảnh hosting: bucket private, đường public bị chặn, anonymous API 401, customer API 403; quản trị upload và mở lại ảnh được theo xác nhận người dùng. Tệp ảnh phòng công khai Supabase đã qua kiểm byte sau redeploy; người dùng chủ động xóa liên kết phòng. Đã đủ bằng chứng các ca cụ thể này, không suy thành toàn bộ dữ liệu riêng đều được kiểm hoặc đã hoàn tất mọi mục tuần 9.

Còn W9-04 điện thoại thật trên mạng khác và W9-03 demo nghiệp vụ online/dữ liệu hóa đơn thiếu chi tiết. Word/slide chưa xuất lại theo đợt kiểm ảnh này. Không cần redeploy cho thay đổi tài liệu.

## Cải thiện thao tác tải ảnh và xác nhận điện thoại — 20/12/2026

Người dùng báo đã thử điện thoại ổn sau hướng dẫn kiểm mạng khác. Ghi là xác nhận người dùng, không tự suy thiết bị/trình duyệt hay độ trễ; tasks/week9-phone-user-confirmation.json.

Cải thiện UI tải ảnh theo vướng mắc thực tế: component ImageUpload dùng nút rõ nhãn Tải ảnh mặt trước/mặt sau/phòng, vùng bấm tối thiểu 44px, focus bàn phím, trạng thái đang tải, chặn thao tác lặp khi chờ, báo lỗi MIME/dung lượng >5MB trước khi gửi; cho chọn lại cùng tệp. Khung hướng dẫn ghi ảnh tự lưu sau khi chọn, hồ sơ chỉ quản trị; gallery phòng có số ảnh và alt theo mã phòng. Giữ tông emerald của website, responsive hai cột/ một cột. Backend vẫn kiểm MIME/dung lượng/quyền. Không thêm chức năng ngoài H01.

Frontend build và lint ba file đạt. Chưa kiểm trực quan bản mới sau deploy. Đợt này cải thiện khu vực tải ảnh, chưa phải thiết kế lại toàn hệ thống. Demo tài chính online và xuất lại Word/slide còn mở; không ghi hoàn tất tuần 9/10.

## Kiểm trực quan UI upload đã deploy — 20/12/2026

Đã mở frontend công khai trên Chrome headless ở 1280x900 và 360x900. Mọi API được intercept bằng fixture mô phỏng, không đăng nhập thật và không ghi server. Modal ảnh có nút tải trước/sau, hướng dẫn riêng tư, không tràn ngang, không pageerror; mobile cuộn xuống thao tác mặt sau được. Đã xem đủ ba ảnh desktop/mobile đầu/mobile cuối. tasks/week9-upload-ui-visual.json, report/images/week9-upload-ui, script report/scripts/check-upload-ui-visual.cjs. Đây là kiểm UI đã deploy với API giả, không thay demo tài chính online.

Demo online chờ ADMIN_EMAIL/ADMIN_PASSWORD trong .local/hosting-admin-check.env (Git bỏ qua); không yêu cầu mật khẩu qua chat. Chỉ dùng tài khoản quản trị hiện có; không cấp quyền bằng SQL hoặc tạo token giả. Sau đăng nhập sẽ tạo bộ bản ghi riêng có nhãn mô phỏng, phòng ẩn nếu API hỗ trợ, tính hóa đơn từ chi tiết rồi thu mô phỏng hai lần; không sửa 20 hóa đơn cũ hoặc ghi tiền vào hợp đồng khách hiện có. Chưa tạo dữ liệu tài chính trong lượt này. Word/slide hiện là bản trước kiểm UI này.

## Demo tài chính online đạt phạm vi API và đọc lại UI — 20/12/2026

Đăng nhập quản trị thật bằng file riêng. Tạo phòng ẩn MP-W9-DEC20 (id 13), khách mô phỏng 23, hợp đồng 22, kỳ tháng 12 mô phỏng đến 31/12. Sinh hóa đơn 21 chỉ cho contractIds=[22], 3 dòng tổng 1.655.000 (phòng 1.500.000 + điện 40x3.500 + nước 15.000); phát hành, thu mô phỏng 1.500.000 còn 155.000, thu lần hai 155.000 còn 0 và trạng thái paid. Nội dung ghi rõ không phải doanh thu thực. Khoản mô phỏng xuất hiện trong báo cáo quản trị, không được dùng làm chứng cứ doanh thu nhà trọ. Phòng ẩn khỏi public. 20 hóa đơn cũ giữ nguyên tổng, đã thu và trạng thái qua phép đối chiếu; không suy đã sửa các dòng chi tiết cũ.

Lượt tháng 11 trước đó bị INV_006 do nước chỉ có hiệu lực từ 11/12. Không sửa giá hồi tố; giữ bộ phòng/hợp đồng ẩn mô phỏng tháng 11 làm bằng chứng ca từ chối, không sinh hóa đơn/thu tiền. tasks/week9-online-finance-rejected-period.json.

Đăng nhập UI hosting thật và lọc MP-W9-DEC20 thấy tổng 1.655.000, đã thu đủ, nợ 0. Đã chụp/xem 1280px và 360px; mobile bảng có cuộn ngang nội bộ, không coi ảnh chụp là thấy mọi cột cùng lúc. Thao tác tạo/thu qua API, đọc lại qua browser; chưa phải toàn vòng tạo bằng browser. Bằng chứng tasks/week9-online-finance-result.json, week9-online-finance-browser.json, ảnh report/images/week9-online-finance. Word/slide cần xuất tiếp theo bằng chứng này; 20 hóa đơn cũ thiếu chi tiết vẫn là giới hạn dữ liệu cũ.

## Diễn tập liên tục và truy nguồn 20 hóa đơn cũ — 21/12/2026

Đã dựng schema cục bộ mới nhatro826_w9_1797866260309 (30 bảng), đủ 10 phòng/20 khách/20 hợp đồng/20 hóa đơn, 100 dòng chi tiết và 8 khoản thu trước demo. Chrome chạy một lượt mới không checkpoint, không lỗi pageerror: khách gửi yêu cầu P103 → duyệt → hợp đồng mô phỏng → điện 40 kWh → phát hành 1.655.000 → thu 1.500.000 và 155.000 → nợ 0 → khách xem ở 360px. Script hoàn thành 27 giây; đây là tự động hóa, không phải diễn thuyết 8 phút. Chatbot fallback chạy tiếp sau luồng, loại P103 đã thuê. Sau demo có 21 hóa đơn, 103 dòng, 10 khoản thu; 0 lệch tổng/thu, 0 hóa đơn thiếu chi tiết, 0 phòng thiếu tiện ích. Bằng chứng tasks/week9-demo-browser.json, week9-demo-chat-browser.json, week9-demo-consistency.json. Các bằng chứng này thay lượt cục bộ có checkpoint trước đây; lịch sử Git giữ lượt cũ.

Đã truy nguồn trên hosting bằng SELECT trong transaction READ ONLY: 21 hóa đơn, 20 thiếu chi tiết. Cả 20 khớp kỳ/tổng/đã thu/trạng thái của seed cũ ở commits 055234b và 563beca. Mã cũ chỉ INSERT invoices, không INSERT invoice_items/payments. Bộ seed hiện tại tuy trùng mã nhưng không khớp đủ dữ liệu của bất kỳ hóa đơn cũ nào. Không có dòng gốc để phục hồi; tuyệt đối không suy 2.350.000 thành các khoản phí mới. tasks/legacy-invoice-source-audit.json và deploy/audit-legacy-invoices.cjs. Bộ demo riêng là dữ liệu thay thế để trình diễn, không phải sửa 20 hóa đơn hosting. Không thay đổi CSDL hosting trong lượt này.

Đạt diễn tập chuỗi nghiệp vụ cục bộ liên tục. Chưa đạt toàn vòng ghi qua UI trên hosting, chưa diễn thuyết có bấm giờ 8 phút. Word/slide vẫn là bản 6f556ac trước lượt kiểm này; nhật ký/Markdown cập nhật trước, không tuyên bố đã xuất lại.

## Kiểm toàn chuỗi trên hosting và đồng bộ hồ sơ — 21/12/2026

Bổ sung UI sinh hóa đơn theo một hợp đồng đang thuê, dùng contractIds sẵn có; chặn chưa chọn, giữ chế độ tất cả. Build/lint đạt; kiểm payload local và 360px không tràn. Đã push e2594da và xác minh giao diện mới trên Vercel trước demo.

Chrome thao tác thật trên Vercel/Render, không giả phản hồi: tạo phòng MP-UI-DEC21 → khách gửi yêu cầu → chủ trọ duyệt → tạo/liên kết khách mô phỏng → hợp đồng → điện 40 kWh → sinh riêng một hóa đơn → phát hành → thu mô phỏng 1.500.000 và 155.000 → khách xem đã thanh toán ở 360px. Một lượt mới không checkpoint, không pageerror. Phòng id14 đã ẩn; hợp đồng23, hóa đơn22 tổng1.655.000, nước15.000/phòng/tháng, nợ0. Đối chiếu SELECT: 21 hóa đơn có trước không đổi tổng/đã thu/trạng thái; 3 dòng và 2 khoản thu mới khớp. Khoản thu mang tham chiếu MO-PHONG-UI-DEC21 và có tính vào dashboard; không coi là doanh thu thật. tasks/hosted-ui-cycle-dec21.json, hosted-ui-cycle-consistency.json, ảnh report/images/hosted-ui-cycle-dec21.

Widget chat online kiểm riêng tiếp theo: HTTP201/SSE done, nước đúng15.000/phòng/tháng; bản ghi có responseSource=llm, providerAttempted=true, providerFailed=false, có token. tasks/hosted-ui-chat-dec21.json. Lượt đầu công cụ kiểm kỳ vọng sai HTTP200 nên báo fail dù API dùng201; đã sửa phép kiểm chấp nhận2xx, chạy lại và kiểm nội dung/nguồn. Không coi lỗi công cụ là lỗi ứng dụng.

Đã đồng bộ Chương4, slide14 và kịch bản8phút theo hồ sơ mới. Word/slide được xuất lại và kiểm render ở lượt này (xem tasks/artifacts-hosted-cycle-20261221.json). Đạt một chuỗi nghiệp vụ UI online và một câu chat; không suy nghiệm thu mọi nhánh gia hạn/thanh lý/hoàn tác, tải tối đa hoặc thuyết trình8phút. 20 hóa đơn seed cũ vẫn giữ nguyên, không có chi tiết gốc để phục hồi.

## Mở rộng kiểm tài chính và sửa tiền lẻ — 23/12/2026

Đạt 13 phép kiểm API hosting trên phòng ẩn MP-EDGE-DEC23: quyền ghi, nháp, số tiền 0/âm/vượt nợ, sinh trùng kỳ, cạnh tranh hai lần thu toàn bộ nợ, chặn hủy đã thu, hoàn tác có replay, chặn đảo lần hai, lập lại có liên kết và giữ nguyên 22 hóa đơn có trước. Hợp đồng 24, hóa đơn 23–24 đều đã hủy, phiếu thu 5 giữ dấu hoàn tác; SELECT xác nhận một phiếu thu và một sự kiện đảo, tiền thu hợp lệ bằng 0. Không xóa lịch sử, không hoàn tiền ngân hàng. tasks/hosted-edge-dec23.json và hosted-edge-consistency-dec23.json.

Giao diện thật đọc lại lịch sử: thấy Đã hoàn tác, chuyển sang bản thay thế rồi quay về bản cũ; ảnh desktop/mobile, 360px không tràn ngang. tasks/hosted-edge-browser-dec23.json. Các thao tác ghi ngoại lệ ở đợt này qua API, không suy tất cả là UI.

Phát hiện validator cũ nhận 1,5 đồng. Sửa RecordPaymentDto yêu cầu số nguyên, 1–999.999.999.999; giao diện khóa xác nhận và báo lỗi tiền lẻ. Bảy ca qua AppValidationPipe đạt; build/lint backend/frontend đạt. Commit 6e583ed đã live, health xác minh đúng revision; probe số lẻ/vượt giới hạn trả SYS_002, số nguyên trên hóa đơn đã hủy đi qua validation rồi trả PAY_002, không ghi tiền. Browser nhập tiền lẻ khóa nút, số nguyên mở nút; không bấm xác nhận. tasks/payment-input-unit-dec23.json, payment-input-hosting-dec23.json, payment-input-browser-dec23.json. Lần probe health đầu fetch failed, GET lại 200 rồi mới kiểm tiếp; không tự retry giao dịch tiền.

CSDL thử riêng nhatro826_w7_1798037233208: hồi quy 15/15 ca gia hạn, cọc, bàn giao, phân bổ nước. Lần đầu 14/15 vì một ca vượt timeout 5 giây, giữ week10-finance-regression-first-run.json; chạy lại 60 giây/test đạt, không đổi assertions. Không tác động Aiven bằng bộ hồi quy này.

Giới hạn mới cần xử lý: thu thường chưa có idempotency riêng, nên kết quả cạnh tranh thu toàn bộ nợ không chứng minh gửi lại một khoản thu từng phần an toàn. Không tự retry POST khoản thu. Đã ghi việc tiếp theo vào kế hoạch tuần 10. Báo cáo Word 65 trang và slide 14 trang đồng bộ; kiểm render phần thay đổi và toàn bộ slide, bằng chứng tasks/artifacts-edge-20261223.json. Chưa coi mọi nhánh H01 đã nghiệm thu.
