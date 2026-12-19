# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP — CHƯƠNG 1: CƠ SỞ LÝ THUYẾT

> **Đề tài:** Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên
> **Sinh viên:** Nguyễn Văn Nghiệp — MSSV: `DTC235180135` — Lớp: `KTPM K22B`
> **GVHD:** PGS.TS Nguyễn Văn Núi — Bộ môn Công nghệ phần mềm
> **Cấu trúc tuân thủ:** Mục 8 Đề cương ĐATN H01 (ICTU)

---

## LỜI MỞ ĐẦU

Tại TP. Thái Nguyên — khu vực tập trung đông đảo sinh viên các trường đại học (ĐH Công nghệ Thông tin và Truyền thông — ICTU, ĐH Sư phạm, ĐH Kinh tế & Quản trị Kinh doanh...) — nhu cầu tìm kiếm và thuê phòng trọ luôn diễn ra sôi động quanh năm. Trong mô hình khảo sát mô phỏng, chưa có xác nhận thực địa của **Nhà trọ 826 (số 826, phường Phan Đình Phùng, TP. Thái Nguyên)**, quy trình ban đầu được mô tả chủ yếu bằng hình thức thủ công bằng sổ sách, bảng tính Excel và trao đổi qua Zalo/Facebook, dẫn đến tốn thời gian tư vấn lặp lại, dễ sai sót khi tính chỉ số điện/công nợ và lưu trữ hồ sơ tạm trú (CCCD) thiếu an toàn.

Đề tài **"Xây dựng hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI cho nhà trọ 826, phường Phan Đình Phùng, Thành phố Thái Nguyên"** được thực hiện trong 10 tuần nhằm tin học hóa khép kín quy trình cho thuê phòng, đồng thời ứng dụng Chatbot AI (kết hợp Function Calling và RAG) hỗ trợ tư vấn khách hàng 24/7 dựa trên dữ liệu thực tế của hệ thống.

---

## CHƯƠNG 1. CƠ SỞ LÝ THUYẾT

*(Trình bày các nền tảng lý thuyết, kiến trúc và công nghệ chính được sử dụng để xây dựng hệ thống)*

### 1.1. Tổng quan công nghệ phát triển giao diện người dùng (Frontend)
- **React 19 & TypeScript (Strict Mode):** Thư viện xây dựng giao diện dựa trên thành phần (Component-based), kết hợp hệ thống kiểu tĩnh TypeScript giúp phát hiện sớm lỗi dữ liệu giữa API và giao diện, đồng thời tổ chức mã nguồn theo mô-đun nghiệp vụ (`Feature-Based Architecture`).
- **Vite & Tailwind CSS v4:** Vite cung cấp tốc độ biên dịch và đóng gói tối ưu; Tailwind CSS theo hướng *Mobile-first* đảm bảo giao diện hiển thị tương thích mượt mà từ màn hình điện thoại (`≥ 360px`) đến máy tính (`≥ 1280px`).
- **Quản lý trạng thái & Định tuyến:** Kết hợp **TanStack Query (React Query)** để quản lý cache dữ liệu từ máy chủ, **Zustand** cho trạng thái phiên đăng nhập trên RAM (tăng cường bảo mật chống XSS) và trạng thái Chatbot Widget, **React Router v7** kèm các lớp bảo vệ route theo vai trò (`ProtectedRoute`, `TenantRoute`, `AdminRoute`), và **React Hook Form + Zod** để kiểm tra dữ liệu đầu vào chặt chẽ.

