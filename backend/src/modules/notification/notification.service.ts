import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entity/notification.entity';
import { UserService } from '../user/user.service';
import { CreateNotificationDto } from './notification.dto';
import { NotificationGateway } from './notification.gateway';
import { NotificationReceiver } from './entity/notification-receiver.entity';
import { ApartmentService } from '../apartment/apartment.service';

@Injectable()
export class NotificationService {
    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepo: Repository<Notification>,

        @InjectRepository(NotificationReceiver)
        private readonly notificationReceiverRepo: Repository<NotificationReceiver>,

        private readonly notificationGateway: NotificationGateway,
        private readonly userService: UserService,
        private readonly apartmentService: ApartmentService
    ) { }

    async sendOne(
        receiverId: number,
        senderId: number,
        body: CreateNotificationDto
    ): Promise<Notification> {
        const { title, content, type, url } = body;
        const sender = await this.userService.findOne(senderId);
        const receiver = await this.userService.findOne(receiverId);

        const notification = await this.notificationRepo.save({
            title,
            content,
            type,
            url,
            sender
        });

        await this.notificationReceiverRepo.save({
            notification,
            receiver,
        })
        this.notificationGateway.sendToUser(receiverId, {
            id: notification.id,
            title,
            content,
            type,
            url,
            createdAt: notification.createdAt,
            isRead: false
        });

        return notification;
    }

    async sendMany(
        senderId: number,
        body: CreateNotificationDto
    ): Promise<any> {
        const { title, content, type, url, apartmentId, userIds } = body;

        const sender = await this.userService.findOne(senderId);
        const receivers = await this.userService.getMany(apartmentId, userIds);
        const receiverIds = receivers.map(receiver => receiver.id);

        const notification = await this.notificationRepo.save({
            title,
            content,
            type,
            url,
            sender
        });

        const noticationReceives = receivers.map(receiver => ({
            notification,
            receiver
        }));

        await this.notificationReceiverRepo.insert(noticationReceives);
        this.notificationGateway.sendToManyUsers(receiverIds, {
            id: notification.id,
            title,
            content,
            type,
            url,
            createdAt: notification.createdAt,
            isRead: false
        });

        return {
            notification,
            receivers
        };
    }

    async getAllByReceiver(receiverId: number): Promise<NotificationReceiver[]> {
        return this.notificationReceiverRepo.find({
            where: {
                receiver: { id: receiverId },
            },
            relations: ['notification'],
            order: {
                createdAt: 'DESC',
            },
        });
    }

    async getAllBySender(senderId: number): Promise<Notification[]> {
        return this.notificationRepo.find({
            where: {
                sender: { id: senderId },
            },
            relations: ['receivers', 'receivers.receiver'],
            order: {
                createdAt: 'DESC',
            },
        });
    }

    async markAsRead(id: number, receiverId: number): Promise<boolean> {
        const result = await this.notificationReceiverRepo.update(
            {
                id,
                receiver: { id: receiverId },
                isRead: false
            },
            {
                isRead: true,
                readAt: new Date()
            },
        );

        return (result.affected ?? 0) > 0;
    }

    async markAllAsRead(receiverId: number): Promise<void> {
        await this.notificationReceiverRepo.update(
            {
                receiver: { id: receiverId },
                isRead: false,
            },
            {
                isRead: true,
                readAt: new Date()
            },
        );
    }


    async countUnread(receiverId: number): Promise<number> {
        return this.notificationReceiverRepo.count({
            where: {
                receiver: { id: receiverId },
                isRead: false,
            },
        });
    }
}
