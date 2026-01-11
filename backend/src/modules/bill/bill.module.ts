import { Module } from '@nestjs/common';
import { BillController } from './bill.controller';
import { BillService } from './bill.service';
import { UtilityReadingModule } from '../utility-reading/utilityReading.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bill } from './entities/bill.entity';
import { RoomModule } from '../room/room.module';
import { Room } from '../room/room.entity';
import { BillItem } from './entities/bill-item.entity';
import { UserModule } from '../user/user.module';
import { Apartment } from '../apartment/apartment.entity';
import { ContractModule } from '../contract/contract.module';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationModule } from '../notification/notification.module';
import { MailModule } from '../mail/mail.module';

@Module({
    imports: [
        UserModule,
        UtilityReadingModule,
        ContractModule,
        RoomModule,
        NotificationModule,
        MailModule,
        TypeOrmModule.forFeature([Room, Bill, BillItem, Apartment]),
        ScheduleModule.forRoot()
    ],
    controllers: [BillController],
    providers: [BillService],
    exports: [BillService]
})
export class BillModule { }
