import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { User } from '../../user/user.entity';
import { NotificationReceiver } from './notification-receiver.entity';

export enum NotificationType {
    INFO = "info",
    SUCCESS = "success",
    WARNING = "warning",
    ERROR = "error",
    PAYMENT = "payment",
}

@Entity('notification')
export class Notification {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Column({ type: 'text' })
    content: string;

    @Column({ type: 'enum', enum: NotificationType, nullable: true })
    type: NotificationType;

    @Column({ type: 'varchar', length: 255, nullable: true })
    url: string

    @ManyToOne(() => NotificationReceiver, receiver => receiver.notification)
    receivers: NotificationReceiver[]

    @ManyToOne(() => User, sender => sender.sendNotifications, { nullable: true, onDelete: 'CASCADE' })
    @JoinColumn({ name: 'sender_id' })
    sender: User;

    @CreateDateColumn()
    createdAt: Date;
}
