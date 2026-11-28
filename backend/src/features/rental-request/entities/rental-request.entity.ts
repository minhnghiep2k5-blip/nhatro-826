import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RentalRequestStatus } from '../../../shared/enums';
import { UserEntity } from '../../auth/entities/user.entity';
import { RoomEntity } from '../../room/entities/room.entity';

@Entity('rental_requests')
export class RentalRequestEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'user_id', type: 'bigint' })
  userId: number;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ name: 'room_id', type: 'bigint' })
  roomId: number;

  @ManyToOne(() => RoomEntity)
  @JoinColumn({ name: 'room_id' })
  room: RoomEntity;

  @Column({ name: 'full_name', type: 'varchar', length: 100 })
  fullName: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ name: 'expected_move_in_date', type: 'date' })
  expectedMoveInDate: string;

  @Column({ type: 'tinyint' })
  occupants: number;

  @Column({ name: 'lease_months', type: 'tinyint', nullable: true })
  leaseMonths: number | null;

  @Column({ name: 'preferred_viewing_at', type: 'datetime', nullable: true })
  preferredViewingAt: Date | null;

  @Column({ name: 'scheduled_viewing_at', type: 'datetime', nullable: true })
  scheduledViewingAt: Date | null;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: RentalRequestStatus.PENDING,
  })
  status: RentalRequestStatus;

  @Column({
    name: 'reject_reason',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  rejectReason: string | null;

  @Column({ name: 'admin_note', type: 'text', nullable: true })
  adminNote: string | null;

  @Column({ name: 'handled_by', type: 'bigint', nullable: true })
  handledBy: number | null;

  @Column({ name: 'handled_at', type: 'datetime', nullable: true })
  handledAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
