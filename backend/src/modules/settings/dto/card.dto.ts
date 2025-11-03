import { IsArray, IsBoolean, IsEmail, IsIn, IsOptional, IsString, IsUrl, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class LinkDto {
  @IsString()
  label!: string;

  @IsUrl({}, { message: 'Invalid URL' })
  url!: string;
}

export class CreateCardDto {
  @IsIn(['contact', 'info'])
  type!: 'contact' | 'info';

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  visible_from?: string | null;

  @IsOptional()
  @IsString()
  visible_to?: string | null;

  // Weekly schedule
  @IsOptional()
  @IsIn(['always', 'weekly'])
  schedule_mode?: 'always' | 'weekly';

  @IsOptional()
  @IsArray()
  active_days?: number[]; // 0-6 (Sun..Sat)

  @IsOptional()
  @IsString()
  start_time?: string | null; // HH:mm

  @IsOptional()
  @IsString()
  end_time?: string | null; // HH:mm

  // Contact fields
  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  whatsapp?: string;

  // Info fields
  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LinkDto)
  links?: LinkDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LinkDto)
  attachments?: LinkDto[];
}

export class UpdateCardDto {
  @IsOptional()
  @IsIn(['contact', 'info'])
  type?: 'contact' | 'info';

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  visible_from?: string | null;

  @IsOptional()
  @IsString()
  visible_to?: string | null;

  // Weekly schedule
  @IsOptional()
  @IsIn(['always', 'weekly'])
  schedule_mode?: 'always' | 'weekly';

  @IsOptional()
  @IsArray()
  active_days?: number[];

  @IsOptional()
  @IsString()
  start_time?: string | null;

  @IsOptional()
  @IsString()
  end_time?: string | null;

  // Contact
  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  whatsapp?: string;

  // Info
  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LinkDto)
  links?: LinkDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LinkDto)
  attachments?: LinkDto[];
}
