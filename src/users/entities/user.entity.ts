import { Column, Entity } from 'typeorm';
import { BaseEntity } from './../../common/config/base.entity';
import { UserRole } from './../../common/enums/user-role.enum';

@Entity('user')
export class UserEntity extends BaseEntity {
  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password?: string;

  @Column({ type: 'varchar', nullable: true })
  photo?: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.ANALYST })
  role: UserRole;
}
