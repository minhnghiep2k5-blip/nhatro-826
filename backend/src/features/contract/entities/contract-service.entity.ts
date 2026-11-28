import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
import { ContractEntity } from './contract.entity';

@Entity('contract_services')
export class ContractServiceEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'contract_id', type: 'bigint' })
  contractId: number;

  @ManyToOne(() => ContractEntity, (c) => c.contractServices, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'contract_id' })
  contract: ContractEntity;

  @Column({ name: 'service_id', type: 'bigint' })
  serviceId: number;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({
    name: 'unit_price',
    type: 'decimal',
    precision: 12,
    scale: 0,
    nullable: true,
    transformer: decimalTransformer,
  })
  unitPrice: number | null;
}
