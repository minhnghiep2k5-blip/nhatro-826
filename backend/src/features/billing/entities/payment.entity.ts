import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { PaymentMethod } from '../../../shared/enums';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
import { InvoiceEntity } from './invoice.entity';

@Entity('payments')
export class PaymentEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'invoice_id', type: 'bigint' })
  invoiceId: number;

  @ManyToOne(() => InvoiceEntity, (inv) => inv.payments)
  @JoinColumn({ name: 'invoice_id' })
  invoice: InvoiceEntity;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  amount: number;

  @Column({ type: 'varchar', length: 20 })
  method: PaymentMethod;

  @Column({ name: 'paid_at', type: 'datetime' })
  paidAt: Date;

  @Column({
    name: 'reference_code',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  referenceCode: string | null;

  @Column({ name: 'proof_url', type: 'varchar', length: 500, nullable: true })
  proofUrl: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  note: string | null;

  @Column({ name: 'recorded_by', type: 'bigint' })
  recordedBy: number;

  @Column({ name: 'reversed_at', type: 'datetime', nullable: true })
  reversedAt: Date | null;

  @Column({
    name: 'reversal_reason',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  reversalReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
