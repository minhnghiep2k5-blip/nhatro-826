import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';

@Injectable()
export class MaintenanceJobsService {
  private readonly logger = new Logger(MaintenanceJobsService.name);

  constructor(private readonly dataSource: DataSource) {}

  @Cron('5 0 * * *')
  async markOverdueInvoices(): Promise<void> {
    try {
      await this.dataSource.query(`
        UPDATE invoices
        SET status = 'overdue'
        WHERE status IN ('unpaid', 'partially_paid')
          AND due_date IS NOT NULL
          AND due_date < CURDATE()
      `);
      this.logger.log('Checked and marked overdue invoices');
    } catch (err) {
      this.logger.error('markOverdueInvoices failed', err);
    }
  }

  @Cron('0 8 * * *')
  async checkExpiringContracts(): Promise<void> {
    try {
      const raw: unknown = await this.dataSource.query(`
        SELECT COUNT(*) AS cnt
        FROM contracts
        WHERE status = 'active'
          AND end_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
      `);
      const rows = raw as Array<{ cnt: number | string }>;
      this.logger.log(
        `Expiring contracts within 30 days: ${Number(rows[0]?.cnt ?? 0)}`,
      );
    } catch (err) {
      this.logger.error('checkExpiringContracts failed', err);
    }
  }

  @Cron('0 3 * * 0')
  async cleanupExpiredTokens(): Promise<void> {
    try {
      await this.dataSource.query(`
        DELETE FROM refresh_tokens
        WHERE (is_revoked = TRUE OR expires_at < NOW())
          AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
      `);
      await this.dataSource.query(`
        DELETE FROM password_reset_tokens
        WHERE expires_at < DATE_SUB(NOW(), INTERVAL 30 DAY)
      `);
      this.logger.log('Cleaned up old refresh & password reset tokens');
    } catch (err) {
      this.logger.error('cleanupExpiredTokens failed', err);
    }
  }
}
