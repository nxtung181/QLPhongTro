import {
  IsString,
  IsOptional,
  IsNumber,
  IsEmail,
  IsNotEmpty,
} from 'class-validator';

export class CreateTenantDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  birthOfDate: string;

  @IsNotEmpty()
  @IsString()
  phone: string;

  @IsOptional()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  citizenId: string;

  @IsOptional()
  @IsString()
  hometown: string;

  @IsOptional()
  @IsString()
  joinedAt: string;

  @IsOptional()
  @IsString()
  status: string;

  @IsNumber()
  roomId: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class MovedTenantReq {
  @IsString()
  leftAt: string
}

export class LinkTenantAccountDto {
  @IsEmail()
  email: string;
}
export interface TenantRes {
    statusCode: number,
    message: string,
    data: any
}