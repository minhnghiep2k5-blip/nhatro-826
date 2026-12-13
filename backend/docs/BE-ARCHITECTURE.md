# Backend Architecture

> Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826.
> Tham chiếu: `../../share-docs/DATABASE.md` (schema, enums, business rules), `../../share-docs/API_SPEC.md` (endpoints, error codes, auth).

---

## System Overview

```mermaid
graph TB
    subgraph Client
        React[React 19 + Vite<br/>Responsive Web]
    end

    subgraph NestJS API ["/api/v1 (NestJS v11)"]
        Middleware[Helmet + CORS + CookieParser<br/>Throttler Rate Limit]
        Guard[Guards<br/>JwtAuth / OptionalJwt / Roles / Tenant]
        Controller[Controllers<br/>Public / Tenant / Admin]
        Service[Services & Use-Case Orchestrators<br/>Transactions + EventEmitter]
        Repo[Repositories<br/>TypeORM]
        Cron[Scheduler<br/>Overdue / Expiring / Cleanup]
        AI[Chatbot Engine<br/>Tools + RAG + Guardrails]
    end

    subgraph Database
        MySQL[(MySQL 8.x<br/>InnoDB + ngram FULLTEXT)]
    end

    subgraph External & Infra
        Storage[File Storage<br/>Public Rooms / Private CCCD & Proofs]
        PDF[PDF Generator<br/>Contracts & Invoices]
        LLM[LLM API<br/>Gemini / OpenAI]
        Mail[SMTP / Resend HTTPS<br/>Reset Password]
    end

    React -->|HTTPS / REST / SSE| Middleware
    Middleware --> Guard
    Guard --> Controller
    Controller --> Service
    Service --> Repo
    Service --> AI
    Service --> Storage
    Service --> PDF
    Service --> Mail
    Cron --> Service
    AI -->|Realtime Query| Repo
    AI -->|Prompt + Tools| LLM
    Repo -->|TypeORM| MySQL
```

**Architecture**: Modular Monolith (feature-based NestJS modules) theo hướng dịch vụ (SOA)
- Mỗi nghiệp vụ = 1 NestJS module độc lập, giao tiếp qua DI (exported services) hoặc `EventEmitter2`
- Tách biệt rõ tầng hạ tầng (`core/`), tiện ích dùng chung (`shared/`), và nghiệp vụ (`features/`)
- Dễ tách `chatbot` hoặc `billing` thành service riêng khi mở rộng

---

## Folder Structure

