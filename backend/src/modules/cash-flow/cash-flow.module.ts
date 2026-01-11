import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CashFlow } from './cash-flow.entity';
import { CashFlowService } from './cash-flow.service';
import { CashFlowController } from './cash-flow.controller';
import { ApartmentModule } from '../apartment/apartment.module';

@Module({
  imports: [forwardRef(() => AuthModule), TypeOrmModule.forFeature([CashFlow]), ApartmentModule],
  providers: [CashFlowService],
  controllers: [CashFlowController],
  exports: [CashFlowService],
})
export class CashFlowModule {}
