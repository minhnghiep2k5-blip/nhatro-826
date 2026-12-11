import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { AppDataSource } from '../data-source';
import type { QueryRunner } from 'typeorm';
let runner: QueryRunner;

async function queryRows<T>(sql: string, params?: unknown[]): Promise<T[]> {
  const raw: unknown = await runner.query(sql, params);
  return raw as T[];
}

async function runDemoPi42Seed(): Promise<void> {
  if (
    process.env.NODE_ENV === 'production' ||
    process.env.ALLOW_DEMO_SEED !== 'true'
  )
    throw new Error('Demo seed cần ALLOW_DEMO_SEED=true và CSDL thử rỗng.');
  await AppDataSource.initialize();
  runner = AppDataSource.createQueryRunner();
  await runner.connect();

  try {
    await runner.startTransaction();
    const [existing] = await queryRows<{ n: string }>(`SELECT
      (SELECT COUNT(*) FROM rooms) + (SELECT COUNT(*) FROM tenants) +
      (SELECT COUNT(*) FROM contracts) + (SELECT COUNT(*) FROM invoices) +
      (SELECT COUNT(*) FROM users WHERE email <> 'admin@nhatro826.vn') AS n`);
    if (Number(existing.n) > 0)
      throw new Error('Từ chối seed demo: CSDL đã có dữ liệu nghiệp vụ.');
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
      await runner.query(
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

    const demoAmenities: Record<string, string[]> = {
      P101: ['WC riêng', 'Wifi tốc độ cao'],
      P102: ['WC riêng', 'Wifi tốc độ cao'],
      P103: ['WC riêng', 'Wifi tốc độ cao', 'Điều hòa'],
      P104: ['WC riêng', 'Chỗ để xe máy'],
      P201: ['WC riêng', 'Wifi tốc độ cao', 'Gác xép', 'Điều hòa'],
      P202: ['WC riêng', 'Wifi tốc độ cao', 'Ban công'],
      P203: ['WC riêng', 'Wifi tốc độ cao', 'Điều hòa', 'Nóng lạnh', 'Tủ lạnh'],
      P204: ['WC riêng', 'Wifi tốc độ cao', 'Gác xép'],
      P301: ['WC riêng', 'Wifi tốc độ cao'],
      P302: ['WC riêng', 'Wifi tốc độ cao', 'Điều hòa', 'Nóng lạnh'],
    };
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
      await runner.query(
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
          `${name}. Dữ liệu và ảnh mô phỏng cho đồ án, chưa xác nhận thực địa.`,
          status,
        ],
      );
      const [r] = await queryRows<{ id: number }>(
        `SELECT id FROM rooms WHERE code = ?`,
        [code],
      );
      const roomId = Number(r.id);
      roomIds.push(roomId);
      for (const amenity of demoAmenities[code]) {
        await runner.query(
          `INSERT INTO room_amenities (room_id, amenity_id)
          SELECT ?, id FROM amenities WHERE name = ?`,
          [roomId, amenity],
        );
      }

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
      await runner.query(`UPDATE rooms SET thumbnail_url = ? WHERE id = ?`, [
        gallery[0],
        roomId,
      ]);
      const existingImgs = await queryRows<{ cnt: number }>(
        `SELECT COUNT(*) AS cnt FROM room_images WHERE room_id = ?`,
        [roomId],
      );
      if (Number(existingImgs[0]?.cnt ?? 0) === 0) {
        for (let idx = 0; idx < gallery.length; idx++) {
          await runner.query(
            `INSERT INTO room_images (room_id, image_url, sort_order) VALUES (?, ?, ?)`,
            [roomId, gallery[idx], idx],
          );
        }
      }
    }

    // 3. Seed utility_prices & 4 services
    await runner.query(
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
      await runner.query(
        `
        INSERT INTO services (name, unit_type, unit_price, is_active)
        VALUES (?, ?, ?, TRUE)
        ON DUPLICATE KEY UPDATE unit_type = VALUES(unit_type), unit_price = VALUES(unit_price)
        `,
        [name, unitType, unitPrice],
      );
    }

    // 4. Seed 20 tenants
    const tenantIds: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const idCard = `01920000${String(i).padStart(4, '0')}`;
      await runner.query(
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
      const year = i < 15 ? 2024 : 2025;
      const startDate = isActive ? '2026-08-01' : `${year}-01-01`;
      const endDate = isActive ? '2027-03-01' : `${year}-12-31`;
      const spec = roomsSpec[roomIds.indexOf(roomId)];
      const rent = spec[4];
      const occupants = Math.min(2, spec[6]);

      await runner.query(
        `
        INSERT INTO contracts (code, room_id, start_date, end_date, monthly_rent, deposit, billing_day, payment_due_days, electric_start_reading, water_start_reading, occupants, status, created_by)
        VALUES (?, ?, ?, ?, ?, ?, 5, 5, 120, 0, ?, ?, ?)
        ON DUPLICATE KEY UPDATE status = VALUES(status)
        `,
        [
          code,
          roomId,
          startDate,
          endDate,
          rent,
          rent,
          occupants,
          status,
          admin.id,
        ],
      );
      const [c] = await queryRows<{ id: number }>(
        `SELECT id FROM contracts WHERE code = ?`,
        [code],
      );
      contractIds.push(Number(c.id));
      if (status === 'terminated')
        await runner.query('UPDATE contracts SET terminated_at=? WHERE id=?', [
          endDate,
          c.id,
        ]);
      for (const [name, quantity] of [
        ['Wifi tốc độ cao', 1],
        ['Vệ sinh / Rác thải', occupants],
      ] as const) {
        await runner.query(
          `INSERT INTO contract_services (contract_id, service_id, quantity, unit_price)
          SELECT ?, id, ?, unit_price FROM services WHERE name=?`,
          [c.id, quantity, name],
        );
      }

      await runner.query(
        `
        INSERT IGNORE INTO contract_tenants (contract_id, tenant_id, is_representative, joined_at)
        VALUES (?, ?, TRUE, ?)
        `,
        [c.id, tenantIds[i], startDate],
      );
    }

    // Four full months per active contract, with exact item and payment sums.
    const statuses = [
      'paid',
      'unpaid',
      'partially_paid',
      'overdue',
      'draft',
    ] as const;
    for (let i = 0; i < 20; i++) {
      const index = i % 5,
        month = 8 + Math.floor(i / 5);
      const contractId = contractIds[index],
        roomId = roomIds[occupiedRoomIndices[index]];
      const rent = roomsSpec[occupiedRoomIndices[index]][4];
      const period = `2026-${String(month).padStart(2, '0')}`;
      const nextPeriod =
        month === 12 ? '2027-01' : `2026-${String(month + 1).padStart(2, '0')}`;
      const status = statuses[(i + Math.floor(i / 5)) % statuses.length];
      const total = rent + 140000 + 15000 + 100000 + 40000;
      const paid =
        status === 'paid' ? total : status === 'partially_paid' ? 1500000 : 0;
      const oldReading = 120 + Math.floor(i / 5) * 40;
      const readingDate = `${period}-${month === 9 || month === 11 ? '30' : '31'}`;
      const meter: unknown = await runner.query(
        `INSERT INTO meter_readings
        (room_id, contract_id, period, electric_old, electric_new, water_old, water_new, reading_date, recorded_by)
        VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?)`,
        [
          roomId,
          contractId,
          period,
          oldReading,
          oldReading + 40,
          readingDate,
          admin.id,
        ],
      );
      const invoice: unknown = await runner.query(
        `INSERT INTO invoices
        (code, contract_id, room_id, meter_reading_id, period, type, subtotal, total_amount, paid_amount, status, issued_at, due_date, note, created_by)
        VALUES (?, ?, ?, ?, ?, 'monthly', ?, ?, ?, ?, ?, ?, 'Dữ liệu mô phỏng PI 4.2', ?)`,
        [
          `HDN-2026-${String(i + 1).padStart(3, '0')}`,
          contractId,
          roomId,
          (meter as { insertId: number }).insertId,
          period,
          total,
          total,
          paid,
          status,
          status === 'draft' ? null : `${nextPeriod}-05 08:00:00`,
          `${nextPeriod}-10`,
          admin.id,
        ],
      );
      for (const [
        type,
        description,
        quantity,
        unitPrice,
        amount,
        old,
        next,
      ] of [
        ['rent', 'Tiền phòng', 1, rent, rent, null, null],
        [
          'electric',
          'Điện 40 kWh',
          40,
          3500,
          140000,
          oldReading,
          oldReading + 40,
        ],
        ['water', 'Nước 1 phòng/tháng', 1, 15000, 15000, null, null],
        ['service', 'Wifi tốc độ cao', 1, 100000, 100000, null, null],
        ['service', 'Vệ sinh / Rác thải', 2, 20000, 40000, null, null],
      ] as const) {
        const [service] =
          type === 'service'
            ? await queryRows<{ id: number }>(
                'SELECT id FROM services WHERE name=?',
                [description],
              )
            : [];
        await runner.query(
          `INSERT INTO invoice_items
          (invoice_id, item_type, service_id, description, old_reading, new_reading, quantity, unit_price, amount)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            (invoice as { insertId: number }).insertId,
            type,
            service?.id ?? null,
            description,
            old,
            next,
            quantity,
            unitPrice,
            amount,
          ],
        );
      }
      if (paid > 0)
        await runner.query(
          `INSERT INTO payments
        (invoice_id, amount, method, paid_at, note, recorded_by) VALUES (?, ?, 'cash', ?, 'Thu tiền mô phỏng', ?)`,
          [
            (invoice as { insertId: number }).insertId,
            paid,
            `${nextPeriod}-06 09:00:00`,
            admin.id,
          ],
        );
    }

    // 7. Seed 15 knowledge_base entries for AI Chatbot (UC5)
    const kbEntries = [
      [
        'location',
        'Địa chỉ và khoảng cách đến ICTU',
        'Địa chỉ theo đề tài: Nhà trọ 826, phường Phan Đình Phùng, TP. Thái Nguyên. Khoảng cách đến ICTU chưa xác minh; không cam kết thời gian di chuyển.',
        'dia chi, ictu',
      ],
      [
        'house_rule',
        'Giờ đóng cổng',
        'Giờ đóng cổng chưa được chủ trọ xác nhận. Vui lòng liên hệ trước khi thuê.',
        'gio dong cong',
      ],
      [
        'pricing',
        'Tiền cọc và thời hạn',
        'Ví dụ mô phỏng dùng cọc một tháng; thời hạn và cọc theo từng hợp đồng. Không bắt buộc thuê tối thiểu sáu tháng.',
        'tien coc, thoi han',
      ],
      [
        'house_rule',
        'Chỗ để xe',
        'Tiện ích lấy từ cấu hình từng phòng. Chưa xác minh mái che hoặc camera 24/7. Phí gửi xe lấy từ bảng giá hiện hành.',
        'gui xe, camera',
      ],
      [
        'procedure',
        'Thủ tục đăng ký thuê',
        'Khách đăng nhập và gửi yêu cầu, chủ trọ hẹn xem hoặc duyệt. Duyệt chưa tự lập hợp đồng hoặc chứng minh đã nhận cọc.',
        'dang ky',
      ],
      [
        'pricing',
        'Cách tính điện nước dịch vụ',
        'Nước 15.000 đồng/phòng/tháng, không theo người hoặc công tơ. Điện theo kWh và giá có hiệu lực; chỉ thu dịch vụ đăng ký. Giá khác trong bộ thử là mô phỏng.',
        'dien, nuoc, dich vu',
      ],
      [
        'house_rule',
        'Thú cưng',
        'Chưa xác minh quy định nuôi thú cưng; cần hỏi chủ trọ.',
        'thu cung',
      ],
      [
        'house_rule',
        'Khách đến chơi',
        'Chưa xác minh giờ khách ra về hoặc ngủ qua đêm; cần trao đổi với chủ trọ.',
        'khach, ngu qua dem',
      ],
      [
        'house_rule',
        'Nấu ăn',
        'Chưa có xác nhận loại bếp được phép dùng; không tự khẳng định quy định PCCC của cơ sở.',
        'nau an, pccc',
      ],
      [
        'faq',
        'Phương thức thanh toán',
        'Hỗ trợ tiền mặt/chuyển khoản, chủ trọ ghi nhận sau đối chiếu. Quét VietQR không tự xác nhận thanh toán.',
        'thanh toan, vietqr',
      ],
      [
        'faq',
        'Ngày chốt và hạn trả',
        'Theo cấu hình hợp đồng; ngày 05 và hạn 5 ngày là ví dụ mô phỏng.',
        'ngay chot, han tra',
      ],
      [
        'general',
        'An ninh PCCC',
        'Chưa có chứng cứ khóa vân tay, camera 24/7 hoặc thiết bị PCCC. Cần xác minh thực địa.',
        'an ninh, pccc',
      ],
      [
        'faq',
        'Ở ghép',
        'Không vượt sức chứa phòng; thêm người phải được chủ trọ ghi nhận trong hợp đồng.',
        'o ghep',
      ],
      [
        'procedure',
        'Gia hạn và thanh lý',
        'Cần đối chiếu ngày, điện, công nợ và cọc. Quyết toán và phân bổ nước đổi khách đang theo lộ trình tuần 7; không khẳng định đã hoàn tất chỉ từ trạng thái phòng.',
        'gia han, thanh ly',
      ],
      [
        'general',
        'Liên hệ chủ trọ',
        'Thông tin liên hệ trong bộ thử là mô phỏng, chưa xác nhận số điện thoại chủ trọ thật.',
        'lien he',
      ],
    ] as const;

    for (const [category, title, content, keywords] of kbEntries) {
      const existing = await queryRows<{ id: number }>(
        `SELECT id FROM knowledge_base WHERE title = ? LIMIT 1`,
        [title],
      );
      if (existing.length === 0) {
        await runner.query(
          `
          INSERT INTO knowledge_base (category, title, content, keywords, is_active, created_by)
          VALUES (?, ?, ?, ?, TRUE, ?)
          `,
          [category, title, content, keywords, admin.id],
        );
      }
    }

    await runner.commitTransaction();
    console.log(
      'Demo PI 4.2 seed completed: 10 rooms, 20 customers, 20 tenants, 20 contracts, 20 invoices, 15 KB entries.',
    );
  } catch (error) {
    if (runner.isTransactionActive) await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release();
    await AppDataSource.destroy();
  }
}

runDemoPi42Seed().catch((err) => {
  console.error('Demo seed failed:', err);
  process.exit(1);
});
