# Tuần 6 — Cơ sở dữ liệu và chức năng cơ bản

Lịch H01: 17–23/12/2026. Thực hiện sớm ngày 11/12/2026 theo yêu cầu tiếp tục đồ án. Sinh viên Nguyễn Văn Nghiệp, DTC235180135, KTPM K22B; GVHD PGS.TS Nguyễn Văn Núi.

## 1. Kết quả và đối chiếu đề cương

Đã dựng CSDL MySQL từ schema rỗng và kiểm các chức năng tài khoản, phòng, khách thuê bằng API thật. Bổ sung sửa hồ sơ khách thuê trên React; sửa kiểm trạng thái tài khoản ở mỗi request và điều kiện liên kết hồ sơ. Kết quả là kiểm nội bộ của bản thử nghiệm, chưa phải nghiệm thu GVHD hoặc xác nhận thực địa.

| Căn cứ H01 | Đầu ra tuần 6 | Giới hạn |
|---|---|---|
| Mục 9 tuần 6 | MySQL và quản lý tài khoản, phòng, khách thuê | Không mở rộng thành nghiệm thu toàn bộ 5 UC |
| Mục 7 PI 3.1 | Migration từ schema rỗng; 24 bảng nghiệp vụ, 2 bảng kỹ thuật; 34 FK, 8 CHECK | TK-01..06 chưa có migration đầy đủ |
| PI 3.2 | React nối NestJS/MySQL, kiểm thêm/sửa/tải lại, quyền và mobile | Hiệu năng p95 tiếp tục tuần 8–9 |
| PI 3.3 | Phần phòng và hồ sơ khách thuê; tài khoản làm nền cho các UC | Hợp đồng, quyết toán, giữ chỗ nguyên tử và AI cần kiểm riêng tuần 7–8 |
| PI 3.4 | Kiểm quyền bằng MySQL và bảo vệ ảnh giấy tờ | Chưa kết luận chất lượng LLM, kiểm tải, audit hoặc an toàn toàn hệ thống |

## 2. CSDL và dữ liệu mô phỏng

Tạo schema mới có tiền tố nhatro826_w6_ trên MySQL cục bộ; không xóa, reset hoặc seed CSDL nhatro_826 đang dùng và hosting. Trạng thái ngay sau seed: 10 phòng, 21 tài khoản (1 admin, 20 customer), 20 khách thuê, 20 hợp đồng, 20 hóa đơn, 100 khoản mục, 8 lần thu, 30 liên kết tiện ích và 15 mục kiến thức. Kiểm giao diện/API sau đó tạo thêm bản ghi có nhãn mô phỏng trong schema này, vì vậy số lượng sau kiểm không còn là số lượng seed ban đầu.

Seed demo chạy trong một transaction; từ chối khi chưa bật ALLOW_DEMO_SEED=true, khi NODE_ENV=production hoặc khi DB đã có dữ liệu nghiệp vụ. Base seed cũng từ chối production. Đã chạy lại seed trên DB thử có dữ liệu: bị từ chối và giữ số phòng; không tuyên bố đã kiểm mọi tình huống lỗi giữa transaction. Sửa câu lệnh dịch vụ dùng đúng unit_type/unit_price của schema hiện hành.

Mỗi phòng có bộ tiện ích nhập rõ ràng, không suy từ tên khi truy vấn. P103 có điều hòa, P201 có gác và điều hòa. Hợp đồng lịch sử được tách giai đoạn 2024/2025; năm hợp đồng active dùng ngày 01/08/2026–01/03/2027. Hóa đơn bốn kỳ 08–11/2026; điện liên tiếp 40 kWh/kỳ, nước 15.000 đồng/phòng/tháng; tổng khoản mục bằng tổng hóa đơn và tổng lần thu bằng paid_amount. Không có lần thu sau ngày báo cáo 11/12/2026.

Ví dụ P101: 1.500.000 + 40 × 3.500 + 15.000 + 100.000 + 2 × 20.000 = 1.795.000 đồng. Cọc được giữ riêng. Nước do người dùng chốt; giá điện, dịch vụ, hồ sơ, ảnh và dữ liệu hợp đồng chỉ là mô phỏng. Kho kiến thức bỏ khẳng định chưa có nguồn về khoảng cách, camera, giờ cổng, thú cưng, thời hạn tối thiểu. Chưa cập nhật bộ demo mới lên hosting.

## 3. Chức năng và lỗi đã sửa

**Tài khoản.** JWT được đối chiếu tài khoản hiện tại trong DB, từ chối tài khoản khóa/không tồn tại; vai trò lấy từ DB thay vì dùng vai trò cũ trong token. Khóa tài khoản chặn access token đang có và refresh cookie. Giữ hai role admin/customer. isTenant dựa trên hồ sơ liên kết còn hoạt động, đồng nhất TenantGuard, kể cả chưa có hợp đồng active; quyền xem từng hợp đồng/hóa đơn vẫn phải kiểm riêng.

