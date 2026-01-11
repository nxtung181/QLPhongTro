import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
} from '@nestjs/common';
import { Room } from './room.entity';
import { RoomService } from './room.service';
import { RoomRes, CreateRoomDto } from './room.dto';

@Controller('rooms')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  // @Roles('landlord')
  create(
    @Req() req,
    @Body() createData: CreateRoomDto,
  ): Promise<RoomRes> {
    const landlordId = req.user.id;
    return this.roomService.create(landlordId, createData);
  }

  @Get('apartment/:apartmentId')
  // @Roles('landlord')
  findRoomsByApartment(@Req() req, @Param('apartmentId') apartmentId: number): Promise<RoomRes> {
    const landlordId = req.user.id;
    return this.roomService.findRoomsByApartment(landlordId, apartmentId);
  }

  @Put(':roomId')
  update(
    @Req() req,
    @Param('roomId') roomId: number,
    @Body() updateData: Partial<Room>,
  ): Promise<RoomRes> {
    const landlordId = req.user.id;
    return this.roomService.update(roomId, landlordId, updateData);
  }

  @Delete(':roomId')
  delete(@Req() req, @Param('roomId') id: number): Promise<RoomRes> {
    const landlordId = req.user.id;
    return this.roomService.delete(id, landlordId);
  }
}
