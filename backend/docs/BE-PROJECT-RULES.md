# Backend Project Rules

> Hệ thống quản lý và hỗ trợ tư vấn thuê phòng trọ tích hợp Chatbot AI — Nhà trọ 826.
> Tham chiếu: `BE-ARCHITECTURE.md`, `../../share-docs/DATABASE.md`, `../../share-docs/API_SPEC.md`.

## Tech Stack

| Technology | Version |
|------------|---------|
| Language | TypeScript 5.x |
| Framework | NestJS v11 |
| ORM | TypeORM |
| Database | MySQL 8.x (`utf8mb4`, InnoDB) |
| Validation | `class-validator` + `class-transformer` |
| Auth | JWT (Access + Refresh httpOnly cookie) |

---

## 1. Feature Structure

```
src/
├── features/
│   ├── auth/            # roles, users, refresh_tokens, password_reset_tokens, admin users
│   ├── room/            # rooms, room_images, amenities, room_amenities (UC1)
│   ├── rental-request/  # rental_requests (UC2)
│   ├── tenant/          # tenants, CCCD private stream, link-user (UC3)
│   ├── contract/        # contracts, contract_tenants, contract_services (UC3)
│   ├── billing/         # utility_prices, services, meter_readings, invoices, payments (UC4)
│   ├── chatbot/         # knowledge_base, chat_sessions, chat_messages, LLM + tools (UC5)
│   ├── dashboard/       # summary, revenue & debt reports (read-only)
│   └── system/          # notifications, settings, health, public house-info
├── core/                # infrastructure: database, storage, pdf, mail, scheduler, logger
├── shared/              # cross-feature: constants, enums, exceptions, guards, decorators, filters, interceptors, utils
└── config/              # typed env configs (app, database, jwt, storage, llm, mail)
```

**Each feature folder:**
```
features/[feature-name]/
├── [feature].module.ts
├── controllers/                 # tách public / my / admin controller khi có nhiều nhóm route
│   └── [name].controller.ts
├── services/                    # CRUD service + use-case orchestrator (create-contract, invoice-generator...)
│   └── [name].service.ts
├── repositories/
│   └── [entity].repository.ts
├── entities/
│   └── [entity].entity.ts
├── dto/
│   ├── create-[entity].dto.ts
│   ├── update-[entity].dto.ts
│   └── query-[entity].dto.ts
├── tests/
│   └── [name].service.spec.ts
└── CONTEXT.md
```

---

## 2. Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Feature folders | kebab-case | `rental-request/`, `billing/` |
| Files | kebab-case | `create-contract.dto.ts`, `invoice-item.entity.ts` |
| Classes | PascalCase | `InvoiceGeneratorService`, `CreateContractDto` |
| Functions / Methods | camelCase | `findOneForTenant()`, `generateMonthlyInvoices()` |
| Variables | camelCase | `contractId`, `remainingAmount` |
| Constants | UPPER_SNAKE_CASE | `ERROR_CODES`, `CONTRACT_EXPIRING_DAYS` |
| Enums | PascalCase (values: `lowercase_snake_case`) | `InvoiceStatus.PARTIALLY_PAID = 'partially_paid'` |
| Interfaces / Types | PascalCase | `JwtUser`, `LlmProvider`, `PaginatedResult<T>` |
| Entities | PascalCase singular | `Room`, `RentalRequest`, `MeterReading` |
| JSON body / response | camelCase | `monthlyRent`, `expectedMoveInDate` |
| Query parameters | snake_case | `min_price`, `amenity_ids`, `is_active` |
| Error codes | `[PREFIX]_[3-DIGIT]` | `ROOM_001`, `CON_002`, `INV_003`, `PAY_001` |

---

## 3. Feature Rules

### Feature Boundaries