```
src/
├── main.ts                                 # Bootstrap, helmet, CORS, cookie-parser, Swagger, global pipes/filters
├── app.module.ts                           # Root module, imports Config, Core, Schedule, EventEmitter, Features
│
├── config/
│   ├── app.config.ts                       # PORT, NODE_ENV, CORS_ORIGIN, API_PREFIX
│   ├── database.config.ts                  # MySQL host, port, user, pass, db, timezone (+07:00)
│   ├── jwt.config.ts                       # JWT_SECRET, access/refresh TTL, cookie options
│   ├── storage.config.ts                   # PUBLIC_UPLOAD_DIR, PRIVATE_UPLOAD_DIR, MAX_FILE_SIZE
│   ├── llm.config.ts                       # LLM_PROVIDER (gemini/openai), API_KEY, MODEL, TIMEOUT_MS
│   └── mail.config.ts                      # SMTP host, port, user, pass, from
│
├── core/                                   # Infrastructure modules (global / singleton)
│   ├── database/
│   │   ├── database.module.ts              # TypeOrmModule.forRootAsync
│   │   ├── data-source.ts                  # CLI data-source cho TypeORM migrations
│   │   ├── migrations/                     # [timestamp]_[description].ts
│   │   └── seeds/                          # Seed data (PI 4.2: 10 phòng, 20 khách, 20 HĐ, 20 hóa đơn)
│   ├── storage/
│   │   ├── storage.module.ts
│   │   └── storage.service.ts              # Upload/resize (sharp), save public vs private, stream private file
│   ├── pdf/
│   │   ├── pdf.module.ts
│   │   ├── pdf.service.ts                  # Render HTML template → PDF (contract, invoice)
│   │   └── templates/                      # contract.hbs, invoice.hbs (mẫu nhà trọ 826)
│   ├── mail/
│   │   ├── mail.module.ts
│   │   └── mail.service.ts                 # Gửi email reset password / thông báo (tùy chọn)
│   ├── scheduler/
│   │   ├── scheduler.module.ts             # @nestjs/schedule
│   │   └── jobs/
│   │       ├── invoice-overdue.job.ts      # 00:05 hằng ngày: unpaid/partially_paid → overdue
│   │       ├── contract-expiring.job.ts    # 08:00 hằng ngày: nhắc HĐ sắp hết hạn (30, 7 ngày)
│   │       ├── contract-expired-alert.job.ts # 00:10 hằng ngày: notify admin HĐ quá end_date
│   │       └── token-cleanup.job.ts        # Hằng tuần: xóa refresh/reset tokens cũ
│   └── logger/
│       └── logger.module.ts                # Structured logger
│
├── shared/                                 # Cross-feature utilities (không chứa business logic)
│   ├── constants/
│   │   └── error-codes.ts                  # Tập trung mã lỗi AUTH_*, ROOM_*, REQ_*, CON_*, INV_*, PAY_*, CHAT_*...
│   ├── enums/
│   │   ├── role.enum.ts                    # admin, customer
│   │   ├── room-status.enum.ts             # available, reserved, occupied, maintenance
│   │   ├── rental-request-status.enum.ts   # pending, scheduled, approved, rejected, cancelled, converted
│   │   ├── contract-status.enum.ts         # active, ended, terminated
│   │   ├── invoice-status.enum.ts          # draft, unpaid, partially_paid, paid, overdue, cancelled
│   │   ├── payment-method.enum.ts          # cash, bank_transfer
│   │   └── chat-role.enum.ts               # user, assistant, tool
│   ├── exceptions/
│   │   └── app.exception.ts                # Custom HttpException({ code, message, details })
│   ├── decorators/
│   │   ├── current-user.decorator.ts       # @CurrentUser() → JwtUser
│   │   ├── current-tenant.decorator.ts     # @CurrentTenant() → Tenant (từ TenantGuard)
│   │   ├── roles.decorator.ts              # @Roles(Role.ADMIN)
│   │   └── public.decorator.ts             # @Public()
│   ├── guards/
│   │   ├── jwt-auth.guard.ts               # Xác thực JWT bắt buộc
│   │   ├── optional-jwt-auth.guard.ts      # Gắn user nếu có token, không lỗi nếu guest (chatbot)
│   │   ├── roles.guard.ts                  # Kiểm tra @Roles()
│   │   └── tenant.guard.ts                 # Resolve Tenant từ user.id (nếu chưa có → TEN_005)
│   ├── filters/
│   │   └── http-exception.filter.ts        # Format { success: false, error: { code, message, details } }
│   ├── interceptors/
│   │   ├── transform.interceptor.ts        # Format { success: true, data, meta?, message? }
│   │   └── logging.interceptor.ts          # Log method, url, status, latency
│   ├── pipes/
│   │   └── validation.pipe.ts              # class-validator → SYS_002 + details theo từng field
│   ├── transformers/
│   │   └── decimal.transformer.ts          # MySQL DECIMAL(12,0) ↔ TypeScript number
│   ├── utils/
│   │   ├── pagination.util.ts              # Build { page, limit, total, totalPages }
│   │   ├── hash.util.ts                    # bcrypt (password), sha256 (refresh/reset token)
│   │   ├── slug.util.ts                    # Tiếng Việt → URL slug
│   │   └── vietqr.util.ts                  # Tạo URL ảnh VietQR từ settings + invoice
│   └── types/
│       ├── response.type.ts
│       ├── pagination.type.ts
│       └── jwt-user.type.ts
│
└── features/
    ├── auth/                               # roles, users, refresh_tokens, password_reset_tokens, admin users
    ├── room/                               # rooms, room_images, amenities, room_amenities (UC1)
    ├── rental-request/                     # rental_requests (UC2)
    ├── tenant/                             # tenants, id-card private stream, link-user (UC3)
    ├── contract/                           # contracts, contract_tenants, contract_services (UC3)
    ├── billing/                            # utility_prices, services, meter_readings, invoices, invoice_items, payments (UC4)
    ├── chatbot/                            # knowledge_base, chat_sessions, chat_messages, LLM + tools + RAG (UC5)
    ├── dashboard/                          # summary, revenue & debt reports (UC4)
    └── system/                             # notifications, settings, health, public house-info
```

---

## Feature Anatomy

### 1. Simple Feature (`auth`)

