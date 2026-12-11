## Kiểm tra bảng giá sau triển khai

Chạy từ gốc repository: `node deploy/check-public-pricing.cjs`. Có thể đặt `API_BASE_URL` để kiểm môi trường khác, `EXPECTED_WATER_DATE=2026-12-11` để kiểm ngày hiệu lực của bản giá đã thêm ngày 11/12/2026. Script chỉ GET, phải đạt nước 15.000 đồng/phòng/tháng ở /pricing và chi tiết phòng.

Nếu nước null, đăng nhập quản trị, kiểm lịch sử đơn giá rồi thêm giá nước per_room 15.000 với ngày hiệu lực đã thống nhất. Không chèn giá giả ở frontend để che lỗi dữ liệu, không seed lại DB đang dùng. Trước ngày hiệu lực API vẫn có thể trả null nếu chưa có bản giá per_room cũ. Giữ snapshot hóa đơn và lịch sử giá.

Lưu ý vận hành: các lệnh seed bên dưới chỉ dành cho CSDL demo mới. Docker production chỉ chứa dist và dependencies production; lệnh migration/seed TypeScript cần môi trường có source và devDependencies, không mặc định chạy được trong Render runtime. Không chạy toàn bộ migration chỉ để chữa một bản giá thiếu khi API quản trị đã hỗ trợ cập nhật.

# Hướng dẫn Triển khai Online (PI 4.1) — Nhà trọ 826

Tài liệu này cung cấp **2 phương án** triển khai hệ thống lên mạng có HTTPS để demo bảo vệ Đồ án Tốt nghiệp.

---

## Phương án 1 (Khuyên dùng — MIỄN PHÍ 100%, không cần mua VPS/tên miền)
**Kiến trúc:** Frontend (Vercel) + Backend NestJS (Render) + MySQL 8.0 (Aiven Free Tier).

### Bước 1: Tạo MySQL 8.0 miễn phí trên Aiven
1. Đăng ký tài khoản miễn phí tại https://aiven.io → tạo **MySQL 8** service (chọn gói Free, region Singapore).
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
   - `COOKIE_SECURE=true`
   - `LLM_PROVIDER=gemini`, `LLM_MODEL=gemini-2.5-flash`, `LLM_API_KEY=<key-cua-ban>`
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
