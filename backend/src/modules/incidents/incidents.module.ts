import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncidentsController } from './incidents.controller';
import { IncidentsService } from './incidents.service';
import { Incident } from '../../entities/incident.entity';
import { UserResponse } from '../../entities/user-response.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Incident, UserResponse])],
  controllers: [IncidentsController],
  providers: [IncidentsService],
  exports: [IncidentsService],
})
export class IncidentsModule {}
