import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { InvoiceItemType } from '../../../shared/enums';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
import { InvoiceEntity } from './invoice.entity';

@Entity('invoice_items')
export class InvoiceItemEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'invoice_id', type: 'bigint' })
  invoiceId: number;

  @ManyToOne(() => InvoiceEntity, (inv) => inv.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'invoice_id' })
  invoice: InvoiceEntity;

  @Column({ name: 'item_type', type: 'varchar', length: 20 })
  itemType: InvoiceItemType;

  @Column({ name: 'service_id', type: 'bigint', nullable: true })
  serviceId: number | null;

  @Column({ type: 'varchar', length: 255 })
  description: string;

  @Column({ name: 'old_reading', type: 'int', nullable: true })
  oldReading: number | null;

  @Column({ name: 'new_reading', type: 'int', nullable: true })
  newReading: number | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 1,
    transformer: decimalTransformer,
  })
  quantity: number;

  @Column({
    name: 'unit_price',
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  unitPrice: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  amount: number;

  @Column({ name: 'charge_key', type: 'varchar', length: 150, nullable: true })
  chargeKey: string | null;

  @Column({
    name: 'active_charge_key',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  activeChargeKey: string | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;
}