| Feature | Owns | Notes |
|---------|------|-------|
| `auth` | `roles`, `users`, `refresh_tokens`, `password_reset_tokens` | JWT, refresh rotation, khóa/mở tài khoản |
| `room` | `rooms`, `room_images`, `amenities`, `room_amenities` | Public catalog + Admin CRUD; `occupied` chỉ đổi qua `contract` |
| `rental-request` | `rental_requests` | Snapshot `full_name`/`phone`; chặn gửi trùng yêu cầu mở (BR-04) |
| `tenant` | `tenants` | Hồ sơ tạm trú, ảnh CCCD lưu private, liên kết 1:0..1 với `users` |
| `contract` | `contracts`, `contract_tenants`, `contract_services` | Tối đa 1 HĐ `active`/phòng (BR-02), đúng 1 người đại diện |
| `billing` | `utility_prices`, `services`, `meter_readings`, `invoices`, `invoice_items`, `payments` | Snapshot đơn giá, 1 HĐ hợp lệ/kỳ (`active_flag`), thanh toán nhiều lần |
| `chatbot` | `knowledge_base`, `chat_sessions`, `chat_messages` | LLM provider abstraction + Function Calling + RAG (`ngram` FULLTEXT) |
| `dashboard` | *(không sở hữu bảng)* | Chỉ đọc tổng hợp từ các module khác |
| `system` | `notifications`, `settings` | Lắng nghe domain events để tạo thông báo; cấu hình VietQR & nhà trọ |

### Cross-Feature Communication

```typescript
// ✅ DO: Import NestJS module và chỉ gọi service đã được export
@Module({
  imports: [RoomModule, TenantModule, RentalRequestModule],
  providers: [CreateContractService],
})
export class ContractModule {}

// ✅ DO: Dùng EventEmitter2 cho side-effects bất đồng bộ (notifications, emails)
this.eventEmitter.emit('invoice.issued', {
  invoiceId: invoice.id,
  contractId: invoice.contractId,
  tenantUserIds,
});

// ❌ DON'T: Import trực tiếp repository / service nội bộ của feature khác
import { RoomRepository } from '../room/repositories/room.repository'; // WRONG
```

> **Rule chống vòng lặp:** `contract` không import `BillingModule`; luồng thanh lý kèm hóa đơn quyết toán đặt orchestrator ở `billing` (module ở tầng cao hơn trong DAG).

---

## 4. Code Patterns

### Error Handling (Bắt buộc dùng `AppException` + `ERROR_CODES`)

```typescript
// ✅ DO: Throw AppException với mã lỗi chuẩn trong API_SPEC.md
throw new AppException(
  ERROR_CODES.CON_002,
  HttpStatus.CONFLICT,
  'Phòng hiện đã có hợp đồng hiệu lực',
);

throw new AppException(
  ERROR_CODES.PAY_001,
  HttpStatus.BAD_REQUEST,
  'Số tiền thanh toán vượt quá công nợ còn lại',
);

// ✅ DO: Ownership check cho /my/* — trả 404 thay vì 403 để không lộ ID tồn tại
if (!isMember) {
  throw new AppException(ERROR_CODES.INV_001, HttpStatus.NOT_FOUND, 'Không tìm thấy hóa đơn');
}

// ❌ DON'T: Throw Error thường hoặc HttpException không có mã lỗi
throw new BadRequestException('Invalid'); // WRONG — thiếu error.code
```

### Validation (DTOs)

```typescript
// ✅ DO: Dùng class-validator + thông báo lỗi rõ ràng, tiếng Việt
export class CreateRentalRequestDto {
  @IsInt()
  @Min(1)
  roomId: number;

  @IsString()
  @IsNotEmpty({ message: 'Họ tên không được để trống' })
  @MaxLength(100)
  fullName: string;

  @Matches(/^(0|\+84)\d{9}$/, { message: 'Số điện thoại không hợp lệ' })
  phone: string;

  @IsDateString()
  expectedMoveInDate: string;

  @IsInt()
  @Min(1)
  occupants: number;
}
```

### Response Format (khớp `API_SPEC.md`)

Controller chỉ trả dữ liệu thuần; `TransformInterceptor` và `HttpExceptionFilter` tự bọc envelope chuẩn:

```typescript
// Success (single)
{ success: true, data: { ... }, message: 'Created successfully' }

// Success (list + pagination)
{ success: true, data: [ ... ], meta: { page: 1, limit: 10, total: 20, totalPages: 2 } }

// Error
{ success: false, error: { code: 'INV_003', message: 'Chưa nhập chỉ số điện nước', details: {} } }
```

### Repository Pattern

```typescript
// ✅ DO: Đặt QueryBuilder phức tạp (search, filter, pagination, FULLTEXT) trong Repository
@Injectable()
export class RoomRepository {
  constructor(
    @InjectRepository(Room)
    private readonly repo: Repository<Room>,
  ) {}

  async searchPublic(query: QueryRoomDto): Promise<[Room[], number]> {
    const qb = this.repo
      .createQueryBuilder('room')
      .leftJoinAndSelect('room.amenities', 'amenity')
      .where('room.is_active = :active', { active: true })
      .andWhere('room.is_visible = :visible', { visible: true });

    if (query.min_price !== undefined) {
      qb.andWhere('room.price >= :minPrice', { minPrice: query.min_price });
    }
    // ...
    return qb.getManyAndCount();
  }
}

// ❌ DON'T: Viết createQueryBuilder hoặc raw SQL trực tiếp trong Service/Controller
```

