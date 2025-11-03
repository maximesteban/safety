import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Incident } from './incident.entity';

export enum ResponseStatus {
  SAFE = 'safe',
  NOT_SAFE = 'not_safe',
  NEED_ASSISTANCE = 'need_assistance',
  NO_RESPONSE = 'no_response',
}

@Entity('user_responses')
export class UserResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Incident, (incident) => incident.responses)
  @JoinColumn({ name: 'incident_id' })
  incident: Incident;

  @Column()
  incident_id: string;

  @ManyToOne(() => User, (user) => user.responses)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_id: string;

  @Column({ type: 'simple-enum', enum: ResponseStatus, default: ResponseStatus.NO_RESPONSE })
  status: ResponseStatus;

  // For SQLite compatibility
  @Column({ type: 'float', nullable: true })
  latitude: number;

  @Column({ type: 'float', nullable: true })
  longitude: number;

  @Column({ nullable: true })
  address: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'simple-json', nullable: true })
  media_urls: string[]; // Photos/videos of the situation

  @Column({ default: false })
  acknowledged: boolean;

  @Column({ type: 'timestamp', nullable: true })
  acknowledged_at: Date;

  @Column({ nullable: true })
  assigned_responder: string; // First responder assigned to help

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
