## Kiểm tra bảng giá sau triển khai

Chạy từ gốc repository: `node deploy/check-public-pricing.cjs`. Có thể đặt `API_BASE_URL` để kiểm môi trường khác, `EXPECTED_WATER_DATE=2026-12-11` để kiểm ngày hiệu lực của bản giá đã thêm ngày 11/12/2026. Script chỉ GET, phải đạt nước 15.000 đồng/phòng/tháng ở /pricing và chi tiết phòng.

Nếu nước null, đăng nhập quản trị, kiểm lịch sử đơn giá rồi thêm giá nước per_room 15.000 với ngày hiệu lực đã thống nhất. Không chèn giá giả ở frontend để che lỗi dữ liệu, không seed lại DB đang dùng. Trước ngày hiệu lực API vẫn có thể trả null nếu chưa có bản giá per_room cũ. Giữ snapshot hóa đơn và lịch sử giá.

Lưu ý vận hành: các lệnh seed bên dưới chỉ dành cho CSDL demo mới. Docker production chỉ chứa dist và dependencies production; lệnh migration/seed TypeScript cần môi trường có source và devDependencies, không mặc định chạy được trong Render runtime. Không chạy toàn bộ migration chỉ để chữa một bản giá thiếu khi API quản trị đã hỗ trợ cập nhật.

# Hướng dẫn Triển khai Online (PI 4.1) — Nhà trọ 826

Tài liệu này cung cấp **2 phương án** triển khai hệ thống lên mạng có HTTPS để demo bảo vệ Đồ án Tốt nghiệp.

---

## Phương án 1: Vercel + Render + Aiven
**Kiến trúc:** Frontend (Vercel) + Backend NestJS (Render) + MySQL trên Aiven.

### Bước 1: Chuẩn bị MySQL trên Aiven
1. Tạo dịch vụ MySQL phù hợp trên Aiven. Kiểm gói, giới hạn và chi phí trong tài khoản trước khi xác nhận; không mặc định dịch vụ luôn miễn phí.
2. Lấy các thông số kết nối: `Host`, `Port`, `User`, `Password`, `Database` (mặc định `defaultdb` hoặc tạo DB `nhatro_826`).

### Bước 2: Đẩy mã nguồn lên GitHub
```bash
cd "d:\ĐATN Phòng trọ\fullstack-docs"
git init
git add .
git commit -m "Complete Nha tro 826 fullstack app with AI Chatbot"
# Tạo repo trên GitHub rồi push lên
```
> Lưu ý: Kiểm tra `.gitignore` để chắc chắn không đẩy `backend/.env` chứa mật khẩu/API key lên GitHub.

### Bước 3: Deploy Backend lên Render (Docker)
1. Vào https://render.com → **New Web Service** → kết nối repo GitHub.
2. **Root Directory:** `backend` | **Runtime:** `Docker`.
3. Thêm **Environment Variables** trong Render:
   - `NODE_ENV=production`
   - `PORT=3000`
   - `API_PREFIX=api/v1`
   - `CORS_ORIGIN=https://<ten-app-cua-ban>.vercel.app`
   - `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` (lấy từ Aiven)
   - `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` (chuỗi ngẫu nhiên ≥ 32 ký tự)
   - `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none` cho frontend/API khác site
   - `DB_SSL=true`, `DB_TIMEZONE=+07:00`; xem giới hạn xác thực CA ở phần kiểm tuần 9
   - `LLM_GEMINI_BACKEND=developer` khi dùng khóa AI Studio
   - `MAIL_PROVIDER=resend`, `RESEND_API_KEY`, `MAIL_FROM` theo sender được phép gửi
   - `LLM_PROVIDER=gemini`, `LLM_MODEL=<model-da-kiem-trong-tai-khoan>`, `LLM_API_KEY=<key-cua-ban>`
4. Với DB hosting đang dùng: không chạy seed. Kiểm migration cần áp dụng và sao lưu trước thay đổi schema. Seed base/demo hiện từ chối NODE_ENV=production và demo chỉ chạy khi ALLOW_DEMO_SEED=true trên DB thử mới. Chuẩn bị dữ liệu thử bằng backend/test/prepare-week6.cjs trên MySQL cục bộ; không đổi NODE_ENV của hosting để vượt chặn seed. Cấp tài khoản quản trị và dữ liệu thực qua quy trình vận hành riêng, không dùng mật khẩu mẫu làm cấu hình production.

