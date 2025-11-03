import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { SettingsService } from './settings.service';
import { EmergencyInfoDto } from './dto/emergency-info.dto';
import { CreateCardDto, UpdateCardDto } from './dto/card.dto';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('emergency-info')
  getEmergencyInfo() {
    return this.settingsService.getEmergencyInfo();
  }

  @Post('emergency-info')
  updateEmergencyInfo(@Body() dto: EmergencyInfoDto) {
    const updated = this.settingsService.updateEmergencyInfo(dto);
    return { success: true, data: updated };
  }

  // Cards
  @Get('cards')
  listCards(@Query('scope') scope?: string) {
    const userScope = scope === 'admin' ? false : true; // default filter for users
    // If scope=admin, return unfiltered
    return this.settingsService.listCards(scope === 'admin' ? false : true);
  }

  @Post('cards')
  createCard(@Body() dto: CreateCardDto) {
    const card = this.settingsService.createCard(dto as any);
    return { success: true, data: card };
  }

  @Patch('cards/:id')
  updateCard(@Param('id') id: string, @Body() dto: UpdateCardDto) {
    const updated = this.settingsService.updateCard(id, dto as any);
    return { success: true, data: updated };
  }

  @Delete('cards/:id')
  deleteCard(@Param('id') id: string) {
    const removed = this.settingsService.deleteCard(id);
    return { success: true, removed };
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const dir = path.join(process.cwd(), 'uploads');
          try {
            fs.mkdirSync(dir, { recursive: true });
          } catch {}
          cb(null, dir);
        },
        filename: (req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          const ext = path.extname(file.originalname || '');
          cb(null, unique + ext);
        },
      }),
    }),
  )
  uploadAttachment(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      return { success: false, message: 'No file uploaded' };
    }
    const url = `/uploads/${file.filename}`;
    return {
      success: true,
      data: {
        url,
        label: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
      },
    };
  }
}
