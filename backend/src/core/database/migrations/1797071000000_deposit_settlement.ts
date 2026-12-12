import { MigrationInterface, QueryRunner } from 'typeorm';
export class DepositSettlement1797071000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    if (!(await q.hasColumn('contracts', 'deposit_received')))
      await q.query(
        'ALTER TABLE contracts ADD deposit_received DECIMAL(12,0) NOT NULL DEFAULT 0 CHECK(deposit_received>=0)',
      );
    if (!(await q.hasColumn('invoice_items', 'charge_key')))
      await q.query(
        'ALTER TABLE invoice_items ADD charge_key VARCHAR(150) NULL, ADD active_charge_key VARCHAR(150) NULL, ADD UNIQUE KEY uq_active_charge_key(active_charge_key)',
      );
    await q.query(`CREATE TABLE IF NOT EXISTS financial_events (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, contract_id BIGINT NOT NULL, invoice_id BIGINT NULL, payment_id BIGINT NULL UNIQUE,
      event_kind VARCHAR(32) NOT NULL, amount DECIMAL(12,0) NOT NULL CHECK(amount>=0),
      balance_before DECIMAL(12,0) NOT NULL, balance_after DECIMAL(12,0) NOT NULL CHECK(balance_after>=0),
      idempotency_key VARCHAR(64) NOT NULL, request_hash CHAR(64) NOT NULL, reference VARCHAR(100) NULL,
      note VARCHAR(500) NOT NULL, actor_id BIGINT NOT NULL, response_json JSON NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_financial_idempotency(contract_id,idempotency_key),
      CONSTRAINT fk_fin_event_contract FOREIGN KEY(contract_id) REFERENCES contracts(id) ON DELETE RESTRICT,
      CONSTRAINT fk_fin_event_invoice FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT,
      CONSTRAINT fk_fin_event_payment FOREIGN KEY(payment_id) REFERENCES payments(id) ON DELETE RESTRICT,
      CONSTRAINT fk_fin_event_actor FOREIGN KEY(actor_id) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  }
  async down(q: QueryRunner): Promise<void> {
    const events: unknown = await q.query(
      'SELECT id FROM financial_events LIMIT 1',
    );
    const contracts: unknown = await q.query(
      "SELECT id FROM contracts WHERE deposit_received<>0 OR status='closing' LIMIT 1",
    );
    const items: unknown = await q.query(
      'SELECT id FROM invoice_items WHERE charge_key IS NOT NULL LIMIT 1',
    );
    if (
      (events as unknown[]).length ||
      (contracts as unknown[]).length ||
      (items as unknown[]).length
    )
      throw new Error('Rollback blocked: preserve deposit/settlement evidence');
    await q.query('DROP TABLE financial_events');
    await q.query(
      'ALTER TABLE invoice_items DROP INDEX uq_active_charge_key, DROP COLUMN active_charge_key, DROP COLUMN charge_key',
    );
    await q.query('ALTER TABLE contracts DROP COLUMN deposit_received');
  }
}
