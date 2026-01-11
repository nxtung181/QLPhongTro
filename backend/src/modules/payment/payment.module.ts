import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { PaymentService } from './payment.service';
import { PaymentGateway } from './payment.gateway';
import { PaymentController } from './payment.controller';
import { SepayModule } from '../sepay/sepay.module';
import { BillService } from '../bill/bill.service';
import { BillModule } from '../bill/bill.module';
import { Room } from '../room/room.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Payment]),
        TypeOrmModule.forFeature([Room]),
        BillModule,
        AuthModule,
        forwardRef(() => SepayModule)
    ],
    providers: [PaymentService, PaymentGateway],
    controllers: [PaymentController],
    exports: [PaymentService, PaymentGateway],
})
export class PaymentModule { }
