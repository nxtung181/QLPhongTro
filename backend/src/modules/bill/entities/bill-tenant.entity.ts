import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { Bill } from './bill.entity';
import { User } from 'src/modules/user/user.entity';
import { Tenant } from 'src/modules/tenant/tenant.entity';

@Entity({ name: 'bill_tenant' })
export class BillTenant {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'is_payment_allowed', type: 'boolean', default: false })
    isPaymentAllowed: boolean;

    @ManyToOne(() => Bill, (bill) => bill.billTenants, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'bill_id' })
    bill: Bill;

    @ManyToOne(() => Tenant, (tenant) => tenant.billTenants, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;
}
