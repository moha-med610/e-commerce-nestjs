import { Provider } from 'src/common/enums/provider.enum';
import { Roles } from 'src/common/enums/Roles.enum';
import { Status } from 'src/common/enums/status.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  user_id!: string;

  @Column({ nullable: false, length: 100 })
  user_name!: string;

  @Column({ unique: true, nullable: false })
  user_email!: string;

  @Column({ nullable: true })
  user_password?: string;

  @Column({ nullable: true })
  user_provider_id?: string;

  @Column({ nullable: true })
  user_avatar?: string;

  @Column({ type: 'enum', enum: Roles, default: Roles.CUSTOMERS })
  user_role!: Roles;

  @Column({ type: 'enum', enum: Provider, default: Provider.local })
  provider!: Provider;

  @Column({ type: 'enum', enum: Status, default: Status.active })
  status!: Status;

  @Column({ default: false })
  is_email_verified!: boolean;

  @CreateDateColumn()
  creates_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
