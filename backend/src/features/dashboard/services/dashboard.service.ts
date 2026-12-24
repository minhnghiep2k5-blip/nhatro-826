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
        this.getDebtReport(),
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
        count: debtRows.length,
        totalRemaining: debtRows.reduce(
          (sum, row) => sum + row.remainingAmount,
          0,
        ),
        overdueCount: debtRows.filter((row) => row.status === 'overdue').length,
        readyCount: debtRows.filter((row) => !row.needsReview).length,
        readyAmount: debtRows
          .filter((row) => !row.needsReview)
          .reduce((sum, row) => sum + row.remainingAmount, 0),
        reviewCount: debtRows.filter((row) => row.needsReview).length,
        reviewAmount: debtRows
          .filter((row) => row.needsReview)
          .reduce((sum, row) => sum + row.remainingAmount, 0),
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
      itemCount: string | number;
      itemTotal: string | number;
      subtotal: string | number;
      discountAmount: string | number;
      receiptTotal: string | number;
    }>(`
      SELECT
        i.id, i.code, i.period, i.status, i.due_date AS dueDate,
        i.total_amount AS totalAmount, i.paid_amount AS paidAmount,
        (i.total_amount - i.paid_amount) AS remainingAmount,
        r.code AS roomCode, r.name AS roomName,
        i.subtotal, i.discount_amount AS discountAmount,
        COALESCE(itemStats.itemCount, 0) AS itemCount,
        COALESCE(itemStats.itemTotal, 0) AS itemTotal,
        COALESCE(receipts.receiptTotal, 0) AS receiptTotal
      FROM invoices i
      INNER JOIN rooms r ON r.id = i.room_id
      LEFT JOIN (
        SELECT invoice_id, COUNT(*) AS itemCount, SUM(amount) AS itemTotal
        FROM invoice_items GROUP BY invoice_id
      ) itemStats ON itemStats.invoice_id = i.id
      LEFT JOIN (
        SELECT invoice_id, SUM(amount) AS receiptTotal FROM payments
        WHERE reversed_at IS NULL GROUP BY invoice_id
      ) receipts ON receipts.invoice_id = i.id
      WHERE i.status IN ('unpaid', 'partially_paid', 'overdue')
      ORDER BY i.due_date ASC
    `);

    return rows.map((r) => {
      const reviewReasons: string[] = [];
      if (Number(r.itemCount) === 0)
        reviewReasons.push('Thiếu chi tiết hóa đơn');
      else if (
        Number(r.itemTotal) !== Number(r.subtotal) ||
        Number(r.itemTotal) - Number(r.discountAmount) !== Number(r.totalAmount)
      )
        reviewReasons.push('Tổng tiền không khớp chi tiết');
      if (Number(r.receiptTotal) !== Number(r.paidAmount))
        reviewReasons.push('Số đã thu không khớp phiếu thu');
      if (Number(r.remainingAmount) <= 0)
        reviewReasons.push('Trạng thái chưa thu không khớp số dư');
      return {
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
        needsReview: reviewReasons.length > 0,
        reviewReasons,
      };
    });
  }
}
