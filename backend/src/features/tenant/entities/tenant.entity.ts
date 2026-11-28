import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Gender } from '../../../shared/enums';

@Entity('tenants')
export class TenantEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'user_id', type: 'bigint', nullable: true, unique: true })
  userId: number | null;

  @Column({ name: 'full_name', type: 'varchar', length: 100 })
  fullName: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  gender: Gender | null;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ name: 'id_card_number', type: 'varchar', length: 20, unique: true })
  idCardNumber: string;

  @Column({ name: 'id_card_issued_date', type: 'date', nullable: true })
  idCardIssuedDate: string | null;

  @Column({
    name: 'id_card_issued_place',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  idCardIssuedPlace: string | null;

  @Column({
    name: 'id_card_front_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  idCardFrontUrl: string | null;

  @Column({
    name: 'id_card_back_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  idCardBackUrl: string | null;

  @Column({
    name: 'permanent_address',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  permanentAddress: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  occupation: string | null;

  @Column({
    name: 'vehicle_plate',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  vehiclePlate: string | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
