import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtType } from 'src/common/types/types';
import { LoginDto } from './dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entity/users.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Provider } from 'src/common/enums/provider.enum';
import { RegisterDto } from './dto/register.dto';
import { MailService } from '../mail/mail.service';
import { VerifyEmailDto } from './dto/verifyEmail.dto';
import { RefreshTokenDto } from './dto/refreshToken.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User) private users: Repository<User>,
    private readonly mailService: MailService,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  private client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  public async login(data: LoginDto): Promise<{
    user: User;
    accessToken: string;
    refreshToken: string;
  }> {
    const user = await this.users.findOne({
      where: { user_email: data.email },
    });

    if (!user) {
      throw new BadRequestException('Invalid Credential');
    }

    if (user.provider === Provider.google) {
      throw new BadRequestException('Use Google Sign In');
    }

    const comparePassword = await bcrypt.compare(
      data.password,
      user.user_password!,
    );
    if (!comparePassword) {
      throw new BadRequestException('Invalid Credential');
    }

    const accessToken = await this.generateToken({
      id: user.user_id,
      role: user.user_role,
      email: user.user_email,
    });
    const refreshToken = await this.generateRefreshToken({
      id: user.user_id,
      role: user.user_role,
      email: user.user_email,
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  public async register(data: RegisterDto): Promise<{ message: string }> {
    if (data.password !== data.confirmPassword) {
      throw new BadRequestException('Password Not Match');
    }

    const user = await this.users.findOne({
      where: { user_email: data.email },
    });

    if (user) {
      throw new BadRequestException('Invalid Email');
    }

    const hashPassword = await bcrypt.hash(data.password, 12);

    const newUser = this.users.create({
      user_name: data.fullName,
      user_email: data.email,
      user_password: hashPassword,
    });

    await this.users.save(newUser);

    const otp = this.generateOtp();

    await this.cache.set(
      `verifyEmail:${newUser.user_email}:otp`,
      otp,
      5 * 60 * 1000,
    );

    this.mailService
      .sendEmails(newUser.user_email, otp)
      .catch((e) => console.log('error send Email'));

    return { message: 'Check Your Email, OTP Send To Your Email' };
  }

  public async verifyEmail(
    data: VerifyEmailDto,
  ): Promise<{ message: string; accessToken: string; refreshToken: string }> {
    const user = await this.users.findOne({
      where: { user_email: data.email },
    });

    if (!user) {
      throw new BadRequestException('User Not Found');
    }
    const otp = await this.cache.get(`verifyEmail:${user.user_email}:otp`);

    if (data.otp !== otp) {
      throw new BadRequestException('Invalid OTP, Please Try Again');
    }

    await this.cache.del(`verifyEmail:${user.user_email}:otp`);

    user.is_email_verified = true;
    await this.users.save(user);

    const accessToken = await this.generateToken({
      id: user.user_id,
      role: user.user_role,
      email: user.user_email,
    });
    const refreshToken = await this.generateRefreshToken({
      id: user.user_id,
      role: user.user_role,
      email: user.user_email,
    });

    return {
      message: 'Your Email Verified Successfully',
      accessToken,
      refreshToken,
    };
  }

  public async refreshToken(
    data: RefreshTokenDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    let payload: any;

    try {
      payload = this.jwtService.verify(data.refreshToken, {
        secret: process.env.REFRESH_TOKEN_KEY,
      });
    } catch (error) {
      throw new BadRequestException(`Invalid Token ${error}`);
    }

    const accessToken = await this.generateToken({
      id: payload.id,
      role: payload.role,
      email: payload.email,
    });

    const refreshToken = await this.generateRefreshToken({
      id: payload.id,
      role: payload.role,
      email: payload.email,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  public async googleAuth(idToken: string): Promise<{
    message: string;
    accessToken: string;
    refreshToken: string;
  }> {
    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      throw new BadRequestException('Invalid Id Token');
    }

    let user = await this.users.findOne({
      where: { user_email: payload.email, user_provider_id: payload.sub },
    });

    if (!user) {
      user = await this.users.findOne({ where: { user_email: payload.email } });
    }

    if (user) {
      user.provider = Provider.google;
      user.user_provider_id = payload.sub;
      user.user_avatar = payload.picture ?? user.user_avatar;
      user.is_email_verified = payload.email_verified!;
      await this.users.save(user);
    }

    if (!user) {
      user = this.users.create({
        is_email_verified: payload.email_verified,
        user_email: payload.email,
        user_name: payload.name,
        provider: Provider.google,
        user_provider_id: payload.sub,
        user_avatar: payload.picture,
      });
      await this.users.save(user);
    }

    const accessToken = await this.generateToken({
      id: user.user_id,
      role: user.user_role,
      email: user.user_email,
    });
    const refreshToken = await this.generateRefreshToken({
      id: user.user_id,
      role: user.user_role,
      email: user.user_email,
    });

    return {
      message: 'User Created Successfully',
      accessToken,
      refreshToken,
    };
  }

  public async logout() {}

  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private async generateToken(payload: JwtType): Promise<string> {
    return await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_SECRET_KEY,
      expiresIn: process.env.JWT_EXPIRE_IN,
    });
  }
  private async generateRefreshToken(payload: JwtType): Promise<string> {
    return await this.jwtService.signAsync(payload, {
      secret: process.env.REFRESH_TOKEN_KEY,
      expiresIn: process.env.REFRESH_TOKEN_EXPIRE_IN,
    });
  }
}
