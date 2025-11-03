import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { UserResponse } from './user-response.entity';
import { Notification } from './notification.entity';

export enum IncidentType {
  FIRE = 'fire',
  EARTHQUAKE = 'earthquake',
  FLOOD = 'flood',
  ACTIVE_SHOOTER = 'active_shooter',
  EVACUATION = 'evacuation',
  MEDICAL = 'medical',
  CHEMICAL_SPILL = 'chemical_spill',
  POWER_OUTAGE = 'power_outage',
  SECURITY_THREAT = 'security_threat',
  WEATHER = 'weather',
  OTHER = 'other',
}

export enum IncidentStatus {
  ACTIVE = 'active',
  RESOLVED = 'resolved',
  CANCELLED = 'cancelled',
}

export enum IncidentSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

@Entity('incidents')
export class Incident {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'simple-enum', enum: IncidentType })
  type: IncidentType;

  @Column({ default: false })
  is_drill: boolean;

  @Column({ type: 'simple-enum', enum: IncidentStatus, default: IncidentStatus.ACTIVE })
  status: IncidentStatus;

  @Column({ type: 'simple-enum', enum: IncidentSeverity, default: IncidentSeverity.MEDIUM })
  severity: IncidentSeverity;

  // For SQLite compatibility, storing as lat/lng separately
  @Column({ type: 'float', nullable: true })
  latitude: number;

  @Column({ type: 'float', nullable: true })
  longitude: number;

  @Column({ type: 'float', nullable: true })
  radius_meters: number; // Affected area radius

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  department: string; // Department-specific incident

  @Column({ type: 'simple-json', nullable: true })
  metadata: {
    assembly_points?: string[];
    evacuation_routes?: string[];
    emergency_contacts?: string[];
    instructions?: string[];
  };

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @Column()
  created_by: string;

  @Column({ type: 'timestamp', nullable: true })
  resolved_at: Date;

  @Column({ nullable: true })
  resolved_by: string;

  @Column({ type: 'text', nullable: true })
  resolution_notes: string;

  @OneToMany(() => UserResponse, (response) => response.incident)
  responses: UserResponse[];

  @OneToMany(() => Notification, (notification) => notification.incident)
  notifications: Notification[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