```
features/auth/
├── auth.module.ts
├── controllers/
│   ├── auth.controller.ts                  # /auth/* (register, login, refresh, logout, me, sessions, reset)
│   └── admin-users.controller.ts           # /admin/users/* (list, detail, lock/unlock)
├── services/
│   ├── auth.service.ts                     # Register, login, refresh rotation, logout, password reset
│   └── user.service.ts                     # Profile, avatar, admin user management
├── repositories/
│   ├── user.repository.ts
│   ├── role.repository.ts
│   ├── refresh-token.repository.ts
│   └── password-reset-token.repository.ts
├── entities/
│   ├── user.entity.ts
│   ├── role.entity.ts
│   ├── refresh-token.entity.ts
│   └── password-reset-token.entity.ts
├── strategies/
│   └── jwt.strategy.ts
├── dto/
│   ├── register.dto.ts
│   ├── login.dto.ts
│   ├── change-password.dto.ts
│   ├── reset-password.dto.ts
│   └── update-profile.dto.ts
├── tests/
└── CONTEXT.md
```

### 2. Complex Feature with Transactions (`billing` — UC4)

```
features/billing/
├── billing.module.ts
├── controllers/
│   ├── public-pricing.controller.ts        # GET /pricing
│   ├── my-billing.controller.ts            # GET /my/invoices, /my/invoices/:id, /pdf, /my/meter-readings
│   ├── admin-pricing.controller.ts         # /admin/utility-prices, /admin/services
│   ├── admin-meter.controller.ts           # /admin/meter-readings, /bulk
│   ├── admin-invoice.controller.ts         # /admin/invoices/* (generate, issue, cancel, pdf)
│   └── admin-payment.controller.ts         # /admin/invoices/:id/payments, /admin/payments/*
├── services/
│   ├── pricing.service.ts                  # Quản lý đơn giá điện nước + dịch vụ
│   ├── meter-reading.service.ts            # Bảng nhập kỳ, bulk upsert, validate chỉ số
│   ├── invoice-generator.service.ts        # Use-case: sinh hóa đơn tháng / quyết toán (transaction + snapshot)
│   ├── invoice.service.ts                  # CRUD nháp, phát hành, hủy, PDF, query cho tenant (ownership)
│   └── payment.service.ts                  # Use-case: ghi nhận / xóa thanh toán (pessimistic lock)
├── repositories/
│   ├── utility-price.repository.ts
│   ├── service.repository.ts
│   ├── meter-reading.repository.ts
│   ├── invoice.repository.ts
│   ├── invoice-item.repository.ts
│   └── payment.repository.ts
├── entities/
│   ├── utility-price.entity.ts
│   ├── service.entity.ts
│   ├── meter-reading.entity.ts
│   ├── invoice.entity.ts
│   ├── invoice-item.entity.ts
│   └── payment.entity.ts
├── dto/
├── tests/
└── CONTEXT.md
```

### 3. AI Chatbot Feature (`chatbot` — UC5)

```
features/chatbot/
├── chatbot.module.ts
├── controllers/
│   ├── chat.controller.ts                  # /chat/sessions, /chat/messages, /chat/messages/stream (SSE), /suggestions
│   ├── admin-knowledge.controller.ts       # /admin/knowledge-base/*
│   └── admin-chat.controller.ts            # /admin/chat/sessions, /messages/:id/flag, /stats
├── services/
│   ├── chat-orchestrator.service.ts        # Luồng chính: history → LLM → tool loop → save → response/stream
│   ├── knowledge-base.service.ts           # CRUD FAQ + FULLTEXT ngram search
│   ├── prompt-builder.service.ts           # Dựng system prompt + guardrails + context từ settings
│   └── chat-analytics.service.ts           # Flagged messages, tokens, latency stats
├── providers/
│   ├── llm-provider.interface.ts           # Interface LlmProvider { chat(), stream() }
│   ├── gemini.provider.ts                  # Google Gemini implementation
│   └── openai.provider.ts                  # OpenAI-compatible implementation (dễ thay đổi qua .env)
├── tools/
│   ├── tool-registry.service.ts            # Khai báo JSON schema + dispatch tool calls an toàn
│   ├── search-rooms.tool.ts                # Query RoomService (available & visible)
│   ├── room-detail.tool.ts                 # Query chi tiết theo mã phòng
│   ├── pricing.tool.ts                     # Query PricingService
│   ├── knowledge.tool.ts                   # Query KnowledgeBaseService (top 3 FULLTEXT)
│   ├── house-info.tool.ts                  # Query SettingService
│   └── my-tenant-data.tool.ts              # get_my_latest_invoice, get_my_contract (chỉ lấy userId từ JWT)
├── repositories/
│   ├── knowledge-base.repository.ts
│   ├── chat-session.repository.ts
│   └── chat-message.repository.ts
├── entities/
│   ├── knowledge-base.entity.ts
│   ├── chat-session.entity.ts
│   └── chat-message.entity.ts
├── dto/
├── tests/
└── CONTEXT.md
```

