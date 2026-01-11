import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entity/notification.entity';
import { AuthModule } from '../auth/auth.module';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { NotificationGateway } from './notification.gateway';
import { UserModule } from '../user/user.module';
import { ApartmentModule } from '../apartment/apartment.module';
import { NotificationReceiver } from './entity/notification-receiver.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Notification, NotificationReceiver]),
        AuthModule,
        UserModule,
        ApartmentModule,
    ],
    providers: [NotificationService, NotificationGateway],
    controllers: [NotificationController],
    exports: [NotificationService, NotificationGateway]
})
export class NotificationModule { }
