import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { AppDataSource } from '../data-source';

async function runBaseSeed(): Promise<void> {
  if (process.env.NODE_ENV === 'production')
    throw new Error(
      'Base seed tạo tài khoản demo; không chạy trong production.',
    );
  await AppDataSource.initialize();

  try {
    // 1. Seed roles
    await AppDataSource.query(`
      INSERT INTO roles (name, description) VALUES
        ('admin', 'Chủ trọ / Quản trị viên Nhà trọ 826'),
        ('customer', 'Khách hàng / Khách thuê phòng')
      ON DUPLICATE KEY UPDATE description = VALUES(description);
    `);

    const rows: unknown = await AppDataSource.query(
      `SELECT id FROM roles WHERE name = 'admin' LIMIT 1;`,
    );
    const adminRole = (rows as Array<{ id: number }>)[0];

    // 2. Seed default admin user
    const adminPasswordHash = await bcrypt.hash('Admin@826', 10);
    await AppDataSource.query(
      `
      INSERT INTO users (role_id, email, phone, password_hash, full_name, is_active)
      VALUES (?, 'admin@nhatro826.vn', '0912345678', ?, 'Chủ trọ 826', TRUE)
      ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);
      `,
      [adminRole.id, adminPasswordHash],
    );

    await AppDataSource.query(
      `INSERT IGNORE INTO utility_prices
         (type, pricing_method, unit_price, effective_from, note, created_by)
       SELECT 'water', 'per_room', 15000, '2026-01-01', 'Tiền nước theo phòng mỗi tháng', id
       FROM users WHERE email = 'admin@nhatro826.vn'`,
    );

    // 3. Seed default amenities
    const amenities = [
      ['Điều hòa', 'wind'],
      ['Nóng lạnh', 'flame'],
      ['Gác xép', 'layers'],
      ['WC riêng', 'bath'],
      ['Ban công', 'sun'],
      ['Tủ lạnh', 'refrigerator'],
      ['Máy giặt', 'shirt'],
      ['Wifi tốc độ cao', 'wifi'],
      ['Chỗ để xe máy', 'bike'],
      ['Camera an ninh', 'shield'],
    ];

    for (const [name, icon] of amenities) {
      await AppDataSource.query(
        `
        INSERT INTO amenities (name, icon, is_active)
        VALUES (?, ?, TRUE)
        ON DUPLICATE KEY UPDATE icon = VALUES(icon);
        `,
        [name, icon],
      );
    }

    // 4. Seed default settings
    const settings = [
      ['house_name', 'Nhà trọ 826', 'Tên khu nhà trọ'],
      [
        'house_address',
        'Số 826, phường Phan Đình Phùng, TP. Thái Nguyên',
        'Địa chỉ nhà trọ',
      ],
      ['owner_phone', '0912345678', 'Số điện thoại chủ trọ'],
      ['owner_zalo', '0912345678', 'Zalo liên hệ chủ trọ'],
      ['gate_close_time', '', 'Chưa xác minh giờ đóng cổng'],
      ['bank_bin', '970422', 'Mã BIN ngân hàng (MB Bank mặc định)'],
      [
        'bank_account_no',
        '0912345678',
        'Số tài khoản nhận chuyển khoản VietQR',
      ],
      ['bank_account_name', 'CHU NHA TRO 826', 'Tên chủ tài khoản VietQR'],
      ['contract_expiring_days', '30', 'Số ngày cảnh báo hợp đồng sắp hết hạn'],
      [
        'chatbot_system_prompt',
        'Bạn là trợ lý tư vấn thuê phòng của Nhà trọ 826 (phường Phan Đình Phùng, TP. Thái Nguyên). Chỉ trả lời dựa trên dữ liệu thực tế từ hệ thống và kho kiến thức. Không tự xác nhận đặt phòng và không tiết lộ thông tin cá nhân của người khác.',
        'System prompt bổ sung cho AI Chatbot',
      ],
    ];

    for (const [key, value, description] of settings) {
      await AppDataSource.query(
        `
        INSERT INTO settings (\`key\`, value, description)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE description = VALUES(description);
        `,
        [key, value, description],
      );
    }

    console.log('Base seed completed successfully.');
  } finally {
    await AppDataSource.destroy();
  }
}

runBaseSeed().catch((err) => {
  console.error('Base seed failed:', err);
  process.exit(1);
});
