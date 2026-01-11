import { User } from 'src/modules/user/user.entity';
import { Apartment } from '../apartment/apartment.entity';
import { IsBoolean, IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { IssueStatus, IssueType } from './issue.entity';

export class IssueResponseDto {
  id: number;
  title: string;
  content: string;
  type: string;
  status: string;
  anonymous: boolean;
  sender: User | null;
  handler?: User;
  apartment?: Apartment;
  createdAt: Date;
}

export interface IssueFilterQuery {
  status?: string;
  type?: string;
  anonymous?: boolean;
  keyword?: string;
  handleDate?: string;
  handlerName?: string;
  senderName?: string;
}

export class UpdateIssueRequestDto {
  @IsOptional()
  @IsEnum(IssueType)
  type?: IssueType;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsBoolean()
  anonymous?: boolean;
}

export class UpdateIssueResponseDto {
  @IsOptional()
  @IsEnum(IssueStatus)
  status?: IssueStatus;

  @IsOptional()
  @IsString()
  response?: string;

  @IsOptional()
  @IsDateString()
  handleDate?: string;
}
