import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UtilityPricingMethod, UtilityType } from '../../../shared/enums';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';

@Entity('utility_prices')
export class UtilityPriceEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 20 })
  type: UtilityType;

  @Column({ name: 'pricing_method', type: 'varchar', length: 20 })
  pricingMethod: UtilityPricingMethod;

  @Column({
    name: 'unit_price',
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  unitPrice: number;

  @Column({ name: 'effective_from', type: 'date' })
  effectiveFrom: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  note: string | null;

  @Column({ name: 'created_by', type: 'bigint' })
  createdBy: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
