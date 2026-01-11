import { IsNotEmpty, IsObject, IsOptional, IsString } from "class-validator";

export class PreviewTemplateDto {
  @IsNotEmpty()
  @IsString()
  prompt: string;
}

export class SaveTemplateDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  content: string; 

  @IsOptional()
  @IsObject()
  fieldConfig?: Record<string, string>;
}

export class UpdateTemplateDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  content: string; 

  @IsOptional()
  @IsObject()
  fieldConfig?: Record<string, string>;
}

export interface TemplateRes {
    statusCode: number,
    message: string,
    data: any
}