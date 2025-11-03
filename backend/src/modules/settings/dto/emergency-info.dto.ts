import { IsEmail, IsOptional, IsString } from 'class-validator';

export class EmergencyInfoDto {
  @IsOptional()
  @IsString()
  heading?: string;

  @IsOptional()
  @IsString()
  subheading?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  instructions?: string;
}