### Bước 4: Deploy Frontend lên Vercel
1. Vào https://vercel.com → **Add New Project** → chọn repo GitHub.
2. **Root Directory:** `frontend` | **Framework Preset:** `Vite`.
3. Thêm biến môi trường:
   - `VITE_API_BASE_URL=https://<ten-backend-cua-ban>.onrender.com/api/v1`
4. Bấm **Deploy** → nhận link HTTPS `https://<ten-app-cua-ban>.vercel.app` để đưa vào báo cáo & demo hội đồng!

---

## Phương án 2 (VPS Ubuntu + Docker Compose + Nginx + HTTPS — chuẩn PI 4.1)

Nếu bạn đã có VPS Ubuntu (Vietnix, AZDIGI, DigitalOcean, Vultr...) và tên miền:

```bash
# 1. Cài Docker & Docker Compose trên VPS Ubuntu
curl -fsSL https://get.docker.com | sh

# 2. Clone mã nguồn lên VPS
git clone <url-repo-cua-ban> nhatro826 && cd nhatro826

# 3. Tạo file .env cho docker-compose (đặt mật khẩu DB, JWT secret mạnh, CORS_ORIGIN=https://tenmien.vn)
cp backend/.env.example .env

# 4. Build & khởi chạy toàn bộ stack (MySQL + Backend + Frontend + Nginx)
docker compose up -d --build

# 5. Áp dụng migration đã rà soát bằng môi trường có source và devDependencies.
# Không chạy seed trong container production; tạo bộ demo ở DB cục bộ riêng.

# 6. Bật HTTPS miễn phí bằng Certbot (Let's Encrypt) hoặc Cloudflare Proxy
# 7. Bật backup MySQL tự động 02:00 hằng ngày:
chmod +x deploy/backup-db.sh
(crontab -l 2>/dev/null; echo "0 2 * * * /root/nhatro826/deploy/backup-db.sh") | crontab -
```


## Kết quả rà soát vận hành tuần 9 — 19/12/2026

### Phân biệt kiểm kết nối với cấu hình backend

Bản sửa 6c38f34 dùng database-ssl.ts chung cho runtime, migration và db:create. DB_SSL=true bật rejectUnauthorized và verifyIdentity. CA công khai của Aiven nằm trong backend/assets/certificates/aiven-ca.crt và được Docker COPY assets đưa vào image. Không cần thêm mật khẩu hoặc API key vào repository. DB_SSL_CA (PEM) ưu tiên hơn DB_SSL_CA_FILE; nếu cả hai trống dùng CA đóng gói. Không bỏ kiểm chứng chỉ khi file sai hoặc thiếu.

`node deploy/check-database-ca.cjs` kiểm helper đã build với Aiven bằng SELECT: CA đúng đạt, CA sai bị từ chối. Backend build, lint phần sửa và 77 unit test đạt. Bản sửa đã push; vẫn cần xác nhận revision Render sau deploy. CA hiện có thời hạn đến 25/11/2036, nhưng cần thay theo thông báo luân chuyển CA của dịch vụ, không chờ hết hạn.

`node deploy/rehearse-local-restore.cjs` dùng MySQL client trên Windows, xuất Aiven với VERIFY_IDENTITY và phục hồi vào schema local mới. Mật khẩu chỉ truyền qua môi trường tiến trình, dump giữ trong .local/backups, không commit. Không sửa DB nguồn. Đã kiểm số dòng 30 bảng; phát hiện 20 hóa đơn thiếu dòng chi tiết, nên chưa nghiệm thu tính nhất quán dữ liệu demo. Kiểm đếm bảng không thay thế đối soát nghiệp vụ.

### Tệp upload và sao lưu

StorageService ghi vào UPLOAD_PUBLIC_DIR và UPLOAD_PRIVATE_DIR. Dockerfile chỉ đóng gói ảnh phòng mẫu từ repository; ảnh upload sau khi chạy không trở thành một phần image. docker-compose.yml có volume uploads_data cho phương án VPS. Chưa có bằng chứng mount bền trên Render hiện tại, nên chưa nghiệm thu giữ được upload sau deploy/restart. Cần kiểm cấu hình lưu trữ thật trước khi dùng hồ sơ khách thuê thật.

