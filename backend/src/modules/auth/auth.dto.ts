import {
  IsEmail,
  IsString,
  MaxLength,
  MinLength,
  Matches,
  IsOptional,
  IsNumber,
} from 'class-validator';

export class RegisterDTO {
  @IsEmail({}, { message: 'INVALID_EMAIL' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'PASSWORD_TOO_SHORT' })
  @MaxLength(50, { message: 'PASSWORD_TOO_LONG' })
  @Matches(/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-]).+$/, {
    message: 'PASSWORD_WEAK',
  })
  password: string;
}

export class LoginDTO {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

export class ForgotPasswordRequestDto {
  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;
}

export class VerifyOtpDto {
  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  @IsOptional()
  phone: string;

  @IsString()
  @MinLength(6)
  otp: string;
}

export class ResetPasswordDto {
  @IsString()
  resetToken: string;

  @IsString()
  password: string;
}

export class ResponseDTO {
  status: number;
  message: string;
}

export interface JwtPayload {
  id: number;
  email: string;
  name?: string | null;
  role: string | null;
  permissions: string[] | null;
  iat: number;
  exp: number;
}

export class ChangePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  @MinLength(8)
  newPassword: string;
}
