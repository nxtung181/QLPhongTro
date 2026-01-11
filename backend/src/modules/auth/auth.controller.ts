import { Body, Controller, Get, HttpStatus, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ChangePasswordDto,
  ForgotPasswordRequestDto,
  LoginDTO,
  RegisterDTO,
  ResetPasswordDto,
  VerifyOtpDto,
} from './auth.dto';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  async register(@Body() request: RegisterDTO) {
    return this.authService.register(request);
  }

  @Public()
  @Post('login')
  async login(@Body() request: LoginDTO) {
    return this.authService.login(request);
  }

  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body() request: ForgotPasswordRequestDto) {
    await this.authService.forgotPassword(request);
    return {
      statusCode: HttpStatus.OK,
      message: 'Đã gửi OTP thành công',
    };
  }

  @Public()
  @Post('verify-otp')
  async verifyToken(@Body() dto: VerifyOtpDto) {
    const res = await this.authService.verifyOtp(dto);
    return { statusCode: 200, message: 'OTP hợp lệ', resetToken: res };
  }

  @Public()
  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.authService.resetPassword(dto);
    return { statusCode: 200, message: 'Thay đổi mật khẩu thành công' };
  }

  @Post('change-password')
  async changePassword(@Req() req, @Body() dto: ChangePasswordDto) {
    await this.authService.changePassword(req.user.id, dto);
    return {
      statusCode: 200,
      message: 'Đổi mật khẩu thành công',
    };
  }

  @Public()
  @Get("system/status")
  async getStatus() {
    const initialized = await this.authService.isInitialized();
    return {data: {initialized: initialized }};
  }
}
