import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';
import { Apartment } from '../apartment/apartment.entity';

export enum IssueStatus {
    PENDING = 'pending',
    INPROGRESS = 'inprogress',
    RESOLVED = 'resolved',
    EXPIRED = 'expired',
    REJECTED = 'rejected',
}

export enum IssueType {
    REQUEST = 'request',
    COMPLAINT = 'complaint',
    FEEDBACK = 'feedback',
}

@Entity('issue')
export class Issue {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 255 })
    title: string;

    @Column('text')
    content: string;

    @Column({ type: 'enum', enum: IssueType, nullable: true })
    type: IssueType;

    @Column({ type: 'enum', enum: IssueStatus, nullable: true })
    status: IssueStatus;

    @Column()
    anonymous: boolean;

    @Column({ name: 'handle_date', nullable: true })
    handleDate: Date;

    @Column('text', { nullable: true })
    response?: string;

    @ManyToOne(() => User, user => user.sentIssues, { nullable: false })
    @JoinColumn({ name: 'sender_id' })
    sender: User;

    @ManyToOne(() => User, user => user.handleIssues, { nullable: true })
    @JoinColumn({ name: 'handler_id' })
    handler?: User;

    @ManyToOne(() => Apartment, apartment => apartment.issues, { nullable: false })
    @JoinColumn({ name: 'apartment_id' })
    apartment: Apartment;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
