import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateServiceRentalDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  unit: string;

  @IsNotEmpty()
  @IsBoolean()
  isUtilityReading: boolean;

  @IsOptional()
  @IsString()
  note?: string;

  @IsNumber()
  @IsNotEmpty()
  apartmentId: number;
}

export class CreateServiceRoomDto {
  @IsArray()
  @IsInt({ each: true })
  @IsNotEmpty({ each: true })
  roomIds: number[];

  @IsNotEmpty()
  @IsNumber()
  @Min(0, { message: 'Price must be greater or equal 0' })
  price: number;

  @IsDateString()
  @IsOptional()
  startDate: string;

  @IsDateString()
  @IsOptional()
  endDate: string;
}

export class DeleteRoomServiceIds {
  @IsArray()
  @IsInt({ each: true })
  @IsNotEmpty({ each: true })
  roomServiceIds: number[];
}

export class RoomServiceUpdateItemDto {
  @IsOptional()
  @IsNumber()
  roomServiceId?: number;

  @IsNumber()
  @IsNotEmpty()
  serviceId: number;

  @IsNumber()
  @Min(0, { message: 'Price must be greater or equal 0' })
  price: number;
}

export class UpdateRoomServiceArrayDto {
  @IsNumber()
  @IsNotEmpty()
  apartmentId: number;

  @IsNumber()
  @IsNotEmpty()
  roomId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoomServiceUpdateItemDto)
  services: RoomServiceUpdateItemDto[];
}

export class DataRoomServiceFromContract {
  @IsNumber()
  roomId: number;

  @IsArray()
  services: {
    serviceId: number;
    servicePrice: number;
  }[];

  @IsDate()
  startDate: Date;

  @IsDate()
  endDate: Date;
}

export interface ServiceRentalRes {
  statusCode: number;
  message: string;
  data: any;
}

export interface RoomServiceRes {
  roomServiceId: number;
  serviceId: number;
  price: number;
}