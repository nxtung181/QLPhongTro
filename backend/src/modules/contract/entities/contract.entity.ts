import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, OneToOne, OneToMany, DeleteDateColumn } from 'typeorm';
import { User } from '../../user/user.entity';
import { Room } from '../../room/room.entity';
import { ContractTenant } from './contract-tenant.entity';
import { Service } from 'src/modules/rental-service/service.entity';
import { Template } from '../../template/template.entity';


export enum ContractStatus {
  ACTIVE = "active",
  EXPIRED = "expired",
  RESERVED = "reserved",
}

export enum ContractType {
  FIXED = "fixed",
  AUTO_RENEW = "auto",
}
@Entity({ name: 'contract' })
export class Contract {

  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  @Column({ name: 'rent_period' })
  rentPeriod: number;

  @Column({ name: 'contract_type', nullable: true })
  contractType: string;

  @Column({ type: 'date', name: 'start_date' })
  startDate: string;

  @Column({ type: 'date', name: 'end_date' })
  endDate: string;

  @Column({ name: 'deposit_amount' })
  depositAmount: number;

  @Column({ name: 'rental_price' })
  rentalPrice: number;

  @Column({ type: 'varchar', length: 50, name: 'status' })
  status: string;

  @Column({ type: 'int', name: 'payment_period', default: 1 })
  paymentPeriod: number;

  @Column({ type: 'text', name: 'note', nullable: true })
  note: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamp', name: 'deleted_at' })
  deletedAt: Date;

  @ManyToOne(() => Template, { nullable: true })
  @JoinColumn({ name: 'template_id' })
  template: Template;

  @Column({ type: 'text', name: 'content_snapshot', nullable: true })
  contentSnapshot: string;

  @Column({ type: 'json', name: 'dynamic_data', nullable: true })
  dynamicData: Record<string, any>;
  
  @ManyToOne(() => Room, room => room.contracts)
  @JoinColumn({ name: 'room_id' })
  room: Room;

  @OneToMany(() => ContractTenant, contractTenant => contractTenant.contract)
  contractTenants: ContractTenant[];
}
