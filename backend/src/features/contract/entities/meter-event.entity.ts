import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';

@Entity('meter_events')
export class MeterEventEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'room_id', type: 'bigint' })
  roomId: number;

  @Column({ name: 'contract_id', type: 'bigint', nullable: true })
  contractId: number | null;

  @Column({ name: 'reading_at', type: 'datetime' })
  readingAt: Date;

  @Column({
    name: 'reading_value',
    type: 'decimal',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  readingValue: number;

  @Column({ name: 'event_type', type: 'varchar', length: 20 })
  eventType: string;

  @Column({ name: 'recorded_by', type: 'bigint' })
  recordedBy: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
