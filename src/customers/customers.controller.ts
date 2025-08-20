import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { otpRegisterDto, RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateUserDto } from './dto/updateUser.dto';

@Controller('api/customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post('auth/register')
  @HttpCode(HttpStatus.OK)
  private async register(@Body() data: RegisterDto) {
    return await this.customersService.register(data);
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  private async login(@Body() data: LoginDto) {
    return await this.customersService.login(data);
  }

  @Post('auth/otp-register')
  @HttpCode(HttpStatus.CREATED)
  private async otpRegister(@Body() data: otpRegisterDto) {
    return await this.customersService.otpRegister(data);
  }

  @Post('auth/otp-login/:customersId')
  @HttpCode(HttpStatus.OK)
  private async otpLogin(
    @Param('customersId') customersId: number,
    @Body('otp') otp: string,
  ) {
    return await this.customersService.otpLogin(customersId, otp);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  private async findAllUser() {
    return await this.customersService.getAllUser();
  }

  @Get('/:customersId')
  @HttpCode(HttpStatus.OK)
  private async getUserProfile(@Param('customersId') customersId: number) {
    return this.customersService.getUserProfile(customersId);
  }

  @Put('/:customersId')
  @HttpCode(HttpStatus.OK)
  private async updateUser(
    @Param('customersId') customersId: number,
    @Body() data: UpdateUserDto,
  ) {
    return this.customersService.updateUser(customersId, data);
  }

  @Delete('/:customersId')
  @HttpCode(HttpStatus.OK)
  private async deleteUser(@Param('customersId') customersId: number) {
    return this.customersService.deleteUser(customersId);
  }
}
