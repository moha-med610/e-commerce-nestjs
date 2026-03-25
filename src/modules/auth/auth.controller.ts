import { Body, Controller, Patch, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { User } from '../users/entity/users.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refreshToken.dto';
import { VerifyEmailDto } from './dto/verifyEmail.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  private login(@Body() data: LoginDto): Promise<{
    user: User;
    accessToken: string;
    refreshToken: string;
  }> {
    return this.authService.login(data);
  }

  @Post('register')
  private register(@Body() data: RegisterDto): Promise<{ message: string }> {
    return this.authService.register(data);
  }

  @Patch('verify-email')
  public verifyEmail(@Body() data: VerifyEmailDto): Promise<{
    message: string;
    accessToken: string;
    refreshToken: string;
  }> {
    return this.authService.verifyEmail(data);
  }

  @Post('refresh-token')
  private refreshToken(
    @Body() data: RefreshTokenDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    return this.authService.refreshToken(data);
  }

  @Post('google')
  private googleAuth(@Body('idToken') idToken: string): Promise<{
    message: string;
    accessToken: string;
    refreshToken: string;
  }> {
    return this.authService.googleAuth(idToken);
  }
}
