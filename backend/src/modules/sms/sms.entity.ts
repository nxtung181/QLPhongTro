import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('sms_logs')
export class Sms {
    static readonly STATUS_FULLFILLED = 'fulfilled';
    static readonly STATUS_REJECTED = 'rejected';

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ length: 20 })
    to: string;

    @Column('text')
    text: string;

    @Column()
    status: string;

    @Column({ type: 'json', nullable: true })
    providerResponse: any;

    @Column({ type: 'text', nullable: true })
    errorMessage?: string;

    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;
}