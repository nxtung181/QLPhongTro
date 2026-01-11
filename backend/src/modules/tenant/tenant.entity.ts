import { IsEmail, MaxLength, MinLength } from 'class-validator';
import { ContractTenant } from 'src/modules/contract/entities/contract-tenant.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  JoinColumn,
  OneToOne,
  ManyToOne,
} from 'typeorm';
import { Vehicle } from '../vehicle/vehicle.entity';
import { User } from '../user/user.entity';
import { BillTenant } from '../bill/entities/bill-tenant.entity';

@Entity({ name: 'tenant' })
export class Tenant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  @IsEmail()
  email: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ name: 'birth_of_date', type: 'date', nullable: true })
  birthOfDate: Date;

  @Column({ name: 'citizen_id', nullable: true })
  citizenId: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  note: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @OneToMany(() => ContractTenant, (ct) => ct.tenant, {
    cascade: true,
  })
  contractTenants: ContractTenant[];

  @OneToMany(() => Vehicle, (vehicle) => vehicle.tenant)
  vehicles: Vehicle[];

  @ManyToOne(() => User, (u) => u.tenants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => BillTenant, (billTenant) => billTenant.tenant)
  billTenants: BillTenant[];
}
