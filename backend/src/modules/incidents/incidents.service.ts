import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Incident, IncidentStatus } from '../../entities/incident.entity';
import { UserResponse, ResponseStatus } from '../../entities/user-response.entity';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { UpdateIncidentDto } from './dto/update-incident.dto';
import { UpdateResponseDto } from './dto/update-response.dto';

@Injectable()
export class IncidentsService {
  constructor(
    @InjectRepository(Incident)
    private incidentsRepository: Repository<Incident>,
    @InjectRepository(UserResponse)
    private responsesRepository: Repository<UserResponse>,
  ) {}

  async create(createIncidentDto: CreateIncidentDto, userId: string): Promise<Incident> {
    const incident = this.incidentsRepository.create({
      ...createIncidentDto,
      created_by: userId,
    });
    return this.incidentsRepository.save(incident);
  }

  async findAll(): Promise<Incident[]> {
    return this.incidentsRepository.find({
      relations: ['creator'],
      order: { created_at: 'DESC' },
    });
  }

  async findActive(): Promise<Incident[]> {
    return this.incidentsRepository.find({
      where: { status: IncidentStatus.ACTIVE },
      relations: ['creator'],
      order: { created_at: 'DESC' },
    });
  }

  async findById(id: string): Promise<Incident> {
    const incident = await this.incidentsRepository.findOne({
      where: { id },
      relations: ['creator', 'responses'],
    });
    if (!incident) {
      throw new NotFoundException(`Incident with ID ${id} not found`);
    }
    return incident;
  }

  async update(id: string, updateIncidentDto: UpdateIncidentDto): Promise<Incident> {
    const incident = await this.findById(id);
    Object.assign(incident, updateIncidentDto);
    return this.incidentsRepository.save(incident);
  }

  async resolve(id: string, userId: string, notes: string): Promise<Incident> {
    const incident = await this.findById(id);
    incident.status = IncidentStatus.RESOLVED;
    incident.resolved_at = new Date();
    incident.resolved_by = userId;
    incident.resolution_notes = notes;
    return this.incidentsRepository.save(incident);
  }

  async getResponses(incidentId: string): Promise<UserResponse[]> {
    return this.responsesRepository.find({
      where: { incident_id: incidentId },
      relations: ['user'],
      order: { updated_at: 'DESC' },
    });
  }

  async updateUserResponse(
    incidentId: string,
    userId: string,
    updateResponseDto: UpdateResponseDto,
  ): Promise<UserResponse> {
    let response = await this.responsesRepository.findOne({
      where: { incident_id: incidentId, user_id: userId },
    });

    if (!response) {
      response = this.responsesRepository.create({
        incident_id: incidentId,
        user_id: userId,
        ...updateResponseDto,
      });
    } else {
      Object.assign(response, updateResponseDto);
    }

    return this.responsesRepository.save(response);
  }

  async getResponseStats(incidentId: string) {
    const responses = await this.getResponses(incidentId);

    return {
      total: responses.length,
      safe: responses.filter(r => r.status === ResponseStatus.SAFE).length,
      not_safe: responses.filter(r => r.status === ResponseStatus.NOT_SAFE).length,
      need_assistance: responses.filter(r => r.status === ResponseStatus.NEED_ASSISTANCE).length,
      no_response: responses.filter(r => r.status === ResponseStatus.NO_RESPONSE).length,
    };
  }
}
