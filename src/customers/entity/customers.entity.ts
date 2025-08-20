import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Roles } from '../../enums/Roles.enum';

@Entity('Customers')
export class Customers {
  @PrimaryGeneratedColumn()
  customersId: number;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false, unique: true })
  email: string;

  @Column({ nullable: false })
  password: string;

  @Column({ nullable: false, unique: true })
  phoneNumber: string;

  @Column({ nullable: true })
  otp: string;

  @Column({ nullable: true })
  expireOtp: Date;

  @Column({ nullable: true })
  googleId: string;

  @Column({ nullable: true })
  facebookId: string;

  @Column({ nullable: false, default: Roles.CUSTOMERS })
  role: string;

  @Column({ nullable: false, default: false })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // @OneToMany(() => customer, customer.orders);
}
