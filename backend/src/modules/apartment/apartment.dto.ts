import { IsNotEmpty, IsNumber, IsOptional, MaxLength } from 'class-validator';

export class CreateApartmentDto {
  @IsNotEmpty({ message: 'Tên căn hộ không được để trống' })
  @MaxLength(100, { message: 'Tên căn hộ không được vượt quá 100 ký tự' })
  name: string;

  @IsNotEmpty({ message: 'Địa chỉ không được để trống' })
  address: string;

  @IsOptional()
  @IsNumber({}, { message: 'Số tầng phải là số' })
  numberOfFloors: number;

  @IsOptional()
  @IsNumber({}, { message: 'Số phòng phải là số' })
  numberOfRooms: number;

  @IsOptional()
  bankName: string;

  @IsOptional()
  bankShortName: string;

  @IsOptional()
  bankAccountNumber: string;

  @IsOptional()
  bankPhone: string;

  @IsOptional()
  isActiveBank: boolean;

  @IsOptional()
  note: string;
}

export interface ApartmentRes {
  statusCode: number;
  message: string;
  data: any;
}

export class BankPaymentDto {
  @IsNotEmpty({ message: 'Tên ngân hàng không được để trống' })
  bankName: string;

  @IsNotEmpty({ message: 'Số tài khoản không được để trống' })
  bankAccountNumber: string;

  @IsNotEmpty({ message: 'Số điện thoại không được để trống' })
  bankPhone: string;

  @IsNotEmpty({ message: 'API Key không được để trống' })
  bankApiKey: string;
}