Bản sao CSDL không chứa nội dung tệp upload. Khi diễn tập phục hồi, cần bản sao public/private tương ứng, giữ private ngoài thư mục công khai, khôi phục đường dẫn và thử quyền tải bằng hai tài khoản khác nhau. Dùng tệp mô phỏng không chứa CCCD thật để kiểm. Không xóa volume đang dùng.

Script backup-db.sh hiện dành cho mysqldump cài trên máy và kết nối mặc định tại máy đó; không tự kết nối container Compose hoặc Aiven theo DB_HOST/DB_PORT. Lệnh cron mẫu ở trên cần điều chỉnh và thử phục hồi trước khi dùng. Không coi việc tạo tệp .gz là backup thành công nếu chưa kiểm dữ liệu phục hồi.

### Đo đọc công khai có giới hạn

Chạy `node deploy/check-hosting-performance.cjs` từ repository. Script chỉ GET danh sách phòng: 1 lượt đầu, 2 lượt làm nóng, 20 lượt tuần tự và 10 lượt chia 5 cặp đồng thời. Không dùng API ghi, tài khoản khách hoặc provider AI. Tổng 33 yêu cầu, tối đa đồng thời 2. Script lưu tasks/week9-hosting-performance.json và báo lỗi nếu mẫu đo không trả HTTP 200 với payload hợp lệ.

Ngày 19/12: p95 tuần tự 366,58 ms; p95 đồng thời 2 là 1.284,85 ms, không lỗi trong hai tập mẫu. Đây là độ trễ phía client có mạng và parse JSON, percentile nearest-rank. Mẫu nhỏ không đại diện năng lực tải tối đa, SLA hoặc p95 AI. Trạng thái lúc lượt đầu chưa rõ nên không gọi là cold start.

## Chuẩn bị xác minh phiên bản và chặn lưu trữ — 19/12/2026

Health check bổ sung revision từ RENDER_GIT_COMMIT, chỉ trả SHA 40 ký tự hex hoặc null; không trả cấu hình bí mật. Build đạt, ba ca SHA đúng/sai/rỗng đạt. Cần đợi deploy rồi đối chiếu SHA; HTTP 200 không đủ.

Render Free không hỗ trợ persistent disk, filesystem mất thay đổi sau restart/redeploy theo https://render.com/docs/free. Chưa nâng gói hoặc tạo dịch vụ trả phí; đã hỏi người dùng chọn lưu trữ ngoài hoặc xem phương án trả phí. Điện thoại mạng khác chờ người dùng thử. Không thể đóng W9-04/05 trước hai đầu vào này. Bộ demo online còn thiếu chi tiết hóa đơn như bằng chứng trước; chưa sửa production.

## Supabase Storage — 19/12/2026

Đã kiểm hai bucket từ cấu hình riêng: public=true và private=false. Tích hợp STORAGE_PROVIDER=supabase cho ảnh phòng/avatar và ảnh hồ sơ/minh chứng thanh toán. Ảnh private lưu tham chiếu supabase: và tải qua API sau kiểm role hiện có, không phát URL công khai. Trước upload private kiểm bucket không public. Lỗi remote không tự fallback xuống disk Render. Dữ liệu ảnh local cũ vẫn đọc theo đường dẫn cũ; chưa tự di chuyển ảnh hosting.

Build đạt; thử ảnh màu mô phỏng public 200, private anonymous bị chặn, backend đọc byte khớp từ một instance StorageService mới. Đây chưa phải restart Render. Bằng chứng tasks/week9-supabase-preflight.json và week9-supabase-storage-check.json. File .local/supabase-storage.env bị gitignore; không commit khóa.

Để bật trên Render: Environment thêm STORAGE_PROVIDER=supabase và bốn biến SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLIC_BUCKET, SUPABASE_PRIVATE_BUCKET từ file riêng. Save, rebuild/deploy; chưa đánh dấu hosting đã bật. Không đổi CSDL MySQL sang Supabase. Sau deploy cần upload ảnh mô phỏng qua web, kiểm quyền rồi restart và kiểm lại cùng ảnh.