### Feature Ownership Map

| Feature | Owned Tables (`DATABASE.md`) | Main Endpoints (`API_SPEC.md`) |
|---------|------------------------------|--------------------------------|
| `auth` | `roles`, `users`, `refresh_tokens`, `password_reset_tokens` | `/auth/*`, `/admin/users/*` |
| `room` | `rooms`, `room_images`, `amenities`, `room_amenities` | `/rooms/*`, `/amenities`, `/admin/rooms/*`, `/admin/amenities/*` |
| `rental-request` | `rental_requests` | `/rental-requests/*`, `/admin/rental-requests/*` |
| `tenant` | `tenants` | `/my/tenant-profile`, `/admin/tenants/*` |
| `contract` | `contracts`, `contract_tenants`, `contract_services` | `/my/contracts/*`, `/admin/contracts/*` |
| `billing` | `utility_prices`, `services`, `meter_readings`, `invoices`, `invoice_items`, `payments` | `/pricing`, `/my/invoices/*`, `/my/meter-readings`, `/admin/utility-prices/*`, `/admin/services/*`, `/admin/meter-readings/*`, `/admin/invoices/*`, `/admin/payments/*` |
| `chatbot` | `knowledge_base`, `chat_sessions`, `chat_messages` | `/chat/*`, `/admin/knowledge-base/*`, `/admin/chat/*` |
| `dashboard` | *(read-only aggregation)* | `/admin/dashboard/summary`, `/admin/reports/*` |
| `system` | `notifications`, `settings` | `/house-info`, `/notifications/*`, `/admin/settings`, `/health` |

---

## Request Flow

### Standard Request Lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant T as Throttler
    participant G as Guards (JWT/Role/Tenant)
    participant P as ValidationPipe
    participant CT as Controller
    participant S as Service
    participant R as Repository
    participant DB as MySQL

    C->>T: HTTP Request (/api/v1/...)
    T->>G: Within rate limit
    G->>G: Verify JWT + Role / Tenant ownership
    G->>P: Authorized
    P->>P: Validate & transform DTO (whitelist)
    P->>CT: Valid DTO
    CT->>S: Execute use-case
    S->>R: Query / Transaction
    R->>DB: TypeORM SQL
    DB-->>R: Rows
    R-->>S: Entities
    S-->>CT: Result DTO
    CT-->>C: TransformInterceptor ({ success: true, data, meta? })
```

### Layer Responsibilities

| Layer | Responsibility |
|-------|----------------|
| **Guard** | Xác thực JWT, kiểm tra `@Roles()`, resolve `Tenant` từ `user.id` (`TenantGuard`) |
| **Pipe** | Validate DTO bằng `class-validator`, ép kiểu, strip field thừa (`whitelist`, `forbidNonWhitelisted`) |
| **Controller** | Khai báo route, Swagger decorators, nhận DTO/params, gọi Service, trả DTO (không chứa logic nghiệp vụ) |
| **Service** | Xử lý nghiệp vụ, kiểm tra business rules (BR-01..BR-13), quản lý transaction, phát event |
| **Repository** | Truy vấn TypeORM / QueryBuilder, lọc/phân trang, pessimistic locking |
| **Interceptor / Filter** | Chuẩn hóa response thành công (`TransformInterceptor`) và lỗi (`HttpExceptionFilter` + `AppException`) |

### Key Transactional Flows

#### 1. Create Contract (`POST /admin/contracts`)
```
AdminContractsController → CreateContractService.execute(adminId, dto)
  └── dataSource.transaction(async (manager) => {
        1. Lock rooms row (pessimistic_write), check status ∈ {available, reserved} & no active contract (BR-02)
        2. If rentalRequestId: verify status = approved → set converted;
           reject other open requests of same room ("Phòng đã có người thuê")
        3. Validate dates, occupants ≤ maxOccupants, representative count = 1 (BR-05)
        4. Create inline tenants (if any), insert contracts + contract_tenants + contract_services
        5. Update rooms.status = 'occupied'
      })
  └── eventEmitter.emit('contract.created', { contractId, roomId, tenantUserIds })
