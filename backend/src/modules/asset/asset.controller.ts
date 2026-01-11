import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { AssetService } from './asset.service';
import {
  CreateAssetDto,
  AssetRes,
  CreateAssetRoomDto,
  AssignAssetsToRoomDto,
  UpdateAssetsInRoomDto,
} from './asset.dto';

@Controller('assets')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Post()
  async create(@Req() req, @Body() dto: CreateAssetDto): Promise<AssetRes> {
    const res = await this.assetService.create(req.user.id, dto);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Get('apartment/:apartmentId')
  async findByApartment(
    @Req() req,
    @Param('apartmentId') apartmentId: number,
  ): Promise<AssetRes> {
    const assets = await this.assetService.findByApartment(
      apartmentId,
      req.user.id,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: assets,
    };
  }

  @Put(':id')
  async update(
    @Req() req,
    @Param('id') id: number,
    @Body() updateData,
  ): Promise<AssetRes> {
    const res = await this.assetService.update(id, req.user.id, updateData);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Delete(':id')
  async delete(@Req() req, @Param('id') id: number): Promise<AssetRes> {
    const res = await this.assetService.delete(id, req.user.id);
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Post('room/:roomId')
  async createAssetRoom(
    @Req() req,
    @Param('roomId') roomId: number,
    @Body() dto: CreateAssetRoomDto,
  ): Promise<AssetRes> {
    const res = await this.assetService.createAssetRoom(
      req.user.id,
      roomId,
      dto,
    );
    return {
      statusCode: HttpStatus.CREATED,
      message: 'SUCCESS',
      data: res,
    };
  }
  @Get('room/:roomId')
  async findAssetByRoom(
    @Req() req,
    @Param('roomId') roomId: number,
  ): Promise<AssetRes> {
    const res = await this.assetService.findAssetByRoom(roomId, req.user.id);

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Get('room-asset/apartment/:apartmentId')
  // @Roles('landlord')
  async getAllRoomAssetsByApartmentId(
    @Req() req,
    @Param('apartmentId') apartmentId: number,
  ): Promise<AssetRes> {
    const landlordId = req.user.id;
    const res = await this.assetService.getAllRoomAssetsByApartmentId(
      landlordId,
      apartmentId,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Put('room-asset/:id')
  async updateAssetRoom(
    @Req() req,
    @Param('id') id: number,
    @Body() updateData,
  ): Promise<AssetRes> {
    const res = await this.assetService.updateAssetRoom(
      req.user.id,
      id,
      updateData,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }
  @Delete('room-asset/:id')
  async deleteAssetRoom(
    @Req() req,
    @Param('id') id: number,
  ): Promise<AssetRes> {
    const res = await this.assetService.deleteAssetRoom(req.user.id, id);

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Post('room/:roomId/bulk')
  async assignAssetsToRoom(
    @Req() req,
    @Param('roomId') roomId: number,
    @Body() dto: AssignAssetsToRoomDto,
  ): Promise<AssetRes> {
    const res = await this.assetService.assignAssetsToRoom(
      req.user.id,
      roomId,
      dto,
    );

    return {
      statusCode: HttpStatus.CREATED,
      message: 'SUCCESS',
      data: res,
    };
  }

  @Put('room/:roomId/bulk')
  async updateManyAssetRoom(
    @Req() req,
    @Param('roomId') roomId: number,
    @Body() body: UpdateAssetsInRoomDto,
  ): Promise<AssetRes> {
    const res = await this.assetService.updateManyAssetRoom(
      req.user.id,
      roomId,
      body,
    );

    return {
      statusCode: HttpStatus.OK,
      message: 'SUCCESS',
      data: res,
    };
  }
}
