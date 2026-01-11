import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToOne } from 'typeorm';
import { Payment } from '../payment/payment.entity';

@Entity('transaction')
export class Transaction {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'sepay_id' })
    sepayId: number;

    @Column()
    gateway: string;

    @Column({ type: 'timestamp', name: 'transaction_date' })
    transactionDate: Date;

    @Column({ name: 'account_number' })
    accountNumber: string;

    @Column({ nullable: true })
    code: string;

    @Column({ type: 'text', nullable: true })
    content: string;

    @Column({ name: 'transfer_type' })
    transferType: string;

    @Column({ name: 'transfer_amount' })
    transferAmount: number;

    @Column({ name: 'sub_account', nullable: true })
    subAccount: string;

    @Column({ name: 'reference_code', nullable: true })
    referenceCode: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp', nullable: true })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
    updatedAt: Date;

    @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
    deletedAt: Date;

    @OneToOne(() => Payment, payment => payment.transaction)
    payment: Payment;
}