```

#### 2. Generate Invoices (`POST /admin/invoices/generate`) & Record Payment (`POST /admin/invoices/:id/payments`)
```
Generate (per contract, isolated transaction):
  1. Fetch meter_readings(room, period) — skip with INV_003 if missing
  2. Fetch effective utility_prices at issueDate — fail INV_006 if missing
  3. Build snapshot invoice_items (rent [prorated if partial month], electric, water, services)
  4. Insert invoices (status = draft) + invoice_items (unique active_flag guards BR-07)

Record Payment (single transaction):
  1. Lock invoices row (pessimistic_write)
  2. Verify status ∈ {unpaid, partially_paid, overdue} & amount ≤ total - paid (BR-08)
  3. Insert payments; update invoices.paid_amount & status (paid / partially_paid)
  4. eventEmitter.emit('payment.recorded', { invoiceId, paymentId })
```

#### 3. AI Chatbot Flow (`POST /chat/messages` & `/stream`)
```
ChatController (OptionalJwtAuthGuard + Throttle 10/min) → ChatOrchestratorService
  1. Load/create chat_sessions by sessionKey (attach user_id if authenticated)
  2. Save user message; fetch last 10 messages as history
  3. Build system prompt (from settings + guardrails: grounding only, no PII of others)
  4. Call LlmProvider with declared tool schemas
  5. While LLM requests tool_call (max 3 rounds):
       - Dispatch via ToolRegistryService (inject currentUser from JWT for my_* tools; NEVER trust userId from LLM)
       - Execute realtime DB query (rooms / pricing / FULLTEXT knowledge_base / own invoice)
       - Feed tool result back to LLM
  6. Save assistant message (content + metadata: functionCalls, suggestedRoomIds, kbIds, tokens, latencyMs)
  7. Return JSON response (or stream SSE events: token → rooms → done); on timeout (15s)/error → CHAT_004
```

---

## Cross-Feature Communication

### Feature Dependency Graph (DAG — No Cycles)

```mermaid
graph LR
    auth[auth]
    system[system]
    room[room]
    tenant[tenant]
    req[rental-request]
    contract[contract]
    billing[billing]
    chatbot[chatbot]
    dashboard[dashboard]

    room --> auth
    tenant --> auth
    req --> room
    req --> auth
    contract --> room
    contract --> tenant
    contract --> req
    billing --> contract
    billing --> room
    billing --> system
    chatbot --> room
    chatbot --> billing
    chatbot --> contract
    chatbot --> tenant
    chatbot --> system
    dashboard --> room
    dashboard --> contract
    dashboard --> billing
    dashboard --> req
    dashboard --> chatbot
```

> **Tránh circular dependency giữa `contract` và `billing`:**
> - `contract` **không** import `BillingModule`.
> - `contract_services` chỉ lưu `service_id` (đọc tên/giá dịch vụ qua `Service` repository khi cần hoặc `BillingModule` import `ContractModule`).
> - Với luồng **thanh lý hợp đồng có tạo hóa đơn quyết toán** (`POST /admin/contracts/:id/terminate`), `ContractTerminationService` nằm trong `billing` (hoặc dùng `EventEmitter2` / `forwardRef` có kiểm soát) để gọi đồng thời cập nhật `contract`/`room` và sinh `meter_readings` + hóa đơn `settlement` trong cùng 1 transaction.

### Communication Rules

```typescript
// ✅ Module DI (synchronous, read/write trong cùng transaction)
@Module({
  imports: [RoomModule, TenantModule, RentalRequestModule],
  providers: [CreateContractService],
})
export class ContractModule {}

// ✅ EventEmitter2 (asynchronous side-effects: notifications, emails)
this.eventEmitter.emit('invoice.issued', new InvoiceIssuedEvent(invoice.id, tenantUserIds));

