import {
  BadRequestException,
  NotFoundException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { JwtService } from '@nestjs/jwt';
import { MailerService } from '@nestjs-modules/mailer';

import { LoginDto } from './dto/login.dto';
import { otpRegisterDto, RegisterDto } from './dto/register.dto';
import { UpdateUserDto } from './dto/updateUser.dto';
import { JwtType } from '../utils/types';
import { Customers } from './entity/customers.entity';
import {
  ILoginResponse,
  ILoginOtpResponse,
  IRegisterResponse,
  IRegisterOtpResponse,
} from '../interfaces/auth.interface';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customers) private Customers: Repository<Customers>,
    @Inject(CACHE_MANAGER) private Cache: Cache,
    private jwtService: JwtService,
    private readonly mailService: MailerService,
  ) {}

  // Register and Save Data in cache until insert the otp
  public async register(
    registerDto: RegisterDto,
  ): Promise<{ data: IRegisterResponse }> {
    const existingUser = await this.Customers.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('User already exist');
    }

    if (registerDto.confirmPassword !== registerDto.password) {
      throw new BadRequestException('Confirm password is incorrect');
    }

    const hashPassword = await bcrypt.hash(registerDto.password, 10);
    const otp = this.generateOtp();

    const userData = JSON.stringify({
      name: registerDto.name,
      email: registerDto.email,
      password: hashPassword,
      phoneNumber: registerDto.phoneNumber,
      otp,
    });

    await this.Cache.del(registerDto.email);
    const user = this.Cache.set(`${registerDto.email}`, userData);

    this.sendEmails(registerDto.email, `${otp}`).catch((err): void =>
      console.error(err.message),
    );

    return {
      data: {
        email: registerDto.email,
        message: `Verification code sent To ${registerDto.email}`,
      },
    };
  }

  // login user
  public async login(loginDto: LoginDto): Promise<{ data: ILoginResponse }> {
    const findUser = await this.Customers.findOne({
      where: { email: loginDto.email },
    });

    if (!findUser) {
      throw new BadRequestException('Invalid email or password');
    }

    const checkPassword = await bcrypt.compare(
      loginDto.password,
      findUser.password,
    );

    if (!checkPassword) {
      throw new BadRequestException('Invalid email or password');
    }

    const otp = this.generateOtp();
    const expireOtp = new Date(Date.now() + 10 * 60 * 1000);

    findUser.otp = otp;
    findUser.expireOtp = expireOtp;
    findUser.isActive = false;
    await this.Customers.save(findUser);

    this.sendEmails(findUser.email, `${otp}`).catch((err) =>
      console.log(err.message),
    );

    return {
      data: {
        userId: findUser.customersId,
        message: `verification code Sent To ${loginDto.email}`,
      },
    };
  }

  // input the register one time password
  public async otpRegister(
    otpRegister: otpRegisterDto,
  ): Promise<{ data: IRegisterOtpResponse }> {
    const userDataStr: string | undefined = await this.Cache.get(
      `${otpRegister.email}`,
    );

    if (!userDataStr) {
      throw new NotFoundException('No pending registration or expired OTP');
    }

    const userData = JSON.parse(userDataStr);

    if (userData.otp !== otpRegister.otp) {
      throw new BadRequestException('Invalid otp');
    }

    const user: Customers = this.Customers.create({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      phoneNumber: userData.phoneNumber,
      isActive: true,
    });
    await this.Customers.save(user);

    await this.Cache.del(`${otpRegister.email}`);

    const token = await this.generateToken({
      id: user.customersId,
      role: user.role,
    });

    return {
      data: {
        id: user.customersId,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
        AccessToken: token,
      },
    };
  }
  // input the login one time password
  public async otpLogin(
    customersId: number,
    otp: string,
  ): Promise<{ data: ILoginOtpResponse }> {
    const findUser = await this.Customers.findOne({
      where: { customersId: customersId },
    });

    if (!findUser) {
      throw new NotFoundException('No user found');
    }

    if (!otp) {
      throw new BadRequestException('OTP is required');
    }

    const now = new Date();
    if (!findUser.expireOtp || now > findUser.expireOtp) {
      throw new BadRequestException('OTP expired');
    }

    if (otp !== findUser.otp) {
      throw new BadRequestException('Invalid OTP');
    }

    const token = await this.generateToken({
      id: findUser.customersId,
      role: findUser.role,
    });

    findUser.isActive = true;
    findUser.expireOtp = now;
    findUser.otp = '';
    await this.Customers.save(findUser);

    return {
      data: {
        id: findUser.customersId,
        name: findUser.name,
        email: findUser.email,
        AccessToken: token,
      },
    };
  }

  // get all users allowed by Admin only
  public async getAllUser(): Promise<{ users: Customers[] }> {
    const users = await this.Customers.find({
      select: [
        'customersId',
        'name',
        'email',
        'isActive',
        'googleId',
        'facebookId',
        'role',
        'phoneNumber',
        'createdAt',
        'updatedAt',
      ],
    });

    if (users.length === 0) {
      throw new NotFoundException('No Found Users');
    }

    return {
      users: users,
    };
  }

  // get user profile
  public async getUserProfile(
    customerId: number,
  ): Promise<{ user: Customers } | undefined> {
    const user = await this.Customers.findOne({
      where: { customersId: customerId },
      select: [
        'customersId',
        'name',
        'email',
        'isActive',
        'googleId',
        'facebookId',
        'role',
        'phoneNumber',
        'createdAt',
        'updatedAt',
      ],
    });

    if (!user) {
      throw new NotFoundException('No User Found');
    }

    return {
      user: user,
    };
  }

  // update user allowed to All with same id only
  public async updateUser(
    customersId: number,
    data: UpdateUserDto,
  ): Promise<Customers> {
    const user = await this.Customers.findOne({
      where: { customersId: customersId },
      select: ['name', 'phoneNumber'],
    });

    if (!user) {
      throw new NotFoundException('No User Found');
    }

    Object.assign(user, data);

    return this.Customers.save(user);
  }

  // delete user allowed to All with same id only
  public async deleteUser(customerId: number): Promise<{ message: string }> {
    const user = await this.Customers.delete(customerId);

    if (!user) {
      throw new NotFoundException('No User Found');
    }

    return {
      message: 'User Deleted successfully',
    };
  }

  // generate OTP
  private generateOtp() {
    const otp = () => Math.floor(100000 + Math.random() * 900000).toString();
    return otp();
  }

  // generate Token to { id, role }
  private async generateToken(payload: JwtType) {
    return await this.jwtService.signAsync(payload);
  }

  // send OTP email
  private async sendEmails(to: string, otp: string): Promise<string> {
    return await this.mailService.sendMail({
      from: 'E-commerce',
      to,
      subject: 'Verification Code',
      html: `<div style="font-family:Arial,sans-serif; padding:20px; background:#f9f9f9;">
                <div style="max-width:600px; margin:auto; background:white; padding:30px; border-radius:8px; box-shadow:0 0 10px rgba(0,0,0,0.1);">
                    <h2 style="color:#4CAF50;">E-Commerce</h2>
                    <p style="font-size:16px; color:#333;">Your verification code is:</p>
                    <div style="font-size:32px; font-weight:bold; color:#4CAF50; margin:20px 0;">${otp}</div>
                    <p style="font-size:14px; color:#777;">This code is valid for 5 minutes. Please don’t share it with anyone.</p>
                    <hr style="margin:30px 0;">
                    <p style="font-size:12px; color:#aaa;">If you didn’t request this, please ignore this email.</p>
                </div>
             </div>`,
    });
  }
}