**Phòng.** Kiểm thêm/sửa giá, đọc lại từ MySQL và thấy giá mới trên danh mục công khai; ẩn phòng làm chi tiết công khai trả 404; chuyển occupied trực tiếp khi không đủ điều kiện bị chặn. Xóa mềm phòng thử không làm mất lịch sử hợp đồng có sẵn.

**Khách thuê.** Bổ sung nút Sửa hồ sơ dùng chung biểu mẫu, điền dữ liệu hiện tại và lưu qua PATCH. Cho phép xóa email tùy chọn bằng null; không đổi tài khoản liên kết chỉ vì sửa email hồ sơ. Khi tạo hoặc liên kết, chỉ chấp nhận tài khoản customer còn hoạt động; tài khoản thiếu trả 404, admin/khóa trả 400, liên kết trùng trả 409. Bảo toàn hồ sơ đã có hợp đồng. Ảnh giấy tờ qua endpoint admin, không đưa đường dẫn lưu trữ vào DTO.

## 4. Kiểm chứng

| Phép kiểm | Kết quả |
|---|---|
| Migration và seed mới | Đạt; tasks/week6-db-evidence.json |
| Metadata, ngày thu và chặn seed lặp | 34 FK, 8 CHECK; đạt audit-week6.cjs |
| E2E MySQL | 13/13 ca đạt; tasks/week6-api-test-result.json |
| Unit hồi quy backend | 54/54 ca, 9 suite đạt |
| Build backend và frontend | Đạt; lint các tệp sửa đạt |
| Chrome với React/API thật | 8 nhóm kiểm đạt, không pageerror; tasks/week6-browser-check.json |

13 ca E2E bao gồm: admin/customer/anonymous; catalog không lộ trường riêng; tạo/sửa phòng; ẩn/chuyển trạng thái/xóa; liên kết admin; tài khoản không tồn tại; tạo/sửa/trùng CCCD và hồ sơ chính chủ; endpoint liên kết; ảnh giấy tờ; bảo toàn khách có hợp đồng; refresh/logout; danh sách tài khoản không lộ bí mật/tự khóa; khóa token đang dùng.

Trình duyệt kiểm đăng nhập admin; thêm/sửa phòng và tải lại; giá công khai; ẩn phòng; thêm/sửa khách và tải lại; khóa/mở tài khoản và tải lại; biểu mẫu khách và danh sách tài khoản ở 360px; customer bị chuyển khỏi trang admin. Ảnh mới trong report/images/week6-browser. Ảnh chứng minh môi trường kiểm thử riêng, không phải dữ liệu nhà trọ xác nhận hoặc nghiệm thu hosting.

## 5. Nội dung chuyển tiếp

TD-05: hoàn thành dữ liệu demo mới; tiện ích của DB cũ/hosting và nguồn R98620 vẫn chưa đủ căn cứ, không tự xóa hoặc gán tiện ích. TD-06: đã kiểm quyền tài khoản/phòng/khách và ảnh riêng; tiếp tục chat ownership, dependency audit và lưu trữ hosting tuần 8–9.

TD-02/03/04/11 tiếp tục tuần 7: gia hạn đúng ngày/chỉ số, tiền phòng tháng đầu/cuối, quyết toán/cọc, tổng nước không thu trùng khi đổi khách, hủy/lập lại dưới cạnh tranh, gửi/duyệt/giữ chỗ nguyên tử. TD-07 còn p95. TD-08 còn SMTP, LLM thật, storage và phục hồi backup. Không đóng các mục này chỉ vì migration/CRUD đạt. Khảo sát và phỏng vấn vẫn ghi đúng nhãn mô phỏng.

## 6. Tái chạy

Trong backend: node test/prepare-week6.cjs tạo schema mới; node test/audit-week6.cjs kiểm schema được ghi trong evidence. Đặt DB_NAME theo evidence và NODE_ENV=test, UPLOAD_PRIVATE_DIR trỏ thư mục kiểm riêng không công khai rồi chạy npx jest --config test/jest-e2e.json --runInBand --testPathPatterns week6-foundation.

Kiểm UI cần backend dùng đúng schema thử ở cổng 3006, CORS_ORIGIN=http://127.0.0.1:5176; Vite cổng 5176 với VITE_API_BASE_URL=http://127.0.0.1:3006/api/v1. Đặt WEEK6_DATABASE bằng schema trong evidence và PLAYWRIGHT_MODULE_PATH trỏ playwright-core rồi chạy node report/scripts/check-week6-web.cjs. Không trỏ các bài kiểm ghi dữ liệu vào hosting.

### Xác minh GitHub và hosting tuần 6

Commit mã nguồn 9765865 đã push main. Vercel báo success, bundle online có thao tác Sửa hồ sơ. Backend online chuyển isTenant của tài khoản demo có hồ sơ liên kết từ false trước deploy sang true sau deploy; đã đăng xuất phiên kiểm. Kiểm công khai /pricing và chi tiết phòng đạt nước per_room=15000, ngày hiệu lực 2026-12-11. Không seed hoặc sửa dữ liệu phòng/khách/hợp đồng trên hosting. Bằng chứng tasks/week6-hosting-check.json; đây là smoke check, không thay kiểm SMTP/LLM/storage/backup hoặc toàn bộ E2E production.
