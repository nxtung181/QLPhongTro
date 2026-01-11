import { IsString, IsOptional, IsUrl, IsNumber, IsArray } from 'class-validator';
import { NotificationType } from './entity/notification.entity';

export class CreateNotificationDto {
    @IsString()
    title: string;

    @IsString()
    content: string;

    @IsString()
    type: NotificationType;

    @IsOptional()
    @IsString()
    @IsUrl()
    url?: string;

    @IsNumber()
    apartmentId: number

    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true })
    userIds?: number[]
}
