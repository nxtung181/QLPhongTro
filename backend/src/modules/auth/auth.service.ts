import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  HttpStatus,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';
import { User } from '../user/user.entity';
import { JwtService as Jwt } from '@nestjs/jwt';
import {
  ChangePasswordDto,
  ForgotPasswordRequestDto,
  JwtPayload,
  LoginDTO,
  RegisterDTO,
  ResetPasswordDto,
  VerifyOtpDto,
} from './auth.dto';
import { RoleService } from '../role/role.service';
import { Role } from '../role/role.entity';
import { MailService } from '../mail/mail.service';
import { SmsService } from '../sms/sms.service';
import { InjectRepository } from '@nestjs/typeorm';
import { PasswordResetToken } from './auth.entity';
import { Repository } from 'typeorm';
import { TemplateService } from '../template/template.service';

@Injectable()
export class AuthService {
  constructor(
    private jwt: Jwt,
    private readonly userService: UserService,
    private readonly roleService: RoleService,
    private mailService: MailService,
    private templateService: TemplateService,
    @InjectRepository(PasswordResetToken)
    private readonly tokenRepo: Repository<PasswordResetToken>,
  ) {}

  async register(request: RegisterDTO): Promise<any> {
    const { email, password } = request;

    const role = await this.roleService.findByName(Role.ROLE_LANDLORD);

    const user = await this.userService.create({
      email,
      password: this.hashPassword(password),
      roles: [role],
    });
    setImmediate(() => {
      this.templateService.seedDefaultTemplate(user.id);
    });
    return {
      status: HttpStatus.CREATED,
      message: 'REGISTER_SUCCESS',
    };
  }

  async login(request: LoginDTO): Promise<any> {
    const { email, password } = request;
    const user = await this.userService.findByEmail(email, {
      roles: {
        permissions: true,
      },
    });
    if (!user) {
      throw new UnauthorizedException('INVALID_EMAIL');
    }

    const isPasswordValid = await this.checkPassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('INVALID_PASSWORD');
    }

    const token = await this.generateToken(user);

    const { password: _, ...safeUser } = user;

    return {
      status: HttpStatus.OK,
      message: 'LOGIN_SUCCESS',
      token: token,
      data: {
        user: safeUser,
      },
    };
  }

  async validate(request: any): Promise<void> {
    const authorization = request.headers['authorization'];

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new UnauthorizedException('TOKEN_MISSING');
    }

    const token = authorization.split(' ')[1];

    const decoded: { [key: string]: any } = await this.verifyToken(token);

    request.user = decoded;
  }

  async forgotPassword(dto: ForgotPasswordRequestDto) {
    const { email, phone } = dto;
    if (!email && !phone) {
      throw new BadRequestException('Hãy nhập email hoặc số điện thoại');
    }
    const user = await this.userService.findByEmailOrPhone(
      dto.email,
      dto.phone,
    );
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');

    await this.tokenRepo.delete({ userId: user.id });
    const brand = 'MYAPP';
    const otp = await this.createOtp(user.id);

    // if (phone) {
    //   const res = await this.smsService.sendOtp(phone, brand);

    //   return {
    //     method: 'phone',
    //     reqId: res.reqid,
    //     message: 'Đã gửi OTP qua SMS',
    //   };
    // }

    if (email) {
      await this.mailService.sendTextMail(
        email,
        'Mã OTP đặt lại mật khẩu',
        `Mã OTP của bạn là ${otp}`,
      );
    }
  }

  private checkPassword(password: string, userPassword: string): boolean {
    return bcrypt.compareSync(password, userPassword);
  }

  private hashPassword(password: string): string {
    const salt: string = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(password, salt);
  }

  private generateToken(user: User): Promise<string> {
    return this.jwt.signAsync({
      id: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles.map((role) => role.name),
      permissions: user.roles.flatMap((role) =>
        role.permissions.map((permisson) => permisson.name),
      ),
    });
  }

  async verifyToken(token: string): Promise<JwtPayload> {
    const decoded = await this.jwt.verifyAsync(token);
    if (!decoded || typeof decoded === 'string')
      throw new UnauthorizedException('INVALID_TOKEN');
    return decoded;
  }

  async createOtp(userId: number) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const expiresAt = new Date(Date.now() + 3 * 60 * 1000);

    const token = this.tokenRepo.create({
      userId,
      otp,
      expiresAt,
    });

    await this.tokenRepo.save(token);

    return otp;
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.userService.findByEmailOrPhone(
      dto.email,
      dto.phone,
    );
    if (!user) throw new NotFoundException('Người dùng không tồn tại');

    const token = await this.tokenRepo.findOne({
      where: { userId: user.id, otp: dto.otp },
    });

    if (!token) throw new BadRequestException('OTP không đúng');
    if (token.expiresAt < new Date())
      throw new BadRequestException('OTP đã hết hạn');
    const resetToken = await this.jwt.signAsync(
      {
        userId: user.id,
        action: 'reset_password',
      },
      {
        expiresIn: '5m',
      },
    );

    return resetToken;
  }

  async resetPassword(dto: ResetPasswordDto) {
    const { resetToken, password } = dto;
    let payload;
    try {
      payload = await this.jwt.verifyAsync(resetToken);
    } catch (err) {
      throw new BadRequestException('Reset token không hợp lệ hoặc đã hết hạn');
    }

    if (payload.action !== 'reset_password') {
      throw new BadRequestException('Reset token không hợp lệ');
    }
    const user = await this.userService.findOne(payload.userId);
    if (!user) throw new NotFoundException('Người dùng không tồn tại');
    const newPassword = this.hashPassword(password);
    await this.userService.update(user.id, { password: newPassword });
    await this.tokenRepo.delete({ userId: user.id });
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const { currentPassword, newPassword } = dto;

    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new NotFoundException('Người dùng không tồn tại');
    }

    const isMatch = this.checkPassword(currentPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Mật khẩu hiện tại không đúng');
    }

    const isSame = this.checkPassword(newPassword, user.password);
    if (isSame) {
      throw new BadRequestException(
        'Mật khẩu mới không được trùng mật khẩu cũ',
      );
    }
    const hashedPassword = this.hashPassword(newPassword);
    await this.userService.update(user.id, {
      password: hashedPassword,
    });
  }
  async isInitialized(): Promise<boolean> {
    return this.userService.hasLandlord();
  }
}
