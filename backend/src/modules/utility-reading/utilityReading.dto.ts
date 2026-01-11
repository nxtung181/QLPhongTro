import { IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateUtilityReadingDto {
  @IsNotEmpty()
  roomServiceId: number;

  @IsNotEmpty()
  @IsNumber()
  month: number;

  @IsNotEmpty()
  @IsNumber()
  year: number;

  @IsNotEmpty()
  @IsNumber()
  oldIndex: number;

  @IsNotEmpty()
  @IsNumber()
  newIndex: number;

  @IsOptional()
  @IsNumber()
  pricePerUnit: number;
}

export type EditUtilityReading = CreateUtilityReadingDto

export interface UtilityReadingRes {
  statusCode: number;
  message: string;
  data: any;
}
