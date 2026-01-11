import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Contract } from './contract.entity';
import { User } from 'src/modules/user/user.entity';
import { Vehicle } from 'src/modules/vehicle/vehicle.entity';
import { Tenant } from 'src/modules/tenant/tenant.entity';

export enum TenantStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  RESERVED = 'reserved',
  MOVED = 'moved',
}

@Entity({ name: 'contract_tenant' })
export class ContractTenant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'boolean', name: 'is_main', nullable: true })
  isMain: boolean;

  @Column({ type: 'date', name: 'joined_at', nullable: true })
  joinedAt: string;

  @Column({ type: 'date', name: 'left_at', nullable: true })
  leftAt: string;

  @Column({
    type: 'enum',
    enum: TenantStatus,
    default: TenantStatus.ACTIVE,
  })
  status: string;

  @ManyToOne(() => Contract, (contract) => contract.contractTenants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'contract_id' })
  contract: Contract;

  @ManyToOne(() => Tenant, tp => tp.contractTenants, {
    onDelete: 'CASCADE' 
  })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;
}
