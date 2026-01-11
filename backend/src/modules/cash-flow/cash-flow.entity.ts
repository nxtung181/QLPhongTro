import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Apartment } from "../apartment/apartment.entity";

export enum CashFlowType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export enum CashFlowCategory {
  ROOM_RENT = 'ROOM_RENT',
  SERVICE_FEE = 'SERVICE_FEE',
  REPAIR = 'REPAIR',
  SALARY = 'SALARY',
  OTHER = 'OTHER',
}

@Entity({ name: 'cash_flow' })
export class CashFlow {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: CashFlowType,
  })
  type: CashFlowType;

  @Column({
    type: 'enum',
    enum: CashFlowCategory,
  })
  category: CashFlowCategory;

  @Column({ type: 'int' })
  amount: number;

  @Column({ type: 'date' })
  flowDate: Date;

  @Column({ nullable: true })
  note: string;

  @ManyToOne(() => Apartment)
  @JoinColumn({ name: 'apartment_id' })
  apartment: Apartment;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
