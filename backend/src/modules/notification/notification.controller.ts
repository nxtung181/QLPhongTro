import {
    Controller,
    Get,
    Post,
    Patch,
    Param,
    Body,
    ParseIntPipe,
    Req,
    Put,
    HttpStatus,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './notification.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '../role/role.entity';

@Controller('notifications')
export class NotificationController {
    constructor(
        private readonly notificationService: NotificationService,
    ) { }

    @Roles(Role.ROLE_LANDLORD)
    @Post()
    async sendMany(
        @Req() req,
        @Body() body: CreateNotificationDto
    ): Promise<any> {
        const { notification, receivers } = await this.notificationService.sendMany(req.user.id, body);
        if (!notification) {
            return {
                status: HttpStatus.BAD_REQUEST,
                messsage: 'BROADCAST_UNSUCCESSFULLY',
                data: null
            }
        }
        return {
            status: HttpStatus.OK,
            messsage: 'BROADCAST_SUCCESSFULLY',
            data: {
                notification,
                receivers
            }
        }
    }

    @Get('send')
    async getAllBySender(
        @Req() req,
    ): Promise<any> {
        const notifications = await this.notificationService.getAllBySender(req.user.id);
        if (!notifications || notifications.length === 0) {
            return {
                status: HttpStatus.NOT_FOUND,
                messsage: 'NO_NOTIFICATION_YET',
                data: null
            }
        }
        return {
            status: HttpStatus.OK,
            messsage: 'GET_ALL_NOTIFICATIONS',
            data: notifications
        }
    }

    @Get()
    async getAllByReceiver(
        @Req() req
    ): Promise<any> {
        const notifications = await this.notificationService.getAllByReceiver(req.user.id);
        if (!notifications || notifications.length === 0) {
            return {
                status: HttpStatus.NOT_FOUND,
                messsage: 'NO_NOTIFICATION_YET',
                data: null
            }
        }
        return {
            status: HttpStatus.OK,
            messsage: 'GET_ALL_NOTIFICATIONS',
            data: notifications
        }
    }

    @Get('unread-count')
    async countUnread(
        @Req() req
    ): Promise<any> {
        const countUnread = await this.notificationService.countUnread(req.user.id);
        return {
            status: HttpStatus.OK,
            message: 'COUNT_NOTIFICATION',
            data: {
                noticationUnRead: countUnread
            }
        }
    }

    @Put(':id/read')
    async markAsRead(
        @Req() req,
        @Param('id') id: number,
    ): Promise<any> {
        await this.notificationService.markAsRead(id, req.user.id);
        return {
            status: HttpStatus.OK,
            message: "READ_NOTIFICATION",
        }


    }

    @Put('read-all')
    async markAllAsRead(
        @Req() req
    ): Promise<any> {
        await this.notificationService.markAllAsRead(req.user.id);
        return {
            status: HttpStatus.OK,
            message: "READ_ALL_NOTIFICATION",
        }
    }
}
