
import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateVehicleDto {

  @IsOptional()  
  @IsString()
  plateNumber: string;

  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  color: string;

  @IsNotEmpty()
  @IsNumber()
  contractTenantId: number;
}

export class UpdateVehicleDto {

  @IsOptional()  
  @IsString()
  plateNumber: string;

  @IsOptional()  
  @IsString()
  type: string;

  @IsOptional()
  @IsString()
  color: string;

  @IsOptional()
  @IsNumber()
  contractTenantId: number;
}

