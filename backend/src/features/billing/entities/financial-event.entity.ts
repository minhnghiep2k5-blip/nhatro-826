import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
@Entity('financial_events')
export class FinancialEventEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' }) id: number;
  @Column({ name: 'contract_id', type: 'bigint' }) contractId: number;
  @Column({ name: 'invoice_id', type: 'bigint', nullable: true }) invoiceId:
    | number
    | null;
  @Column({ name: 'payment_id', type: 'bigint', nullable: true }) paymentId:
    | number
    | null;
  @Column({ name: 'reverses_event_id', type: 'bigint', nullable: true })
  reversesEventId: number | null;
  @Column({ name: 'event_kind', type: 'varchar', length: 32 })
  eventKind: string;
  @Column({
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  amount: number;
  @Column({
    name: 'balance_before',
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  balanceBefore: number;
  @Column({
    name: 'balance_after',
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  balanceAfter: number;
  @Column({ name: 'idempotency_key', type: 'varchar', length: 64 })
  idempotencyKey: string;
  @Column({ name: 'request_hash', type: 'char', length: 64 })
  requestHash: string;
  @Column({ type: 'varchar', length: 100, nullable: true }) reference:
    | string
    | null;
  @Column({ type: 'varchar', length: 500 }) note: string;
  @Column({ name: 'actor_id', type: 'bigint' }) actorId: number;
  @Column({ name: 'response_json', type: 'json' }) responseJson: Record<
    string,
    unknown
  >;
  @CreateDateColumn({ name: 'created_at', type: 'datetime' }) createdAt: Date;
}
