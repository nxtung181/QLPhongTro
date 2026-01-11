import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { UtilityReading } from './utilityReading.entity';
import { UtilityReadingService } from './utilityReading.service';
import { UtilityReadingController } from './utilityReading.controller';
import { ServiceModule } from '../rental-service/service.module';
import { RoomService } from '../rental-service/service.entity';
import { Contract } from '../contract/entities/contract.entity';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([UtilityReading, RoomService, Contract]),
    forwardRef(() => ServiceModule),
  ],
  providers: [UtilityReadingService],
  controllers: [UtilityReadingController],
  exports: [UtilityReadingService]
})
export class UtilityReadingModule { }
