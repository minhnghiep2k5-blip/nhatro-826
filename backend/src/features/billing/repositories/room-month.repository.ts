import { Injectable } from '@nestjs/common';
import { EntityManager, In, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { ContractEntity } from '../../contract/entities/contract.entity';
import { ContractStatus } from '../../../shared/enums';

export interface Charge {
  id: number;
  roomId: number;
  period: string;
  version: string;
  totalAmount: number;
  status: string;
}
export interface Allocation {
  id: number;
  contractId: number;
  occupiedDays: number;
  amount: number;
  segmentStart: string;
  segmentEnd: string;
  electricOld: number;
  electricNew: number;
  invoiceItemId: number | null;
}
export interface MeterPoint {
  day: string;
  value: number;
}
@Injectable()
export class RoomMonthRepository {
  async rows<T>(m: EntityManager, sql: string, args: unknown[]): Promise<T[]> {
    const raw: unknown = await m.query(sql, args);
    return raw as T[];
  }
  contracts(m: EntityManager, roomId: number, start: string, end: string) {
    return m.find(ContractEntity, {
      where: {
        roomId,
        status: In([
          ContractStatus.ACTIVE,
          ContractStatus.CLOSING,
          ContractStatus.ENDED,
          ContractStatus.TERMINATED,
        ]),
        startDate: LessThanOrEqual(end),
        endDate: MoreThanOrEqual(start),
      },
      order: { id: 'ASC' },
    });
  }
  async isShared(m: EntityManager, roomId: number, start: string, end: string) {
    const rows = await this.rows<{ count: number }>(
      m,
      "SELECT COUNT(*) AS count FROM contracts WHERE room_id=? AND status IN ('active','ended','terminated','closing') AND start_date<=? AND end_date>=? AND (terminated_at IS NULL OR terminated_at>=?)",
      [roomId, end, start, start],
    );
    return Number(rows[0].count) > 1;
  }
  async charge(m: EntityManager, roomId: number, period: string) {
    return (
      await this.rows<Charge>(
        m,
        'SELECT id,room_id AS roomId,period,version,total_amount AS totalAmount,status FROM room_month_charges WHERE room_id=? AND period=?',
        [roomId, period],
      )
    )[0];
  }
  allocations(m: EntityManager, id: number) {
    return this.rows<Allocation>(
      m,
      'SELECT id,contract_id AS contractId,occupied_days AS occupiedDays,amount,segment_start AS segmentStart,segment_end AS segmentEnd,electric_old AS electricOld,electric_new AS electricNew,invoice_item_id AS invoiceItemId FROM room_month_allocations WHERE charge_id=? ORDER BY contract_id',
      [id],
    );
  }
  points(m: EntityManager, roomId: number) {
    return this.rows<MeterPoint>(
      m,
      `SELECT DATE_FORMAT(reading_at,'%Y-%m-%d') AS day,reading_value AS value FROM meter_events WHERE room_id=? UNION ALL SELECT DATE_FORMAT(DATE_ADD(reading_date, INTERVAL 1 DAY),'%Y-%m-%d') AS day,electric_new AS value FROM meter_readings WHERE room_id=?`,
      [roomId, roomId],
    );
  }
  bills(m: EntityManager, roomId: number, period: string) {
    return this.rows<{ id: number }>(
      m,
      "SELECT id FROM invoices WHERE room_id=? AND period=? AND status<>'cancelled'",
      [roomId, period],
    );
  }
  async finalizedAt(m: EntityManager, roomId: number, day: string) {
    return (
      (
        await this.rows<{ id: number }>(
          m,
          "SELECT id FROM room_month_charges WHERE room_id=? AND status='finalized' AND (? BETWEEN CONCAT(period,'-01') AND DATE_ADD(LAST_DAY(CONCAT(period,'-01')),INTERVAL 1 DAY)) LIMIT 1",
          [roomId, day],
        )
      ).length > 0
    );
  }
  async save(
    m: EntityManager,
    roomId: number,
    period: string,
    version: string,
    actor: number,
    allocations: Omit<Allocation, 'id' | 'invoiceItemId'>[],
  ) {
    await m.query(
      "INSERT INTO room_month_charges(room_id,period,total_amount,status,version,finalized_at,created_by) VALUES (?,?,15000,'finalized',?,NOW(),?)",
      [roomId, period, version, actor],
    );
    const charge = await this.charge(m, roomId, period);
    for (const a of allocations)
      await m.query(
        'INSERT INTO room_month_allocations(charge_id,contract_id,occupied_days,amount,segment_start,segment_end,electric_old,electric_new) VALUES (?,?,?,?,?,?,?,?)',
        [
          charge.id,
          a.contractId,
          a.occupiedDays,
          a.amount,
          a.segmentStart,
          a.segmentEnd,
          a.electricOld,
          a.electricNew,
        ],
      );
    return charge;
  }
  async correctHandover(
    m: EntityManager,
    chargeId: number,
    outgoingId: number,
    incomingId: number,
    value: number,
    version: string,
  ) {
    await m.query(
      'UPDATE room_month_allocations SET electric_new=? WHERE id=? AND charge_id=?',
      [value, outgoingId, chargeId],
    );
    await m.query(
      'UPDATE room_month_allocations SET electric_old=? WHERE id=? AND charge_id=?',
      [value, incomingId, chargeId],
    );
    await m.query('UPDATE room_month_charges SET version=? WHERE id=?', [
      version,
      chargeId,
    ]);
  }
  async allocation(
    m: EntityManager,
    roomId: number,
    period: string,
    contractId: number,
  ) {
    const charge = await this.charge(m, roomId, period);
    if (!charge) return null;
    const row = (await this.allocations(m, charge.id)).find(
      (a) => Number(a.contractId) === Number(contractId),
    );
    if (!row) return null;
    if (row.invoiceItemId) {
      const linked = await this.rows<{ status: string }>(
        m,
        'SELECT i.status FROM invoice_items item JOIN invoices i ON i.id=item.invoice_id WHERE item.id=?',
        [row.invoiceItemId],
      );
      if (linked[0]?.status !== 'cancelled') return null;
    }
    return row;
  }
  async releaseInvoice(m: EntityManager, invoiceId: number) {
    await m.query(
      'UPDATE invoice_items SET active_charge_key=NULL WHERE invoice_id=?',
      [invoiceId],
    );
    await m.query(
      'UPDATE room_month_allocations a JOIN invoice_items i ON i.id=a.invoice_item_id SET a.invoice_item_id=NULL WHERE i.invoice_id=?',
      [invoiceId],
    );
  }
  attach(m: EntityManager, id: number, itemId: number) {
    return m.query(
      'UPDATE room_month_allocations SET invoice_item_id=? WHERE id=?',
      [itemId, id],
    );
  }
}
