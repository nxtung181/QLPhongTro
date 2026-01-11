import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';
import { CashFlowCategory, CashFlowType } from './cash-flow.entity';

export class CreateCashFlowDto {
  @IsEnum(CashFlowType)
  type: CashFlowType;

  @IsEnum(CashFlowCategory)
  category: CashFlowCategory;

  @IsInt()
  amount: number;

  @IsDateString()
  flowDate: Date;

  @IsOptional()
  note?: string;

  @IsInt()
  apartmentId: number;
}

export class UpdateCashFlowDto {
  @IsOptional()
  @IsEnum(CashFlowType)
  type?: CashFlowType;

  @IsOptional()
  @IsEnum(CashFlowCategory)
  category?: CashFlowCategory;

  @IsOptional()
  @IsInt()
  amount?: number;

  @IsOptional()
  @IsDateString()
  flowDate?: Date;

  @IsOptional()
  note?: string;

  @IsOptional()
  @IsInt()
  apartmentId: number;
}
