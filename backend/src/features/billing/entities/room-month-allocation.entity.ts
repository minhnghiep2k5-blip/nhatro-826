import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
@Entity('room_month_allocations')
export class RoomMonthAllocationEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' }) id: number;
  @Column({ name: 'charge_id', type: 'bigint', nullable: false })
  chargeId: number;
  @Column({ name: 'contract_id', type: 'bigint', nullable: false })
  contractId: number;
  @Column({ name: 'occupied_days', type: 'int', nullable: false })
  occupiedDays: number;
  @Column({
    name: 'amount',
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
    nullable: false,
  })
  amount: number;
  @Column({ name: 'segment_start', type: 'date', nullable: false })
  segmentStart: string;
  @Column({ name: 'segment_end', type: 'date', nullable: false })
  segmentEnd: string;
  @Column({ name: 'electric_old', type: 'int', nullable: false })
  electricOld: number;
  @Column({ name: 'electric_new', type: 'int', nullable: false })
  electricNew: number;
  @Column({ name: 'invoice_item_id', type: 'bigint', nullable: true })
  invoiceItemId: number | null;
}
