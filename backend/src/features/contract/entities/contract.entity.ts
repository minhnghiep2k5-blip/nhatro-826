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
import { ContractStatus } from '../../../shared/enums';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
import { RoomEntity } from '../../room/entities/room.entity';
import { ContractServiceEntity } from './contract-service.entity';
import { ContractTenantEntity } from './contract-tenant.entity';

@Entity('contracts')
export class ContractEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 30, unique: true })
  code: string;

  @Column({ name: 'room_id', type: 'bigint' })
  roomId: number;

  @ManyToOne(() => RoomEntity)
  @JoinColumn({ name: 'room_id' })
  room: RoomEntity;

  @Column({
    name: 'rental_request_id',
    type: 'bigint',
    nullable: true,
    unique: true,
  })
  rentalRequestId: number | null;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({
    name: 'monthly_rent',
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  monthlyRent: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 0,
    default: 0,
    transformer: decimalTransformer,
  })
  deposit: number;

  @Column({
    name: 'deposit_received',
    type: 'decimal',
    precision: 12,
    scale: 0,
    default: 0,
    transformer: decimalTransformer,
  })
  depositReceived: number;

  @Column({ name: 'billing_day', type: 'tinyint', default: 5 })
  billingDay: number;

  @Column({ name: 'payment_due_days', type: 'tinyint', default: 5 })
  paymentDueDays: number;

  @Column({
    name: 'electric_start_reading',
    type: 'int',
    nullable: true,
    default: 0,
  })
  electricStartReading: number | null;

  @Column({ name: 'water_start_reading', type: 'int', default: 0 })
  waterStartReading: number;

  @Column({ type: 'tinyint', default: 1 })
  occupants: number;

  @Column({ type: 'text', nullable: true })
  terms: string | null;

  @Column({ type: 'varchar', length: 20, default: ContractStatus.ACTIVE })
  status: ContractStatus;

  @Column({ name: 'terminated_at', type: 'date', nullable: true })
  terminatedAt: string | null;

  @Column({
    name: 'deposit_refund',
    type: 'decimal',
    precision: 12,
    scale: 0,
    nullable: true,
    transformer: decimalTransformer,
  })
  depositRefund: number | null;

  @Column({ name: 'termination_note', type: 'text', nullable: true })
  terminationNote: string | null;

  @Column({ name: 'parent_contract_id', type: 'bigint', nullable: true })
  parentContractId: number | null;

  @Column({ name: 'created_by', type: 'bigint' })
  createdBy: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  @OneToMany(() => ContractTenantEntity, (ct) => ct.contract, {
    cascade: ['insert'],
  })
  contractTenants: ContractTenantEntity[];

  @OneToMany(() => ContractServiceEntity, (cs) => cs.contract, {
    cascade: ['insert'],
  })
  contractServices: ContractServiceEntity[];
}
