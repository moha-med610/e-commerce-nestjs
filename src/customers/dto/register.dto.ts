import {
  IsString,
  IsPhoneNumber,
  IsEmail,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  password: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  confirmPassword: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @IsPhoneNumber()
  phoneNumber: string;
}

export class otpRegisterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(6)
  otp: string;
}
