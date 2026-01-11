import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
} from 'typeorm';
import { Bill } from './bill.entity';

@Entity({ name: 'bill_item' })
export class BillItem {
    static readonly ITEM_TYPE_RENT = 'rent';
    static readonly ITEM_TYPE_SERVICE = 'service';
    static readonly ITEM_TYPE_REPAIR = 'repair';
    static readonly ITEM_TYPE_FINE = 'fine';
    static readonly ITEM_TYPE_OTHER = 'other';

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    type: string;

    @Column()
    description: string;

    @Column({ type: 'int', name: 'unit_amount' })
    unitAmount: number;

    @Column({ type: 'int' })
    quantity: number;

    @Column({ type: 'int' })
    amount: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @ManyToOne(() => Bill, (bill) => bill.items, {
        onDelete: "CASCADE"
    })
    @JoinColumn({name: 'bill_id'})
    bill: Bill;
}