### Transactions & Pessimistic Locking

Bắt buộc dùng `dataSource.transaction()` + `pessimistic_write` cho các nghiệp vụ tài chính & tranh chấp trạng thái:
- **Tạo hợp đồng:** lock `rooms` row → kiểm tra `available/reserved` + chưa có HĐ `active` (BR-02).
- **Thanh lý hợp đồng:** lock `contracts` + `rooms` → ghi `meter_readings` cuối + sinh hóa đơn `settlement` + cập nhật trạng thái.
- **Ghi nhận / xóa thanh toán:** lock `invoices` row → kiểm tra `amount ≤ total - paid` (BR-08) → cập nhật `paid_amount` & `status`.

```typescript
// ✅ DO: Dùng dataSource.transaction với EntityManager
await this.dataSource.transaction(async (manager) => {
  const invoice = await manager.findOne(Invoice, {
    where: { id: invoiceId },
    lock: { mode: 'pessimistic_write' },
  });
  // validate & update bằng cùng manager
});
```

### Money & Snapshot Pattern

```typescript
// ✅ DO: Tiền VNĐ dùng DECIMAL(12,0) + decimalTransformer (không dùng FLOAT/DOUBLE)
@Column({
  name: 'total_amount',
  type: 'decimal',
  precision: 12,
  scale: 0,
  default: 0,
  transformer: decimalTransformer,
})
totalAmount: number;
```

- Khi lập hóa đơn: **snapshot** đơn giá điện/nước/dịch vụ và chỉ số cũ–mới vào `invoice_items`.
- Khi lập hợp đồng: **snapshot** `monthly_rent` (không phụ thuộc `rooms.price` sau này).
- Hóa đơn chỉ được sửa khi `status = 'draft'`; đã phát hành muốn sửa phải **hủy** và lập lại.

### AI Chatbot Guardrails

- **Grounding:** mọi thông tin giá, phòng trống, dịch vụ phải truy vấn realtime từ DB qua tool; không hardcode giá trong prompt.
- **Zero PII leakage:** tool `get_my_latest_invoice` / `get_my_contract` chỉ lấy `userId` từ JWT context (`@CurrentUser()`), **tuyệt đối không** nhận `userId` / `tenantId` / `phone` từ tham số LLM sinh ra.
- **Resilience:** đặt timeout 15s khi gọi LLM; lỗi/timeout trả `CHAT_004` để FE hiển thị fallback + SĐT chủ trọ.
- **Provider abstraction:** mọi lời gọi LLM đi qua interface `LlmProvider` (đổi Gemini ↔ OpenAI chỉ qua `.env`).

### Logging

```typescript
// ✅ DO: Dùng NestJS Logger ở Service, không log mật khẩu / token / số CCCD / API key
private readonly logger = new Logger(InvoiceGeneratorService.name);

async generate(period: string, adminId: number) {
  this.logger.log(`Generating invoices for period=${period} by adminId=${adminId}`);
}
```

---

## 5. Anti-Patterns (DON'T)

| ❌ DON'T | ✅ DO |
|----------|-------|
| Import file nội bộ của feature khác | Export qua NestJS Module DI hoặc dùng `EventEmitter2` |
| Viết business logic trong Controller | Đẩy toàn bộ logic & transaction vào Service |
| Viết `createQueryBuilder` / SQL trong Service | Đóng gói trong Repository |
| Hardcode config, API key LLM, mật khẩu | Đọc qua `ConfigService` từ `.env` |
| Lưu plain password hoặc plain refresh token | `bcrypt` cho password; `sha256` cho refresh/reset token |
| Dùng `FLOAT` / `DOUBLE` cho tiền VNĐ | Dùng `DECIMAL(12,0)` + `decimalTransformer` |
| Đổi `rooms.status = 'occupied'` trực tiếp qua API phòng | Chỉ đổi `occupied` qua luồng tạo / thanh lý hợp đồng |
| Xóa cứng phòng, khách thuê, hợp đồng, hóa đơn | Dùng soft delete (`is_active = false`) hoặc `status = 'cancelled'` |
| Lưu ảnh CCCD / minh chứng thanh toán vào thư mục public | Lưu `UPLOAD_PRIVATE_DIR`, stream qua API có xác thực |
| Join ngược giá hiện tại khi hiển thị hóa đơn cũ | Đọc từ snapshot `invoice_items` |
| Nhận `userId`/`tenantId` từ client hoặc từ LLM tool args | Lấy danh tính từ JWT (`@CurrentUser()`, `@CurrentTenant()`) |
| Bật `synchronize: true` ở production | Dùng TypeORM migrations có đủ `up()` và `down()` |
| Tạo circular dependency giữa `contract` và `billing` | Giữ đồ thị phụ thuộc DAG; dùng `EventEmitter2` cho side-effects |

