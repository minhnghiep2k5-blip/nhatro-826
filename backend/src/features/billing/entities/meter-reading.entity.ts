import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RoomEntity } from '../../room/entities/room.entity';

@Entity('meter_readings')
export class MeterReadingEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ name: 'room_id', type: 'bigint' })
  roomId: number;

  @ManyToOne(() => RoomEntity)
  @JoinColumn({ name: 'room_id' })
  room: RoomEntity;

  @Column({ name: 'contract_id', type: 'bigint' })
  contractId: number;

  @Column({ type: 'char', length: 7 })
  period: string;

  @Column({ name: 'electric_old', type: 'int' })
  electricOld: number;

  @Column({ name: 'electric_new', type: 'int' })
  electricNew: number;

  @Column({ name: 'water_old', type: 'int' })
  waterOld: number;

  @Column({ name: 'water_new', type: 'int' })
  waterNew: number;

  @Column({ name: 'reading_date', type: 'date' })
  readingDate: string;

  @Column({ name: 'recorded_by', type: 'bigint' })
  recordedBy: number;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
