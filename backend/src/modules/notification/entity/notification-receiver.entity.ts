import { User } from "src/modules/user/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";
import { Notification } from "./notification.entity";

@Entity('notification_receiver')
@Unique(['notification', 'receiver'])
export class NotificationReceiver {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Notification, notification => notification.receivers, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'notification_id' })
    notification: Notification;

    @ManyToOne(() => User, user => user.receiveNotifications, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'receiver_id' })
    receiver: User;

    @Column({ default: false })
    isRead: boolean;

    @Column({ type: 'timestamp', nullable: true })
    readAt: Date;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn({ nullable: true })
    updatedAt: Date;
}
