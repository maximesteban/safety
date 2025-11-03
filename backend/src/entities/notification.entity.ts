import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Incident } from './incident.entity';

export enum NotificationType {
  INCIDENT_ALERT = 'incident_alert',
  STATUS_UPDATE = 'status_update',
  EVACUATION_ORDER = 'evacuation_order',
  ALL_CLEAR = 'all_clear',
  GENERAL_INFO = 'general_info',
}

export enum NotificationTarget {
  ALL_USERS = 'all_users',
  ZONE = 'zone',
  DEPARTMENT = 'department',
  SPECIFIC_USERS = 'specific_users',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Incident, (incident) => incident.notifications, { nullable: true })
  @JoinColumn({ name: 'incident_id' })
  incident: Incident;

  @Column({ nullable: true })
  incident_id: string;

  @Column({ type: 'simple-enum', enum: NotificationType })
  type: NotificationType;

  @Column()
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'simple-enum', enum: NotificationTarget })
  target_type: NotificationTarget;

  // For SQLite compatibility
  @Column({ type: 'float', nullable: true })
  zone_latitude: number;

  @Column({ type: 'float', nullable: true })
  zone_longitude: number;

  @Column({ type: 'float', nullable: true })
  zone_radius_meters: number;

  @Column({ nullable: true })
  target_department: string;

  @Column({ type: 'simple-json', nullable: true })
  target_user_ids: string[];

  @Column({ default: 0 })
  sent_count: number;

  @Column({ default: 0 })
  delivered_count: number;

  @Column({ default: 0 })
  acknowledged_count: number;

  @Column({ default: false })
  is_silent: boolean; // For discrete alerts

  @Column({ type: 'simple-json', nullable: true })
  metadata: {
    priority?: string;
    action_required?: boolean;
    expiry?: string;
  };

  @Column()
  created_by: string;

  @CreateDateColumn()
  created_at: Date;
}