// ❌ FORBIDDEN: Import trực tiếp service/repository nội bộ không được module export
import { RoomRepository } from '../room/repositories/room.repository';
```

### Domain Events (`EventEmitter2`)

| Event | Emitter | Listener (`system/notifications`) |
|-------|---------|-----------------------------------|
| `rental_request.created` | `rental-request` | Notify all admins |
| `rental_request.updated` | `rental-request` | Notify customer (scheduled / approved / rejected) |
| `contract.created` | `contract` | Notify representative tenant (nếu đã link user) |
| `contract.expiring` | `scheduler` | Notify admin + tenant (mốc 30 và 7 ngày) |
| `invoice.issued` | `billing` | Notify tenants thuộc hợp đồng |
| `invoice.overdue` | `scheduler` | Notify tenants + admin |
| `payment.recorded` | `billing` | Notify tenants xác nhận đã thu tiền |

---

## Shared vs Core

| `shared/` (cross-feature utilities) | `core/` (infrastructure & external I/O) |
|-------------------------------------|-----------------------------------------|
| `@CurrentUser()`, `@CurrentTenant()`, `@Roles()`, `@Public()` | `DatabaseModule` (TypeORM + MySQL 8) |
| `JwtAuthGuard`, `OptionalJwtAuthGuard`, `RolesGuard`, `TenantGuard` | `StorageService` (public uploads + private CCCD/proofs + sharp resize) |
| `HttpExceptionFilter`, `AppException`, `ERROR_CODES` | `PdfService` (contract & invoice PDF templates) |
| `TransformInterceptor`, `LoggingInterceptor`, `ValidationPipe` | `MailService` (SMTP reset password) |
| Domain enums (`RoomStatus`, `InvoiceStatus`, …) | `SchedulerModule` (cron jobs) |
| `decimalTransformer`, `pagination`, `hash`, `slug`, `vietqr` utils | `LoggerModule` |

---

## Security & Guardrails

| Lớp | Cơ chế |
|-----|--------|
| **Authentication** | JWT access token (15m, memory) + refresh token (7d, `httpOnly`, `Secure`, `SameSite=Strict` cookie); lưu `sha256(token)` trong DB, rotate khi refresh, revoke toàn bộ khi đổi/reset mật khẩu |
| **Authorization** | Global `JwtAuthGuard` mặc định; mở công khai bằng `@Public()`; `/admin/*` bắt buộc `@Roles(Role.ADMIN)`; `/my/*` dùng `TenantGuard` tự resolve `tenantId` từ JWT và filter ownership (trả 404 thay vì 403 để không lộ ID tồn tại) |
| **Private Files** | Ảnh CCCD (`tenants`) và minh chứng thanh toán (`payments`) lưu ngoài thư mục static, chỉ stream qua controller có `JwtAuthGuard` + `RolesGuard` |
| **Input & Abuse** | `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`, `helmet()`, CORS theo `CORS_ORIGIN`, `@nestjs/throttler` (login: 5/phút, chat: 10/phút/session & 100/ngày/IP) |
| **AI Guardrails** | API key LLM chỉ nằm ở server; tool `my_*` lấy danh tính từ JWT (không nhận `userId` từ LLM); system prompt cấm tiết lộ PII và yêu cầu trả fallback khi không có dữ liệu |

---

## Configuration

### Environment Variables (`.env.example`)

```bash
# App
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1
CORS_ORIGIN=http://localhost:5173

# Database (MySQL 8)
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=secret
DB_NAME=nhatro_826
DB_TIMEZONE=+07:00

# JWT
JWT_ACCESS_SECRET=change-me-access-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=change-me-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d
COOKIE_SECURE=false

# File Storage
UPLOAD_PUBLIC_DIR=./uploads/public
UPLOAD_PRIVATE_DIR=./uploads/private
MAX_FILE_SIZE_MB=5

# AI Chatbot (LLM)
LLM_PROVIDER=gemini                 # gemini | openai
LLM_API_KEY=your-llm-api-key
LLM_MODEL=gemini-2.5-flash
LLM_TIMEOUT_MS=15000

# Mail (optional — forgot password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM="Nhà trọ 826 <no-reply@nhatro826.vn>"
```

### Secrets Handling
- ❌ Không bao giờ commit `.env` lên Git; chỉ commit `.env.example`
- ✅ Validate biến môi trường bắt buộc khi khởi động app (Joi / `class-validator` trong `ConfigModule.forRoot`)
- ✅ Production: bật `COOKIE_SECURE=true`, tắt Swagger, không dùng `synchronize: true` (chỉ chạy migrations)

---

## Global Setup (`src/main.ts`)

```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Security & middleware
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({
    origin: config.get<string>('app.corsOrigin')?.split(','),
    credentials: true,
  });

  // Prefix: /api/v1
  app.setGlobalPrefix(config.get<string>('app.apiPrefix', 'api/v1'));

  // Global validation, exception filter & response wrapper
  app.useGlobalPipes(new AppValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new TransformInterceptor(),
  );

  // Swagger (dev / staging only)
  if (config.get('app.nodeEnv') !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Nhà trọ 826 API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const doc = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, doc);
  }

  await app.listen(config.get<number>('app.port', 3000));
}
bootstrap();
```