### 1.2. Nền tảng Backend API, Xác thực và Bảo mật hệ thống
- **NestJS v11 & Kiến trúc phân lớp hướng dịch vụ:** Framework Node.js hỗ trợ TypeScript chuẩn kiến trúc **Modular Monolith** (tách rõ `Controller → Service → Repository`), tích hợp sẵn Dependency Injection (DI), Global Exception Filter, ValidationPipe (`class-validator`), EventEmitter2 (giảm phụ thuộc chéo giữa các mô-đun) và Cron Scheduler cho các tác vụ định kỳ.
- **Cơ chế xác thực JWT (Access Token + Refresh Token Rotation):**
  - Mật khẩu người dùng được băm một chiều bằng thuật toán `bcrypt`.
  - **Access Token** thời hạn ngắn chỉ lưu trên bộ nhớ RAM phía client và gửi qua HTTP Header `Authorization: Bearer`.
  - **Refresh Token** lưu dạng băm `sha256` trong CSDL, truyền qua `httpOnly` Cookie và tự động xoay vòng (rotation) khi làm mới phiên, có khả năng thu hồi tức thì khi đăng xuất, đổi mật khẩu hoặc khóa tài khoản.
- **Bảo vệ tài nguyên nhạy cảm & Chống tranh chấp đồng thời:**
  - Áp dụng **Pessimistic Locking (`SELECT ... FOR UPDATE`)** trong SQL Transaction khi lập hợp đồng hoặc ghi nhận thanh toán để ngăn xung đột dữ liệu (Race Condition).
  - Các tệp nhạy cảm (ảnh CCCD 2 mặt, ảnh minh chứng chuyển khoản) được lưu ngoài thư mục tĩnh công khai và chỉ phân phối qua API có kiểm tra quyền sở hữu.

### 1.3. Cơ sở dữ liệu quan hệ MySQL 8.0 và chuẩn hóa dữ liệu
- **MySQL 8.0 (InnoDB, `utf8mb4_unicode_ci`):** Đảm bảo tính toàn vẹn giao dịch ACID, khóa ngoại, ràng buộc duy nhất và cột sinh lưu trữ (`STORED Generated Column`) phục vụ ràng buộc nghiệp vụ ở tầng CSDL.
- **Tìm kiếm toàn văn tiếng Việt (`ngram` FULLTEXT Parser):** Hỗ trợ tách cụm ký tự `ngram` cho bảng `knowledge_base` và `rooms`, phục vụ truy xuất nhanh kho kiến thức cho AI Chatbot không phụ thuộc dịch vụ vector ngoài.
- **Quản trị thay đổi bằng TypeORM Migration (`synchronize: false`):** Cấu trúc ban đầu gồm 24 bảng và được nâng bằng migration. Khả năng hoàn tác phải kiểm trên bản sao dữ liệu; không mặc định down migration an toàn sau khi phát sinh nghiệp vụ.

### 1.4. Công nghệ tích hợp AI Chatbot (Function Calling & RAG) và Thanh toán VietQR
- **Mô hình ngôn ngữ lớn (LLM) qua Provider Abstraction:** Hệ thống tách lớp giao tiếp `LlmProvider` cho phép chuyển đổi linh hoạt giữa Google Gemini và OpenAI qua biến môi trường `.env` mà không sửa code nghiệp vụ.
- **Function Calling (Tool Use) kết hợp RAG (Retrieval-Augmented Generation):**
  - Thay vì để AI tự suy đoán giá phòng hoặc trạng thái còn trống (dễ gây "ảo giác" — Hallucination), Chatbot gọi các hàm nội bộ (`search_rooms`, `get_room_detail`, `get_pricing`, `search_knowledge`, `get_house_info`, `get_my_latest_invoice`, `get_my_contract`) để lấy số liệu thời gian thực từ MySQL.
  - Kết hợp luồng **Server-Sent Events (SSE)** để chuyển các đoạn câu trả lời tới giao diện. Bản hiện tại chia câu trả lời sau khi mô hình hoàn tất, chưa truyền token trực tiếp từ mô hình. Kết hợp tầng **Guardrail** kiểm soát phạm vi trả lời và chặn rò rỉ thông tin cá nhân (PII) của người khác.
- **Chuẩn chuyển khoản nhanh VietQR (NAPAS 247) & Đóng gói Docker:** Sinh tự động mã QR chuyển khoản gắn đúng mã BIN ngân hàng, số tài khoản chủ trọ, số tiền còn nợ và nội dung thanh toán từng hóa đơn; toàn bộ hệ thống được đóng gói bằng Docker & Nginx Reverse Proxy để triển khai ổn định ngoài môi trường phát triển.
