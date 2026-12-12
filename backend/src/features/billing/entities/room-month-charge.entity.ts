import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
@Entity('room_month_charges')
export class RoomMonthChargeEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' }) id: number;
  @Column({ name: 'room_id', type: 'bigint', nullable: false }) roomId: number;
  @Column({ name: 'period', type: 'char', length: 7, nullable: false })
  period: string;
  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
    nullable: false,
  })
  totalAmount: number;
  @Column({ name: 'status', type: 'varchar', length: 20, nullable: false })
  status: string;
  @Column({ name: 'version', type: 'char', length: 64, nullable: false })
  version: string;
  @Column({ name: 'finalized_at', type: 'datetime', nullable: true })
  finalizedAt: Date | null;
  @Column({ name: 'created_by', type: 'bigint', nullable: false })
  createdBy: number;
}
