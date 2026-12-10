import { MigrationInterface, QueryRunner } from 'typeorm';

export class MonthlyRoomWater1796688000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    // Add an effective tariff without changing old invoice items or tariff history.
    const [admin] = await q.query(
      "SELECT u.id FROM users u JOIN roles r ON r.id=u.role_id WHERE r.name='admin' ORDER BY u.id LIMIT 1",
    );
    if (admin) {
      const rates: { day: string; pricingMethod: string; unitPrice: string }[] =
        await q.query(
          "SELECT DATE_FORMAT(effective_from, '%Y-%m-%d') AS day, pricing_method AS pricingMethod, unit_price AS unitPrice FROM utility_prices WHERE type='water' AND effective_from <= CURRENT_DATE ORDER BY effective_from DESC",
        );
      const current = rates.find((rate) => rate.pricingMethod === 'per_room');
      if (!current || Number(current.unitPrice) !== 15000) {
        const [today] = await q.query(
          "SELECT DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d') AS day",
        );
        const date = new Date(today.day + 'T00:00:00Z');
        const usedDates = new Set(rates.map((rate) => rate.day));
        while (usedDates.has(date.toISOString().slice(0, 10))) {
          date.setUTCDate(date.getUTCDate() - 1);
        }
        await q.query(
          "INSERT INTO utility_prices (type, pricing_method, unit_price, effective_from, note, created_by) VALUES ('water','per_room',15000,?,'Phí nước theo phòng (1796688000000)',?)",
          [date.toISOString().slice(0, 10), admin.id],
        );
      }
    }
    await q.query(`UPDATE knowledge_base SET content=REPLACE(content, 'nước 25.000₫/m³ (mỗi phòng có công tơ riêng)', 'nước 15.000₫/phòng/tháng')
      WHERE title='Cách tính tiền điện, nước và dịch vụ' AND content LIKE '%nước 25.000₫/m³ (mỗi phòng có công tơ riêng)%'`);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(
      "DELETE FROM utility_prices WHERE type='water' AND pricing_method='per_room' AND note='Phí nước theo phòng (1796688000000)'",
    );
  }
}