---

## 6. Git Workflow

### Branch Naming

```
[type]/[feature]-[short-description]

feat/room-search-filter
feat/contract-create-transaction
feat/billing-invoice-generator
feat/chatbot-gemini-tools
fix/payment-overpay-validation
refactor/auth-refresh-rotation
```

### Commit Messages

```
[type]: [description]

feat: add bulk meter readings upsert endpoint
fix: lock room row when creating contract to prevent double booking
refactor: extract VietQR url builder to shared util
test: add unit tests for invoice generator partial month proration
```

### PR / Merge Requirements

- ✅ Không có lỗi TypeScript (`npm run build`) và ESLint (`npm run lint`)
- ✅ Unit tests liên quan pass (`npm test`)
- ✅ Nếu thay đổi schema: có migration reversible (`up` + `down`) và cập nhật `DATABASE.md`
- ✅ Nếu thay đổi endpoint/DTO: cập nhật Swagger decorators và `API_SPEC.md`
- ✅ Không commit `.env`, file upload test, hoặc API key

---

## 7. Testing

| Layer | Target Coverage | Priority Focus | Location |
|-------|-----------------|----------------|----------|
| Services (Use-cases) | 80%+ | Tạo HĐ, sinh hóa đơn, thanh toán, state transitions, chatbot guardrails | `tests/[name].service.spec.ts` |
| Controllers / Guards | 70%+ | RBAC (`Admin`/`Tenant`), ownership check (404), validation DTO | `tests/[name].controller.spec.ts` |
| E2E | Critical flows | Login → tìm phòng → yêu cầu thuê → tạo HĐ → nhập điện nước → hóa đơn → thanh toán → chatbot | `test/*.e2e-spec.ts` |

### Test Structure

```typescript
describe('PaymentService', () => {
  describe('recordPayment', () => {
    it('should mark invoice as paid when full remaining amount is paid', async () => {
      // Arrange
      const dto = { amount: 1765000, method: PaymentMethod.BANK_TRANSFER };

      // Act
      const result = await service.recordPayment(120, dto, adminId);

      // Assert
      expect(result.invoice.status).toBe(InvoiceStatus.PAID);
      expect(result.invoice.paidAmount).toBe(2765000);
    });

    it('should throw PAY_001 when amount exceeds remaining balance', async () => {
      await expect(
        service.recordPayment(120, { amount: 9999999, method: PaymentMethod.CASH }, adminId),
      ).rejects.toMatchObject({ response: { code: ERROR_CODES.PAY_001 } });
    });
  });
});
```

---

## 8. NestJS Decorators & Guards Quick Reference

```typescript
// Public endpoint (bỏ qua global JwtAuthGuard)
@Public()
@Get('rooms')
findPublicRooms(@Query() query: QueryRoomDto) {}

// Optional auth (Chatbot: guest vẫn dùng được, user đăng nhập có thêm context)
@Public()
@UseGuards(OptionalJwtAuthGuard)
@Throttle({ default: { limit: 10, ttl: 60000 } })
@Post('chat/messages')
sendMessage(@CurrentUser() user: JwtUser | null, @Body() dto: SendChatMessageDto) {}

// Tenant self-service (tự resolve tenant từ JWT, không nhận tenantId từ client)
@UseGuards(TenantGuard)
@Get('my/invoices/:id')
findMyInvoice(@CurrentTenant() tenant: Tenant, @Param('id', ParseIntPipe) id: number) {}

// Admin endpoint
@Roles(Role.ADMIN)
@Post('admin/contracts')
createContract(@CurrentUser() admin: JwtUser, @Body() dto: CreateContractDto) {}
```
