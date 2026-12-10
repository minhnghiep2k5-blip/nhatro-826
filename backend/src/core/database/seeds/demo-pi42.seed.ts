import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { AppDataSource } from '../data-source';

async function queryRows<T>(sql: string, params?: unknown[]): Promise<T[]> {
  const raw: unknown = await AppDataSource.query(sql, params);
  return raw as T[];
}

async function runDemoPi42Seed(): Promise<void> {
  await AppDataSource.initialize();

  try {
    const [admin] = await queryRows<{ id: number }>(
      `SELECT id FROM users WHERE email = 'admin@nhatro826.vn' LIMIT 1`,
    );
    const [customerRole] = await queryRows<{ id: number }>(
      `SELECT id FROM roles WHERE name = 'customer' LIMIT 1`,
    );
    if (!admin || !customerRole) {
      throw new Error(
        'Hãy chạy `npm run seed:base` trước khi chạy `seed:demo`.',
      );
    }

    const defaultHash = await bcrypt.hash('Customer@826', 10);

    // 1. Seed 20 customer users
    const customerIds: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const email = `khach${i}@nhatro826.vn`;
      const phone = `0988000${String(i).padStart(3, '0')}`;
      await AppDataSource.query(
        `
        INSERT INTO users (role_id, email, phone, password_hash, full_name, is_active)
        VALUES (?, ?, ?, ?, ?, TRUE)
        ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)
        `,
        [customerRole.id, email, phone, defaultHash, `Khách thuê ${i}`],
      );
      const [u] = await queryRows<{ id: number }>(
        `SELECT id FROM users WHERE email = ?`,
        [email],
      );
      customerIds.push(Number(u.id));
    }

    // 2. Seed 10 rooms (all 4 statuses: 3 available, 1 reserved, 5 occupied, 1 maintenance)
    const roomsSpec = [
      [
        'P101',
        'Phòng 101 - Tầng 1 khép kín',
        1,
        18.0,
        1500000,
        1500000,
        2,
        'occupied',
      ],
      [
        'P102',
        'Phòng 102 - Tầng 1 thoáng mát',
        1,
        20.0,
        1700000,
        1700000,
        2,
        'occupied',
      ],
      [
        'P103',
        'Phòng 103 - Có điều hòa',
        1,
        20.0,
        1900000,
        1900000,
        2,
        'available',
      ],
      [
        'P104',
        'Phòng 104 - Gần sân để xe',
        1,
        16.5,
        1300000,
        1300000,
        1,
        'maintenance',
      ],
      [
        'P201',
        'Phòng 201 - Có gác xép & điều hòa',
        2,
        22.5,
        2000000,
        2000000,
        3,
        'available',
      ],
      [
        'P202',
        'Phòng 202 - Ban công rộng',
        2,
        24.0,
        2200000,
        2200000,
        3,
        'occupied',
      ],
      [
        'P203',
        'Phòng 203 - Đầy đủ nội thất',
        2,
        25.0,
        2500000,
        2500000,
        3,
        'occupied',
      ],
      [
        'P204',
        'Phòng 204 - Có gác xép',
        2,
        20.0,
        1800000,
        1800000,
        2,
        'available',
      ],
      [
        'P301',
        'Phòng 301 - Tầng 3 yên tĩnh',
        3,
        22.0,
        2100000,
        2100000,
        2,
        'occupied',
      ],
      [
        'P302',
        'Phòng 302 - Studio cao cấp',
        3,
        28.0,
        2900000,
        2900000,
        3,
        'reserved',
      ],
    ] as const;

    const roomIds: number[] = [];
    for (const [
      code,
      name,
      floor,
      area,
      price,
      deposit,
      maxOcc,
      status,
    ] of roomsSpec) {
      const slug = `${code.toLowerCase()}-nha-tro-826`;
      await AppDataSource.query(
        `
        INSERT INTO rooms (code, name, slug, floor, area, price, deposit, max_occupants, description, status, is_visible, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, TRUE)
        ON DUPLICATE KEY UPDATE status = VALUES(status), price = VALUES(price)
        `,
        [
          code,
          name,
          slug,
          floor,
          area,
          price,
          deposit,
          maxOcc,
          `${name} tại Nhà trọ 826, gần ĐH CNTT&TT Thái Nguyên.`,
          status,
        ],
      );
      const [r] = await queryRows<{ id: number }>(
        `SELECT id FROM rooms WHERE code = ?`,
        [code],
      );
      const roomId = Number(r.id);
      roomIds.push(roomId);

      // Attach WebP room photos (thumbnail + 3 gallery photos)
      const label = `${code} ${name}`.toLowerCase();
      const gallery =
        label.includes('ban công') ||
        label.includes('vip') ||
        label.includes('301')
          ? [
              '/uploads/rooms/room-balcony-bright.webp',
              '/uploads/rooms/room-mezzanine-ac.webp',
              '/uploads/rooms/room-standard-cozy.webp',
            ]
          : label.includes('gác') ||
              label.includes('201') ||
              label.includes('204')
            ? [
                '/uploads/rooms/room-mezzanine-ac.webp',
                '/uploads/rooms/room-balcony-bright.webp',
                '/uploads/rooms/room-standard-cozy.webp',
              ]
            : [
                '/uploads/rooms/room-standard-cozy.webp',
                '/uploads/rooms/room-mezzanine-ac.webp',
                '/uploads/rooms/room-balcony-bright.webp',
              ];
      await AppDataSource.query(
        `UPDATE rooms SET thumbnail_url = ? WHERE id = ?`,
        [gallery[0], roomId],
      );
      const existingImgs = await queryRows<{ cnt: number }>(
        `SELECT COUNT(*) AS cnt FROM room_images WHERE room_id = ?`,
        [roomId],
      );
      if (Number(existingImgs[0]?.cnt ?? 0) === 0) {
        for (let idx = 0; idx < gallery.length; idx++) {
          await AppDataSource.query(
            `INSERT INTO room_images (room_id, image_url, sort_order) VALUES (?, ?, ?)`,
            [roomId, gallery[idx], idx],
          );
        }
      }
    }

    // 3. Seed utility_prices & 4 services
    await AppDataSource.query(
      `
      INSERT INTO utility_prices (type, pricing_method, unit_price, effective_from, note, created_by)
      VALUES
        ('electric', 'per_unit', 3500, '2026-01-01', 'Đơn giá điện 2026', ?),
        ('water', 'per_room', 15000, '2026-01-01', 'Tiền nước theo phòng mỗi tháng', ?)
      ON DUPLICATE KEY UPDATE pricing_method = VALUES(pricing_method), unit_price = VALUES(unit_price), note = VALUES(note)
      `,
      [admin.id, admin.id],
    );

    const services = [
      ['Wifi tốc độ cao', 'per_room', 100000],
      ['Vệ sinh / Rác thải', 'per_person', 20000],
      ['Gửi xe máy', 'per_vehicle', 50000],
      ['Máy giặt chung', 'per_person', 50000],
    ] as const;
    for (const [name, unitType, unitPrice] of services) {
      await AppDataSource.query(
        `
        INSERT INTO services (name, unit_type, unit_price, is_active)
        VALUES (?, ?, ?, TRUE)
        ON DUPLICATE KEY UPDATE pricing_method = VALUES(pricing_method), unit_price = VALUES(unit_price), note = VALUES(note)
        `,
        [name, unitType, unitPrice],
      );
    }

    // 4. Seed 20 tenants
    const tenantIds: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const idCard = `01920000${String(i).padStart(4, '0')}`;
      await AppDataSource.query(
        `
        INSERT INTO tenants (user_id, full_name, phone, email, id_card_number, permanent_address, occupation, is_active)
        VALUES (?, ?, ?, ?, ?, 'Thái Nguyên', 'Sinh viên ICTU', TRUE)
        ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)
        `,
        [
          customerIds[i - 1],
          `Khách thuê ${i}`,
          `0988000${String(i).padStart(3, '0')}`,
          `khach${i}@nhatro826.vn`,
          idCard,
        ],
      );
      const [t] = await queryRows<{ id: number }>(
        `SELECT id FROM tenants WHERE id_card_number = ?`,
        [idCard],
      );
      tenantIds.push(Number(t.id));
    }

    // 5. Seed 20 contracts (5 active for occupied rooms + 15 historical ended/terminated)
    const occupiedRoomIndices = [0, 1, 5, 6, 8]; // P101, P102, P202, P203, P301
    const contractIds: number[] = [];

    for (let i = 0; i < 20; i++) {
      const code = `HD-2026-${String(i + 1).padStart(4, '0')}`;
      const isActive = i < 5;
      const roomId = isActive
        ? roomIds[occupiedRoomIndices[i]]
        : roomIds[i % roomIds.length];
      const status = isActive ? 'active' : i % 3 === 0 ? 'terminated' : 'ended';
      const startDate = isActive ? '2026-09-01' : '2025-09-01';
      const endDate =
        i === 0 ? '2026-12-15' : isActive ? '2027-03-01' : '2026-08-31';

      await AppDataSource.query(
        `
        INSERT INTO contracts (code, room_id, start_date, end_date, monthly_rent, deposit, billing_day, payment_due_days, electric_start_reading, water_start_reading, occupants, status, created_by)
        VALUES (?, ?, ?, ?, 2000000, 2000000, 5, 5, 100, 20, 2, ?, ?)
        ON DUPLICATE KEY UPDATE status = VALUES(status)
        `,
        [code, roomId, startDate, endDate, status, admin.id],
      );
      const [c] = await queryRows<{ id: number }>(
        `SELECT id FROM contracts WHERE code = ?`,
        [code],
      );
      contractIds.push(Number(c.id));

      await AppDataSource.query(
        `
        INSERT IGNORE INTO contract_tenants (contract_id, tenant_id, is_representative, joined_at)
        VALUES (?, ?, TRUE, ?)
        `,
        [c.id, tenantIds[i], startDate],
      );
    }

    // 6. Seed 20 invoices across all statuses (draft/unpaid/partially_paid/paid/overdue)
    const statuses = [
      'paid',
      'paid',
      'unpaid',
      'partially_paid',
      'overdue',
      'draft',
    ] as const;
    for (let i = 0; i < 20; i++) {
      const invCode = `HDN-2026-${String(i + 1).padStart(3, '0')}`;
      const contractId = contractIds[i % 5];
      const roomId = roomIds[occupiedRoomIndices[i % 5]];
      const period = `2026-${String((i % 12) + 1).padStart(2, '0')}`;
      const status = statuses[i % statuses.length];
      const totalAmount = 2350000;
      const paidAmount =
        status === 'paid'
          ? totalAmount
          : status === 'partially_paid'
            ? 1000000
            : 0;

      await AppDataSource.query(
        `
        INSERT IGNORE INTO invoices (code, contract_id, room_id, period, type, subtotal, discount_amount, total_amount, paid_amount, status, due_date, created_by)
        VALUES (?, ?, ?, ?, 'monthly', ?, 0, ?, ?, ?, '2026-12-10', ?)
        `,
        [
          invCode,
          contractId,
          roomId,
          period,
          totalAmount,
          totalAmount,
          paidAmount,
          status,
          admin.id,
        ],
      );
    }

    // 7. Seed 15 knowledge_base entries for AI Chatbot (UC5)
    const kbEntries = [
      [
        'location',
        'Địa chỉ Nhà trọ 826 và khoảng cách đến ĐH CNTT&TT (ICTU)',
        'Nhà trọ 826 nằm tại số 826, phường Phan Đình Phùng, TP. Thái Nguyên, cách trường ĐH CNTT&TT (ICTU) khoảng 3 km (5–8 phút đi xe máy), gần chợ và bến xe buýt.',
        'dia chi, vi tri, gan truong, ictu, dh cntt',
      ],
      [
        'house_rule',
        'Giờ đóng cổng nhà trọ',
        'Nhà trọ 826 đóng cổng lúc 23:00 hằng ngày. Trường hợp về muộn đột xuất cần báo trước cho chủ trọ để hỗ trợ mở cổng.',
        'gio dong cong, gio giac, ve muon',
      ],
      [
        'pricing',
        'Tiền cọc và thời hạn thuê tối thiểu',
        'Tiền đặt cọc bằng 01 tháng tiền phòng (từ 1.300.000₫ – 2.900.000₫ tùy phòng). Thời hạn hợp đồng tối thiểu 06 tháng. Khi hết hạn hợp đồng báo trước 30 ngày sẽ được hoàn đủ cọc.',
        'tien coc, dat coc, thoi han thue, toi thieu may thang',
      ],
      [
        'house_rule',
        'Chỗ để xe máy và chi phí gửi xe',
        'Nhà trọ có sân để xe máy rộng rãi có mái che và camera an ninh 24/7. Phí gửi xe máy là 50.000₫/xe/tháng.',
        'gui xe, cho de xe may, camera, phi gui xe',
      ],
      [
        'procedure',
        'Thủ tục đăng ký thuê phòng',
        'Bước 1: Xem phòng trống trên website và bấm Đăng ký thuê phòng. Bước 2: Chủ trọ liên hệ hẹn xem phòng. Bước 3: Đặt cọc, cung cấp CCCD để lập hợp đồng và đăng ký tạm trú.',
        'thu tuc thue phong, dang ky thue, cccd, tam tru',
      ],
      [
        'pricing',
        'Cách tính tiền điện, nước và dịch vụ',
        'Điện 3.500₫/kWh, nước 15.000₫/phòng/tháng, Wifi 100.000₫/phòng, rác thải 20.000₫/người, gửi xe 50.000₫/xe.',
        'gia dien, gia nuoc, wifi, rac, dich vu',
      ],
      [
        'house_rule',
        'Quy định nuôi thú cưng',
        'Để đảm bảo vệ sinh chung và yên tĩnh cho sinh viên, Nhà trọ 826 không nhận nuôi chó mèo trong phòng.',
        'thu cung, cho meo, nuoi pet',
      ],
      [
        'house_rule',
        'Quy định khách đến chơi và ngủ qua đêm',
        'Khách đến chơi phải gửi xe gọn gàng và ra về trước 22:30. Trường hợp người thân ngủ qua đêm cần báo trước cho chủ trọ để khai báo tạm trú.',
        'khach den choi, ngu qua dem, tam tru',
      ],
      [
        'house_rule',
        'Quy định nấu ăn trong phòng',
        'Các phòng đều được phép nấu ăn bằng bếp từ hoặc bếp điện, hạn chế dùng bếp gas bình lớn để đảm bảo an toàn PCCC.',
        'nau an, bep tu, pccc',
      ],
      [
        'faq',
        'Phương thức thanh toán tiền phòng hằng tháng',
        'Khách thuê có thể thanh toán bằng tiền mặt hoặc chuyển khoản nhanh qua mã VietQR hiển thị ngay trên hóa đơn online.',
        'thanh toan, chuyen khoan, vietqr, tien mat',
      ],
      [
        'faq',
        'Ngày chốt điện nước và hạn đóng tiền',
        'Chủ trọ chốt chỉ số điện vào ngày 05 hằng tháng và gửi hóa đơn online. Hạn thanh toán trong vòng 05 ngày kể từ ngày phát hành hóa đơn.',
        'ngay chot dien nuoc, han dong tien, hoa don',
      ],
      [
        'general',
        'An ninh và phòng cháy chữa cháy tại Nhà trọ 826',
        'Khu trọ lắp đặt hệ thống camera 24/7 ở cổng và hành lang, trang bị bình chữa cháy đầy đủ ở mỗi tầng và khóa cổng vân tay.',
        'an ninh, camera, pccc, khoa van tay',
      ],
      [
        'faq',
        'Có được ở ghép hoặc thêm người ở cùng không?',
        'Mỗi phòng có quy định số người tối đa (1–3 người tùy diện tích). Khi thêm người ở cùng cần báo chủ trọ để bổ sung vào hợp đồng và đăng ký tạm trú.',
        'o ghep, them nguoi, so nguoi toi da',
      ],
      [
        'procedure',
        'Quy trình gia hạn và thanh lý hợp đồng',
        'Trước khi hết hạn 30 ngày, hệ thống sẽ nhắc gia hạn. Khi thanh lý, chủ trọ chốt chỉ số điện cuối, quyết toán và hoàn tiền cọc theo hợp đồng.',
        'gia han, thanh ly, tra phong, hoan coc',
      ],
      [
        'general',
        'Thông tin liên hệ chủ trọ Nhà trọ 826',
        'Liên hệ chủ trọ Nhà trọ 826 qua SĐT/Zalo 0912345678 để đặt lịch xem phòng trực tiếp.',
        'lien he, chu tro, zalo, sdt',
      ],
    ] as const;

    for (const [category, title, content, keywords] of kbEntries) {
      const existing = await queryRows<{ id: number }>(
        `SELECT id FROM knowledge_base WHERE title = ? LIMIT 1`,
        [title],
      );
      if (existing.length === 0) {
        await AppDataSource.query(
          `
          INSERT INTO knowledge_base (category, title, content, keywords, is_active, created_by)
          VALUES (?, ?, ?, ?, TRUE, ?)
          `,
          [category, title, content, keywords, admin.id],
        );
      }
    }

    console.log(
      'Demo PI 4.2 seed completed: 10 rooms, 20 customers, 20 tenants, 20 contracts, 20 invoices, 15 KB entries.',
    );
  } finally {
    await AppDataSource.destroy();
  }
}

runDemoPi42Seed().catch((err) => {
  console.error('Demo seed failed:', err);
  process.exit(1);
});
