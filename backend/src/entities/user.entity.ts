import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { UserResponse } from './user-response.entity';

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  Guard_OFFICER = 'Guard_officer',
  DEPARTMENT_HEAD = 'department_head',
  FIRST_RESPONDER = 'first_responder',
  USER = 'user',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ type: 'simple-enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ type: 'simple-enum', enum: UserStatus, default: UserStatus.ACTIVE })
  status: UserStatus;

  @Column({ nullable: true })
  department: string;

  @Column({ nullable: true })
  position: string;

  @Column({ type: 'text', nullable: true })
  avatar: string;

  @Column({ type: 'simple-json', nullable: true })
  emergency_contact: {
    name: string;
    phone: string;
    relationship: string;
  };

  @Column({ type: 'text', nullable: true })
  medical_info: string; // Encrypted sensitive medical information

  @Column({ type: 'simple-json', nullable: true })
  preferences: {
    notifications_enabled: boolean;
    location_sharing: boolean;
    language: string;
  };

  // For SQLite compatibility, storing as lat/lng separately
  // In production with PostgreSQL, use geography type
  @Column({ type: 'float', nullable: true })
  latitude: number;

  @Column({ type: 'float', nullable: true })
  longitude: number;

  @Column({ type: 'timestamp', nullable: true })
  last_location_update: Date;

  @OneToMany(() => UserResponse, (response) => response.user)
  responses: UserResponse[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
