import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { ContractTenant } from '../contract/entities/contract-tenant.entity';
import { Tenant } from '../tenant/tenant.entity';

@Entity({ name: 'vehicle' })
export class Vehicle {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'plate_number', length: 20, nullable: true })
  plateNumber: string;

  @Column({ name: 'type', length: 50, nullable: true })
  type: string;

  @Column({ name: 'color', length: 30, nullable: true })
  color: string;

  @ManyToOne(() => Tenant, ct => ct.vehicles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;
}
