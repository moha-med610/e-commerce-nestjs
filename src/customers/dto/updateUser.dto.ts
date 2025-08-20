import {
  IsString,
  IsPhoneNumber,
  MaxLength,
  IsOptional,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @IsPhoneNumber()
  phoneNumber?: string;
}
