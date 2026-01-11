import { Module } from '@nestjs/common';
import { UserModule } from './modules/user/user.module';
import { DatabaseModule } from './config/database.config';
import { AuthModule } from './modules/auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationGuard } from './common/guards/authentication.guard';
import { AuthorizationGuard } from './common/guards/authorization.guard';
import { ApartmentModule } from './modules/apartment/apartment.module';
import { RoomModule } from './modules/room/room.module';
import { SepayModule } from './modules/sepay/sepay.module';
import { PaymentModule } from './modules/payment/payment.module';
import { ServiceModule } from './modules/rental-service/service.module';
import { UtilityReadingModule } from './modules/utility-reading/utilityReading.module';
import { ContractModule } from './modules/contract/contract.module';
import { RoleModule } from './modules/role/role.module';
import { BillModule } from './modules/bill/bill.module';
import { MailModule } from './modules/mail/mail.module';
import { VehicleModule } from './modules/vehicle/vehicle.module';
import { TenantModule } from './modules/tenant/tenant.module';
import { GeminiModule } from './modules/gemini/gemini.module';
import { IssueModule } from './modules/issue/issue.module';
import { NotificationModule } from './modules/notification/notification.module';
import { CashFlowModule } from './modules/cash-flow/cash-flow.module';
import { TemplateModule } from './modules/template/template.module';
import { AssetModule } from './modules/asset/asset.module';
import { StatisticModule } from './modules/statistic/statistic.module';

@Module({
  imports: [
    DatabaseModule,
    RoleModule,
    UserModule,
    AuthModule,
    ApartmentModule,
    RoomModule,
    PaymentModule,
    SepayModule,
    ServiceModule,
    UtilityReadingModule,
    ContractModule,
    MailModule,
    // SmsModule,
    BillModule,
    VehicleModule,
    TenantModule,
    GeminiModule,
    IssueModule,
    NotificationModule,
    CashFlowModule,
    TemplateModule,
    AssetModule,
    StatisticModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthenticationGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AuthorizationGuard,
    },
  ],
})
export class AppModule {}
