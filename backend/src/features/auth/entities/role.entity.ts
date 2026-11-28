import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Role as RoleEnum } from '../../../shared/enums';

@Entity('roles')
export class RoleEntity {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  name: RoleEnum;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string | null;
}
