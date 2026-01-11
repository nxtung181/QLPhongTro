import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  CreateAssetDto,
  CreateAssetRoomDto,
  AssignAssetsToRoomDto,
  UpdateAssetsInRoomDto,
} from './asset.dto';
import { ApartmentService } from '../apartment/apartment.service';
import { Asset } from './entities/asset.entity';
import { AssetRoom } from './entities/asset-room.entity';
import { RoomService } from '../room/room.service';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
    @InjectRepository(AssetRoom)
    private readonly assetRoomRepo: Repository<AssetRoom>,

    private readonly apartmentService: ApartmentService,
    private readonly roomService: RoomService,
  ) {}

  async create(landlordId: number, dto: CreateAssetDto): Promise<Asset> {
    const valid = await this.apartmentService.checkLandlordApartment(
      landlordId,
      dto.apartmentId,
    );
    if (!valid) throw new NotFoundException('APARTMENT_NOT_FOUND');

    const asset = this.assetRepo.create({
      name: dto.name,
      description: dto.description,
      apartment: { id: dto.apartmentId },
    });
    return this.assetRepo.save(asset);
  }

  async findByApartment(
    apartmentId: number,
    landlordId: number,
  ): Promise<Asset[]> {
    const valid = await this.apartmentService.checkLandlordApartment(
      landlordId,
      apartmentId,
    );
    if (!valid) throw new NotFoundException('APARTMENT_NOT_FOUND');

    const assets = await this.assetRepo.find({
      where: { apartment: { id: apartmentId } },
    });
    return assets;
  }

  async update(
    id: number,
    landlordId: number,
    updateData: Partial<Asset>,
  ): Promise<boolean> {
    const asset = await this.assetRepo.findOne({
      where: { id },
      relations: ['apartment'],
    });
    if (!asset) throw new NotFoundException('ASSET_NOT_FOUND');

    const valid = await this.apartmentService.checkLandlordApartment(
      landlordId,
      asset.apartment.id,
    );
    if (!valid) throw new NotFoundException('FORBIDDEN');

    await this.assetRepo.update(id, updateData);

    return true;
  }

  async delete(id: number, landlordId: number): Promise<boolean> {
    const asset = await this.assetRepo.findOne({
      where: { id },
      relations: ['apartment'],
    });
    if (!asset) throw new NotFoundException('ASSET_NOT_FOUND');

    const valid = await this.apartmentService.checkLandlordApartment(
      landlordId,
      asset.apartment.id,
    );
    if (!valid) throw new NotFoundException('FORBIDDEN');

    await this.assetRepo.remove(asset);

    return true;
  }

  async createAssetRoom(
    landlordId: number,
    roomId: number,
    dto: CreateAssetRoomDto,
  ): Promise<AssetRoom> {
    const room = await this.roomService.checkRoomBelongOwner(
      roomId,
      landlordId,
    );
    const assetRoom = this.assetRoomRepo.create({
      room: { id: room.id },
      asset: { id: dto.assetId },
      quantity: dto.quantity ?? 1,
      note: dto.note,
    });
    return await this.assetRoomRepo.save(assetRoom);
  }

  async findAssetByRoom(
    roomId: number,
    landlordId: number,
  ): Promise<AssetRoom[]> {
    const room = await this.roomService.checkRoomBelongOwner(
      roomId,
      landlordId,
    );
    return this.assetRoomRepo.find({
      where: { room: { id: room.id } },
      relations: ['asset'],
    });
  }

  async getAllRoomAssetsByApartmentId(
    landlordId: number,
    apartmentId: number,
  ): Promise<any> {
    const apartment = await this.apartmentService.getAllRoomsByApartmentId(
      apartmentId,
      landlordId,
    );

    if (!apartment.rooms.length)
      return { statusCode: HttpStatus.OK, message: 'SUCCESS', data: [] };

    const roomIds = apartment.rooms.map((r) => r.id);

    const roomAssets = await this.assetRoomRepo.find({
      where: {
        room: { id: In(roomIds) },
      },
      relations: ['room', 'asset'],
    });

    const result = apartment.rooms.map((room) => {
      const assignedAssets = roomAssets
        .filter((rs) => rs.room.id === room.id)
        .map((rs) => ({
          roomAssetId: rs.id,
          assetId: rs.asset.id,
          name: rs.asset.name,
          quantity: rs.quantity,
        }));

      return {
        roomId: room.id,
        roomName: room.name,
        roomAssets: assignedAssets,
      };
    });
    return result
  }

  async updateAssetRoom(
    landlordId: number,
    id: number,
    updateData: Partial<AssetRoom>,
  ): Promise<boolean> {
    const assetRoom = await this.assetRoomRepo.findOne({
      where: { id },
      relations: ['room', 'room.apartment'],
    });

    if (!assetRoom) {
      throw new NotFoundException('ASSET_ROOM_NOT_FOUND');
    }

    const valid = await this.roomService.checkRoomBelongOwner(
      assetRoom.room.id,
      landlordId,
    );
    if (!valid) {
      throw new NotFoundException('FORBIDDEN');
    }

    await this.assetRoomRepo.update(id, updateData);
    return true;
  }
  async deleteAssetRoom(landlordId: number, id: number): Promise<boolean> {
    const assetRoom = await this.assetRoomRepo.findOne({
      where: { id },
      relations: ['room', 'room.apartment'],
    });

    if (!assetRoom) {
      throw new NotFoundException('ASSET_ROOM_NOT_FOUND');
    }

    const valid = await this.roomService.checkRoomBelongOwner(
      assetRoom.room.id,
      landlordId,
    );
    if (!valid) {
      throw new NotFoundException('FORBIDDEN');
    }
    await this.assetRoomRepo.remove(assetRoom);
    return true;
  }

  async assignAssetsToRoom(
    landlordId: number,
    roomId: number,
    dto: AssignAssetsToRoomDto,
  ): Promise<AssetRoom[]> {
    const room = await this.roomService.checkRoomBelongOwner(
      roomId,
      landlordId,
    );

    const assetRooms = dto.assets.map((item) =>
      this.assetRoomRepo.create({
        room: { id: room.id },
        asset: { id: item.assetId },
        quantity: item.quantity ?? 1,
        note: item.note,
      }),
    );

    return await this.assetRoomRepo.save(assetRooms);
  }
  async updateManyAssetRoom(
    landlordId: number,
    roomId: number,
    items: UpdateAssetsInRoomDto,
  ): Promise<boolean> {
    await this.roomService.checkRoomBelongOwner(roomId, landlordId);

    for (const item of items.assets) {
      const assetRoom = await this.assetRoomRepo.findOne({
        where: { id: item.id },
        relations: ['room'],
      });

      if (!assetRoom || assetRoom.room.id !== roomId) {
        throw new NotFoundException('ASSET_ROOM_NOT_FOUND');
      }

      await this.assetRoomRepo.update(item.id, {
        quantity: item.quantity,
        note: item.note,
      });
    }
    return true;
  }
}
