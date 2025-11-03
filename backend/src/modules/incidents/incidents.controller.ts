import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { IncidentsService } from './incidents.service';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { UpdateResponseDto } from './dto/update-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@Controller('incidents')
@UseGuards(JwtAuthGuard)
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.Guard_OFFICER, UserRole.DEPARTMENT_HEAD)
  create(@Body() createIncidentDto: CreateIncidentDto, @Request() req) {
    return this.incidentsService.create(createIncidentDto, req.user.id);
  }

  @Get()
  findAll() {
    return this.incidentsService.findAll();
  }

  @Get('active')
  findActive() {
    return this.incidentsService.findActive();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.incidentsService.findById(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.Guard_OFFICER, UserRole.DEPARTMENT_HEAD)
  update(@Param('id') id: string, @Body() updateIncidentDto: UpdateIncidentDto) {
    return this.incidentsService.update(id, updateIncidentDto);
  }

  @Post(':id/resolve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.Guard_OFFICER, UserRole.DEPARTMENT_HEAD)
  resolve(@Param('id') id: string, @Body() body: { notes: string }, @Request() req) {
    return this.incidentsService.resolve(id, req.user.id, body.notes);
  }

  @Get(':id/responses')
  getResponses(@Param('id') id: string) {
    return this.incidentsService.getResponses(id);
  }

  @Get(':id/stats')
  getStats(@Param('id') id: string) {
    return this.incidentsService.getResponseStats(id);
  }

  @Post(':id/responses')
  updateResponse(
    @Param('id') incidentId: string,
    @Body() updateResponseDto: UpdateResponseDto,
    @Request() req,
  ) {
    return this.incidentsService.updateUserResponse(incidentId, req.user.id, updateResponseDto);
  }
}
