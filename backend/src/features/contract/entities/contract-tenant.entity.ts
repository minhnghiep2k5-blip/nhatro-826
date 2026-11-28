import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { ContractEntity } from './contract.entity';

@Entity('contract_tenants')
export class ContractTenantEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'contract_id', type: 'bigint' })
  contractId: number;

  @ManyToOne(() => ContractEntity, (c) => c.contractTenants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'contract_id' })
  contract: ContractEntity;

  @Column({ name: 'tenant_id', type: 'bigint' })
  tenantId: number;

  @ManyToOne(() => TenantEntity)
  @JoinColumn({ name: 'tenant_id' })
  tenant: TenantEntity;

  @Column({ name: 'is_representative', type: 'boolean', default: false })
  isRepresentative: boolean;

  @Column({ name: 'joined_at', type: 'date' })
  joinedAt: string;

  @Column({ name: 'left_at', type: 'date', nullable: true })
  leftAt: string | null;
}
