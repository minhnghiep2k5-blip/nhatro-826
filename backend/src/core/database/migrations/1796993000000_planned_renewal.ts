import { MigrationInterface, QueryRunner } from 'typeorm';

export class PlannedRenewal1796993000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    const active: unknown = await q.query(
      "SELECT room_id FROM contracts WHERE status='active' GROUP BY room_id HAVING COUNT(*)>1",
    );
    const parents: unknown = await q.query(
      'SELECT parent_contract_id FROM contracts WHERE parent_contract_id IS NOT NULL GROUP BY parent_contract_id HAVING COUNT(*)>1',
    );
    if ((active as unknown[]).length || (parents as unknown[]).length)
      throw new Error(
        'Renewal migration blocked: reconcile duplicate active rooms or successors before retry',
      );
    await q.query(
      'ALTER TABLE contracts MODIFY electric_start_reading INT NULL DEFAULT 0',
    );
    if (!(await q.hasColumn('contracts', 'active_room_id')))
      await q.query(
        "ALTER TABLE contracts ADD active_room_id BIGINT GENERATED ALWAYS AS (IF(status='active',room_id,NULL)) STORED, ADD UNIQUE KEY uq_contract_active_room(active_room_id)",
      );
    const table = await q.getTable('contracts');
    if (!table?.indices.some((i) => i.name === 'uq_contract_successor'))
      await q.query(
        'ALTER TABLE contracts ADD UNIQUE KEY uq_contract_successor(parent_contract_id)',
      );
    await q.query(`CREATE TABLE IF NOT EXISTS meter_events (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      room_id BIGINT NOT NULL, contract_id BIGINT NULL,
      reading_at DATETIME NOT NULL, reading_value DECIMAL(12,2) NOT NULL,
      event_type VARCHAR(20) NOT NULL, recorded_by BIGINT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_meter_event_time(room_id,reading_at),
      KEY ix_meter_event_contract(contract_id,reading_at),
      CONSTRAINT chk_meter_event_value CHECK(reading_value>=0),
      CONSTRAINT fk_meter_event_room FOREIGN KEY(room_id) REFERENCES rooms(id) ON DELETE RESTRICT,
      CONSTRAINT fk_meter_event_contract FOREIGN KEY(contract_id) REFERENCES contracts(id) ON DELETE RESTRICT,
      CONSTRAINT fk_meter_event_actor FOREIGN KEY(recorded_by) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  }
  async down(q: QueryRunner): Promise<void> {
    const rows: unknown = await q.query(
      "SELECT id FROM contracts WHERE status='planned' OR electric_start_reading IS NULL LIMIT 1",
    );
    const events: unknown = await q.query(
      'SELECT id FROM meter_events LIMIT 1',
    );
    if ((rows as unknown[]).length || (events as unknown[]).length)
      throw new Error(
        'Rollback blocked: preserve planned contracts and handover evidence',
      );
    await q.query('DROP TABLE meter_events');
    await q.query(
      'ALTER TABLE contracts DROP INDEX uq_contract_successor, DROP INDEX uq_contract_active_room, DROP COLUMN active_room_id, MODIFY electric_start_reading INT NOT NULL DEFAULT 0',
    );
  }
}
