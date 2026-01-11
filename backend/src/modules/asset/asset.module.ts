import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetService } from './asset.service';
import { AssetController } from './asset.controller';
import { ApartmentModule } from '../apartment/apartment.module';
import { Asset } from './entities/asset.entity';
import { AssetRoom } from './entities/asset-room.entity';
import { RoomModule } from '../room/room.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Asset, AssetRoom]),
    ApartmentModule,
    RoomModule
  ],
  providers: [AssetService],
  controllers: [AssetController],
})
export class AssetModule {}
