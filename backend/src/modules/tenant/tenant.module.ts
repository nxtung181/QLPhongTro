import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { TenantService } from '../tenant/tenant.service';
import { TenantController } from '../tenant/tenant.controller';
import { Tenant } from './tenant.entity';
import { MailModule } from '../mail/mail.module';
import { RoleModule } from '../role/role.module';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([Tenant]),
    MailModule,
    RoleModule
  ],
  providers: [TenantService],
  controllers: [TenantController],
  exports: [TenantService]
})
export class TenantModule { }
