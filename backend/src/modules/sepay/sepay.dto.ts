import { IsString, IsNumber, IsOptional, IsIn, IsDateString } from 'class-validator';

export class WebhookDto {
    @IsString()
    gateway: string;

    @IsDateString()
    transactionDate: string;

    @IsOptional()
    @IsString()
    accountNumber?: string;

    @IsOptional()
    @IsString()
    subAccount?: string;

    @IsString()
    @IsIn(['in', 'out'])
    transferType: 'in' | 'out';

    @IsNumber()
    transferAmount: number;

    @IsNumber()
    accumulated: number;

    @IsOptional()
    @IsString()
    code?: string;

    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsString()
    referenceCode?: string;

    @IsOptional()
    @IsString()
    description?: string;
}
