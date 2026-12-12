import { MigrationInterface, QueryRunner } from 'typeorm';
export class RoomMonthWater1797070000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE IF NOT EXISTS room_month_charges (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, room_id BIGINT NOT NULL, period CHAR(7) NOT NULL,
      total_amount DECIMAL(12,0) NOT NULL CHECK(total_amount>=0), status VARCHAR(20) NOT NULL DEFAULT 'finalized',
      version CHAR(64) NOT NULL, finalized_at DATETIME NULL, created_by BIGINT NOT NULL,
      UNIQUE KEY uq_room_month_charge(room_id,period),
      CONSTRAINT fk_month_charge_room FOREIGN KEY(room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
      CONSTRAINT fk_month_charge_actor FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
    await q.query(`CREATE TABLE IF NOT EXISTS room_month_allocations (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, charge_id BIGINT NOT NULL, contract_id BIGINT NOT NULL,
      occupied_days INT NOT NULL CHECK(occupied_days>0), amount DECIMAL(12,0) NOT NULL CHECK(amount>=0),
      segment_start DATE NOT NULL, segment_end DATE NOT NULL, electric_old INT NOT NULL, electric_new INT NOT NULL,
      invoice_item_id BIGINT NULL UNIQUE,
      UNIQUE KEY uq_month_allocation_contract(charge_id,contract_id),
      CONSTRAINT chk_month_allocation_electric CHECK(electric_new>=electric_old AND electric_old>=0),
      CONSTRAINT fk_month_allocation_charge FOREIGN KEY(charge_id) REFERENCES room_month_charges(id) ON DELETE RESTRICT,
      CONSTRAINT fk_month_allocation_contract FOREIGN KEY(contract_id) REFERENCES contracts(id) ON DELETE RESTRICT,
      CONSTRAINT fk_month_allocation_item FOREIGN KEY(invoice_item_id) REFERENCES invoice_items(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  }
  async down(q: QueryRunner): Promise<void> {
    const raw: unknown = await q.query(
      'SELECT id FROM room_month_charges LIMIT 1',
    );
    if ((raw as unknown[]).length)
      throw new Error(
        'Rollback blocked: preserve finalized room-month charges',
      );
    await q.query('DROP TABLE room_month_allocations');
    await q.query('DROP TABLE room_month_charges');
  }
}
