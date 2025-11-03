import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('emergency_contacts')
export class EmergencyContact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'int', default: 1 })
  priority: number; // Lower number = higher priority

  @Column({ nullable: true })
  department: string; // Department-specific contact

  @Column({ type: 'time', nullable: true })
  active_hours_start: string;

  @Column({ type: 'time', nullable: true })
  active_hours_end: string;

  @Column({ type: 'simple-json', nullable: true })
  active_days: number[]; // [0,1,2,3,4] for Mon-Fri

  // For SQLite compatibility
  @Column({ type: 'float', nullable: true })
  latitude: number;

  @Column({ type: 'float', nullable: true })
  longitude: number;

  @Column({ type: 'float', nullable: true })
  coverage_radius_meters: number;

  @Column({ default: true })
  is_active: boolean;

  @Column({ type: 'simple-json', nullable: true })
  incident_types: string[]; // Specialized for certain incident types

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
