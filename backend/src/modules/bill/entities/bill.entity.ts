import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
    Unique,
} from 'typeorm';
import { BillItem } from './bill-item.entity';
import { Room } from 'src/modules/room/room.entity';
import { User } from 'src/modules/user/user.entity';
import { Payment } from 'src/modules/payment/payment.entity';
import { BillTenant } from './bill-tenant.entity';

@Entity({ name: 'bill' })
@Unique('UQ_bill_room_month_year', ['room', 'month', 'year'])
export class Bill {
    static readonly BILL_STATUS_DRAFT = 'draft';
    static readonly BILL_STATUS_ISSUED = 'issued';
    static readonly BILL_STATUS_PARTIAL = 'partial';
    static readonly BILL_STATUS_PAID = 'paid';
    static readonly BILL_STATUS_OVERDUE = 'overdue';
    static readonly BILL_STATUS_CANCELLED = 'cancelled';

    static readonly BILL_TYPE_ROOM = 'room';
    static readonly BILL_TYPE_PERSONAL = 'personal';

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    type: string;

    @Column({ type: 'int', name: 'total_amount' })
    totalAmount: number;

    @Column({ type: 'int', name: 'paid_amount', default: 0 })
    paidAmount: number;

    @Column()
    status: string;

    @Column({ type: 'date', name: 'due_date', nullable: true })
    dueDate: Date;

    @Column({ type: 'int', nullable: true })
    month: number;

    @Column({ type: 'int', nullable: true })
    year: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @OneToMany(() => BillItem, (item) => item.bill)
    items: BillItem[];

    @OneToMany(() => Payment, payment => payment.bill)
    payments: Payment[];

    @ManyToOne(() => Room, room => room.bills, { nullable: true })
    @JoinColumn({ name: 'room_id' })
    room: Room;

    @OneToMany(() => BillTenant, billTenant => billTenant.bill)
    @JoinColumn({ name: 'tenant_id' })
    billTenants: BillTenant[];

    getRemainingAmount(): number {
        return this.totalAmount - this.paidAmount;
    }
}
