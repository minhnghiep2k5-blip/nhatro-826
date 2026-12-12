import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class DashboardService {
  constructor(private readonly dataSource: DataSource) {}

  private async queryRows<T>(sql: string, params?: unknown[]): Promise<T[]> {
    const raw: unknown = await this.dataSource.query(sql, params);
    return raw as T[];
  }

  async getSummary() {
    const currentPeriod = new Date().toISOString().slice(0, 7);

    const [roomRows, revRows, debtRows, expiringRows, reqRows, flaggedRows] =
      await Promise.all([
        this.queryRows<{ status: string; cnt: string | number }>(`
          SELECT status, COUNT(*) AS cnt
          FROM rooms
          WHERE is_active = TRUE
          GROUP BY status
        `),
        this.queryRows<{
          revenue: string | number;
          invoicedAmount: string | number;
        }>(
          `
          SELECT
            COALESCE((SELECT SUM(amount) FROM payments WHERE reversed_at IS NULL AND DATE_FORMAT(paid_at, '%Y-%m') = ?), 0) AS revenue,
            COALESCE((SELECT SUM(total_amount) FROM invoices WHERE period = ? AND status NOT IN ('draft', 'cancelled')), 0) AS invoicedAmount
          `,
          [currentPeriod, currentPeriod],
        ),
        this.queryRows<{
          count: string | number;
          totalRemaining: string | number;
          overdueCount: string | number;
        }>(`
          SELECT
            COUNT(*) AS count,
            COALESCE(SUM(total_amount - paid_amount), 0) AS totalRemaining,
            SUM(CASE WHEN status = 'overdue' THEN 1 ELSE 0 END) AS overdueCount
          FROM invoices
          WHERE status IN ('unpaid', 'partially_paid', 'overdue')
        `),
        this.queryRows<{ cnt: string | number }>(`
          SELECT COUNT(*) AS cnt
          FROM contracts
          WHERE status = 'active' AND end_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        `),
        this.queryRows<{ cnt: string | number }>(`
          SELECT COUNT(*) AS cnt
          FROM rental_requests
          WHERE status IN ('pending', 'scheduled')
        `),
        this.queryRows<{ cnt: string | number }>(`
          SELECT COUNT(*) AS cnt
          FROM chat_messages
          WHERE is_flagged = TRUE
        `),
      ]);

    const statusCounts: Record<string, number> = {
      available: 0,
      reserved: 0,
      occupied: 0,
      maintenance: 0,
    };
    for (const r of roomRows) {
      statusCounts[r.status] = Number(r.cnt);
    }
    const total =
      statusCounts.available +
      statusCounts.reserved +
      statusCounts.occupied +
      statusCounts.maintenance;
    const rentable = Math.max(0, total - statusCounts.maintenance);
    const occupancyRate =
      rentable > 0 ? Number((statusCounts.occupied / rentable).toFixed(2)) : 0;

    return {
      rooms: {
        total,
        available: statusCounts.available,
        reserved: statusCounts.reserved,
        occupied: statusCounts.occupied,
        maintenance: statusCounts.maintenance,
        occupancyRate,
      },
      currentMonth: {
        period: currentPeriod,
        revenue: Number(revRows[0]?.revenue ?? 0),
        invoicedAmount: Number(revRows[0]?.invoicedAmount ?? 0),
      },
      debts: {
        count: Number(debtRows[0]?.count ?? 0),
        totalRemaining: Number(debtRows[0]?.totalRemaining ?? 0),
        overdueCount: Number(debtRows[0]?.overdueCount ?? 0),
      },
      contractsExpiringSoon: Number(expiringRows[0]?.cnt ?? 0),
      pendingRentalRequests: Number(reqRows[0]?.cnt ?? 0),
      flaggedChatMessages: Number(flaggedRows[0]?.cnt ?? 0),
    };
  }

  async getRevenueReport(year: number) {
    const rows = await this.queryRows<{
      month: number | string;
      revenue: string | number;
    }>(
      `
      SELECT MONTH(paid_at) AS month, COALESCE(SUM(amount), 0) AS revenue
      FROM payments
      WHERE reversed_at IS NULL AND YEAR(paid_at) = ?
      GROUP BY MONTH(paid_at)
      ORDER BY month ASC
      `,
      [year],
    );

    const byMonth = new Map(
      rows.map((r) => [Number(r.month), Number(r.revenue)]),
    );
    return Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      period: `${year}-${String(i + 1).padStart(2, '0')}`,
      revenue: byMonth.get(i + 1) ?? 0,
    }));
  }

  async getDebtReport() {
    const rows = await this.queryRows<{
      id: string | number;
      code: string;
      period: string;
      status: string;
      dueDate: string | null;
      roomCode: string;
      roomName: string;
      totalAmount: string | number;
      paidAmount: string | number;
      remainingAmount: string | number;
    }>(`
      SELECT
        i.id, i.code, i.period, i.status, i.due_date AS dueDate,
        i.total_amount AS totalAmount, i.paid_amount AS paidAmount,
        (i.total_amount - i.paid_amount) AS remainingAmount,
        r.code AS roomCode, r.name AS roomName
      FROM invoices i
      INNER JOIN rooms r ON r.id = i.room_id
      WHERE i.status IN ('unpaid', 'partially_paid', 'overdue')
      ORDER BY i.due_date ASC
    `);

    return rows.map((r) => ({
      id: Number(r.id),
      code: String(r.code),
      period: String(r.period),
      status: String(r.status),
      dueDate: r.dueDate,
      roomCode: String(r.roomCode),
      roomName: String(r.roomName),
      totalAmount: Number(r.totalAmount),
      paidAmount: Number(r.paidAmount),
      remainingAmount: Number(r.remainingAmount),
    }));
  }
}
