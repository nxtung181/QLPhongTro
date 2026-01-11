import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VehicleController } from './vehicle.controller';
import { Vehicle } from './vehicle.entity';
import { VehicleService } from './vehicle.service';
import { Tenant } from '../tenant/tenant.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Tenant, Vehicle]),
    ],
    providers: [VehicleService],
    controllers: [VehicleController],
    exports: [VehicleService]
})
export class VehicleModule { }
