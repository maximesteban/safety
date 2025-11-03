import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@Controller('alerts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.Guard_OFFICER, UserRole.DEPARTMENT_HEAD)
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Post('broadcast')
  sendBroadcast(@Body() body: { title: string; message: string }) {
    return this.alertsService.sendBroadcast(body.message, body.title);
  }

  @Post('zone')
  sendZoneAlert(
    @Body() body: { latitude: number; longitude: number; radius: number; message: string },
  ) {
    return this.alertsService.sendZoneAlert(
      body.latitude,
      body.longitude,
      body.radius,
      body.message,
    );
  }

  @Post('department')
  sendDepartmentAlert(@Body() body: { department: string; message: string }) {
    return this.alertsService.sendDepartmentAlert(body.department, body.message);
  }
}
