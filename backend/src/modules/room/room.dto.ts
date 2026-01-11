import { IsNotEmpty, IsNumber, IsEnum, IsString, IsOptional} from 'class-validator';
import { RoomStatus } from '../room/room.entity';

export class CreateRoomDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  area: number;

  @IsOptional()
  @IsString()
  note: string;

  @IsOptional()
  @IsNumber()
  floor: number;

  @IsNumber()
  @IsOptional()
  maxOccupancy: number;

  @IsOptional()
  @IsEnum(RoomStatus)
  status: RoomStatus;

  @IsNotEmpty()
  @IsNumber()
  apartmentId: number
}

export interface RoomRes {
    statusCode: number,
    message: string,
    data: any
}