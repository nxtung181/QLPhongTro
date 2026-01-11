import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { StatisticService } from './statistic.service';
import { StatisticController } from './statistic.controller';
import { Room } from '../room/room.entity';
import { Bill } from '../bill/entities/bill.entity';
import { CashFlow } from '../cash-flow/cash-flow.entity';
import { UtilityReading } from '../utility-reading/utilityReading.entity';
import { Contract } from '../contract/entities/contract.entity';
import { BillItem } from '../bill/entities/bill-item.entity';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([Room, Bill, CashFlow, UtilityReading, Contract, BillItem])
  ],
  providers: [StatisticService],
  controllers: [StatisticController],
  exports: [StatisticService]
})
export class StatisticModule { }
