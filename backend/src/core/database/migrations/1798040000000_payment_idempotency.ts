import { MigrationInterface, QueryRunner } from 'typeorm';

export class PaymentIdempotency1798040000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    if (!(await q.hasColumn('payments', 'idempotency_key')))
      await q.query(
        'ALTER TABLE payments ADD idempotency_key VARCHAR(36) NULL',
      );
    if (!(await q.hasColumn('payments', 'request_hash')))
      await q.query('ALTER TABLE payments ADD request_hash CHAR(64) NULL');
    const table = await q.getTable('payments');
    if (
      !table?.indices.some(
        (index) => index.name === 'uq_payments_invoice_idempotency',
      )
    )
      await q.query(
        'CREATE UNIQUE INDEX uq_payments_invoice_idempotency ON payments (invoice_id, idempotency_key)',
      );
  }

  async down(q: QueryRunner): Promise<void> {
    const rows: unknown = await q.query(
      'SELECT id FROM payments WHERE idempotency_key IS NOT NULL LIMIT 1',
    );
    if ((rows as unknown[]).length)
      throw new Error('Rollback blocked: preserve payment retry identities');
    await q.query('DROP INDEX uq_payments_invoice_idempotency ON payments');
    await q.query(
      'ALTER TABLE payments DROP COLUMN request_hash, DROP COLUMN idempotency_key',
    );
  }
}
