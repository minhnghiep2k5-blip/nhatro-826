import { MigrationInterface, QueryRunner } from 'typeorm';
export class InvoiceReplacement1797151000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    if (!(await q.hasColumn('invoices', 'replaces_invoice_id')))
      await q.query(
        'ALTER TABLE invoices ADD replaces_invoice_id BIGINT NULL, ADD UNIQUE KEY uq_invoice_replacement(replaces_invoice_id), ADD CONSTRAINT fk_invoice_replacement FOREIGN KEY(replaces_invoice_id) REFERENCES invoices(id) ON DELETE RESTRICT',
      );
  }
  async down(q: QueryRunner): Promise<void> {
    const rows: unknown = await q.query(
      'SELECT id FROM invoices WHERE replaces_invoice_id IS NOT NULL LIMIT 1',
    );
    if ((rows as unknown[]).length)
      throw new Error('Rollback blocked: preserve invoice replacement history');
    await q.query(
      'ALTER TABLE invoices DROP FOREIGN KEY fk_invoice_replacement, DROP INDEX uq_invoice_replacement, DROP COLUMN replaces_invoice_id',
    );
  }
}
