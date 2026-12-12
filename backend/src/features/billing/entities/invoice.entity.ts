import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { InvoiceStatus, InvoiceType } from '../../../shared/enums';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
import { ContractEntity } from '../../contract/entities/contract.entity';
import { RoomEntity } from '../../room/entities/room.entity';
import { InvoiceItemEntity } from './invoice-item.entity';
import { PaymentEntity } from './payment.entity';

@Entity('invoices')
export class InvoiceEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 30, unique: true })
  code: string;

  @Column({ name: 'contract_id', type: 'bigint' })
  contractId: number;

  @ManyToOne(() => ContractEntity)
  @JoinColumn({ name: 'contract_id' })
  contract: ContractEntity;

  @Column({ name: 'room_id', type: 'bigint' })
  roomId: number;

  @ManyToOne(() => RoomEntity)
  @JoinColumn({ name: 'room_id' })
  room: RoomEntity;

  @Column({ name: 'meter_reading_id', type: 'bigint', nullable: true })
  meterReadingId: number | null;

  @Column({ type: 'char', length: 7 })
  period: string;

  @Column({ type: 'varchar', length: 20, default: InvoiceType.MONTHLY })
  type: InvoiceType;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 0,
    default: 0,
    transformer: decimalTransformer,
  })
  subtotal: number;

  @Column({
    name: 'discount_amount',
    type: 'decimal',
    precision: 12,
    scale: 0,
    default: 0,
    transformer: decimalTransformer,
  })
  discountAmount: number;

  @Column({
    name: 'total_amount',
    type: 'decimal',
    precision: 12,
    scale: 0,
    default: 0,
    transformer: decimalTransformer,
  })
  totalAmount: number;

  @Column({
    name: 'paid_amount',
    type: 'decimal',
    precision: 12,
    scale: 0,
    default: 0,
    transformer: decimalTransformer,
  })
  paidAmount: number;

  @Column({ type: 'varchar', length: 20, default: InvoiceStatus.DRAFT })
  status: InvoiceStatus;

  @Column({ name: 'issued_at', type: 'datetime', nullable: true })
  issuedAt: Date | null;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate: string | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({
    name: 'cancel_reason',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  cancelReason: string | null;

  @Column({
    name: 'replaces_invoice_id',
    type: 'bigint',
    nullable: true,
    unique: true,
  })
  replacesInvoiceId: number | null;

  @ManyToOne(() => InvoiceEntity, (invoice) => invoice.replacementInvoices)
  @JoinColumn({ name: 'replaces_invoice_id' })
  replacesInvoice: InvoiceEntity | null;

  @OneToMany(() => InvoiceEntity, (invoice) => invoice.replacesInvoice)
  replacementInvoices: InvoiceEntity[];

  @Column({ name: 'created_by', type: 'bigint' })
  createdBy: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  @Column({
    name: 'active_flag',
    type: 'tinyint',
    nullable: true,
    asExpression: "IF(status <> 'cancelled', 1, NULL)",
    generatedType: 'STORED',
    insert: false,
    update: false,
  })
  activeFlag: number | null;

  @OneToMany(() => InvoiceItemEntity, (item) => item.invoice, {
    cascade: ['insert'],
  })
  items: InvoiceItemEntity[];

  @OneToMany(() => PaymentEntity, (payment) => payment.invoice)
  payments: PaymentEntity[];
}
