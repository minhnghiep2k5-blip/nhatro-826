import { MigrationInterface, QueryRunner } from 'typeorm';
export class DepositReversal1797152000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    if (!(await q.hasColumn('financial_events', 'reverses_event_id')))
      await q.query(
        'ALTER TABLE financial_events ADD reverses_event_id BIGINT NULL, ADD UNIQUE KEY uq_financial_reversal(reverses_event_id), ADD CONSTRAINT fk_financial_reversal FOREIGN KEY(reverses_event_id) REFERENCES financial_events(id) ON DELETE RESTRICT',
      );
  }
  async down(q: QueryRunner): Promise<void> {
    const rows: unknown = await q.query(
      'SELECT id FROM financial_events WHERE reverses_event_id IS NOT NULL LIMIT 1',
    );
    if ((rows as unknown[]).length)
      throw new Error('Rollback blocked: preserve deposit reversal journal');
    await q.query(
      'ALTER TABLE financial_events DROP FOREIGN KEY fk_financial_reversal, DROP INDEX uq_financial_reversal, DROP COLUMN reverses_event_id',
    );
  }
}
