import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { RoomServiceUpdateItemDto } from '../rental-service/service.dto';

class TenantDTO {
  @IsString()
  name: string;

  @IsString()
  phone: string;

  @IsString()
  citizenId: string;

  @IsOptional()
  @IsEmail()
  email: string;
}

export class CreateDTO {
  @IsNumber()
  roomId: number;

  @ValidateNested()
  @Type(() => TenantDTO)
  representative: TenantDTO;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceDTO)
  services: ServiceDTO[];

  @IsNumber()
  rentPeriod: number;

  @IsString()
  contractType: string;

  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @IsNumber()
  deposit: number;

  @IsNumber()
  rentalPrice: number;

  @IsOptional()
  @IsString()
  status: string;

  @IsOptional()
  @IsNumber()
  paymentPeriod: number;

  @IsOptional()
  @IsString()
  note: string;

  @IsOptional()
  @IsNumber()
  templateId?: number;

  @IsOptional()
  @IsObject()
  dynamicData?: Record<string, any>;
}

export class UpdateDto {
  @IsNumber()
  roomId: number;

  @IsNumber()
  mainTenantId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoomServiceUpdateItemDto)
  services: RoomServiceUpdateItemDto[];

  @IsNumber()
  rentPeriod: number;

  @IsString()
  contractType: string;

  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @IsNumber()
  deposit: number;

  @IsNumber()
  rentalPrice: number;

  @IsOptional()
  @IsString()
  status: string;

  @IsOptional()
  @IsNumber()
  paymentPeriod: number;

  @IsOptional()
  @IsString()
  note: string;

  @IsOptional()
  @IsObject()
  dynamicData?: Record<string, any>;
}

class ServiceDTO {
  @IsNumber()
  serviceId: number;

  @IsNumber()
  servicePrice: number;

  @IsOptional()
  @IsNumber()
  initialIndex?: number;
}

export class RenewDto {
  @IsNumber()
  roomId: number;

  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @IsNumber()
  depositAmount: number;

  @IsNumber()
  rentalPrice: number;

  @IsOptional()
  @IsString()
  note: string;
}
export interface ContractRes {
  statusCode: number;
  message: string;
  data: any;
}
