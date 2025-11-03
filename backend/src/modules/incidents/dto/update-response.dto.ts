import { IsNotEmpty, IsEnum, IsOptional, IsNumber, IsString } from 'class-validator';
import { ResponseStatus } from '../../../entities/user-response.entity';

export class UpdateResponseDto {
  @IsNotEmpty()
  @IsEnum(ResponseStatus)
  status: ResponseStatus;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
