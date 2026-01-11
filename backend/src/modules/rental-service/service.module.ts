import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { RoomService, Service } from './service.entity';
import { ServiceRentalController } from './service.controller';
import { ServiceRentalService } from './service.repo';
import { Apartment } from '../apartment/apartment.entity';
import { ApartmentModule } from '../apartment/apartment.module';

@Module({
  imports: [
    forwardRef(() => AuthModule),
    TypeOrmModule.forFeature([Service, RoomService, Apartment]),
    forwardRef(() => ApartmentModule),
  ],
  providers: [ServiceRentalService],
  controllers: [ServiceRentalController],
  exports: [ServiceRentalService]
})
export class ServiceModule { }
