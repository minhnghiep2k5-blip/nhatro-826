import { MigrationInterface, QueryRunner } from 'typeorm';
export class PaymentReversal1797150000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    if (!(await q.hasColumn('payments', 'reversed_at')))
      await q.query(
        'ALTER TABLE payments ADD reversed_at DATETIME NULL, ADD reversal_reason VARCHAR(500) NULL',
      );
  }
  async down(q: QueryRunner): Promise<void> {
    const rows: unknown = await q.query(
      'SELECT id FROM payments WHERE reversed_at IS NOT NULL LIMIT 1',
    );
    if ((rows as unknown[]).length)
      throw new Error('Rollback blocked: preserve reversed receipts');
    await q.query(
      'ALTER TABLE payments DROP COLUMN reversed_at, DROP COLUMN reversal_reason',
    );
  }
}
