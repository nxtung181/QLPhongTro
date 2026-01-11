import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  ValidateNested,
} from 'class-validator';

export class CreateAssetDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  description: string;

  @IsNotEmpty()
  apartmentId: number;
}

export class CreateAssetRoomDto {
  @IsNotEmpty()
  assetId: number;

  @IsOptional()
  @IsNumber()
  quantity: number;

  @IsOptional()
  note: string;
}

export class AssignAssetsToRoomDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAssetRoomDto)
  assets: CreateAssetRoomDto[];
}

export class UpdateAssetRoomItemDto {
  @IsNumber()
  id: number;

  @IsOptional()
  @IsNumber()
  quantity?: number;

  @IsOptional()
  note?: string;
}

export class UpdateAssetsInRoomDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateAssetRoomItemDto)
  assets: UpdateAssetRoomItemDto[];
}

export interface AssetRes {
  statusCode: number;
  message: string;
  data: any;
}
