import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RoomStatus } from '../../../shared/enums';
import { decimalTransformer } from '../../../shared/transformers/decimal.transformer';
import { AmenityEntity } from './amenity.entity';
import { RoomImageEntity } from './room-image.entity';

@Entity('rooms')
export class RoomEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  code: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  slug: string;

  @Column({ type: 'tinyint' })
  floor: number;

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 1,
    transformer: decimalTransformer,
  })
  area: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 0,
    transformer: decimalTransformer,
  })
  price: number;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 0,
    default: 0,
    transformer: decimalTransformer,
  })
  deposit: number;

  @Column({ name: 'max_occupants', type: 'tinyint', default: 2 })
  maxOccupants: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    name: 'thumbnail_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  thumbnailUrl: string | null;

  @Column({ type: 'varchar', length: 20, default: RoomStatus.AVAILABLE })
  status: RoomStatus;

  @Column({ name: 'is_visible', type: 'boolean', default: true })
  isVisible: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'reserved_request_id', type: 'bigint', nullable: true })
  reservedRequestId: number | null;

  @Column({
    name: 'reservation_note',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  reservationNote: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;

  @OneToMany(() => RoomImageEntity, (img) => img.room, { cascade: true })
  images: RoomImageEntity[];

  @ManyToMany(() => AmenityEntity)
  @JoinTable({
    name: 'room_amenities',
    joinColumn: { name: 'room_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'amenity_id', referencedColumnName: 'id' },
  })
  amenities: AmenityEntity[];
}
