import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contract } from './entities/contract.entity';
import { ContractService } from './services/contract.service';
import { ContractController } from './contract.controller';
import { RoomModule } from '../room/room.module';
import { ServiceModule } from '../rental-service/service.module';
import { ContractTenant } from './entities/contract-tenant.entity';
import { PdfContractService } from './services/pdf-contract.service';
import { RoomService } from '../rental-service/service.entity';
import { UtilityReadingModule } from '../utility-reading/utilityReading.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
    imports: [
        TypeOrmModule.forFeature([Contract, ContractTenant, RoomService]),
        ScheduleModule.forRoot(),
        RoomModule,
        ServiceModule,
        UtilityReadingModule
    ],
    providers: [ContractService, PdfContractService],
    controllers: [ContractController],
    exports: [ContractService]
})
export class ContractModule { }
