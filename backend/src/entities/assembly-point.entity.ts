import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('assembly_points')
export class AssemblyPoint {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  // For SQLite compatibility
  @Column({ type: 'float' })
  latitude: number;

  @Column({ type: 'float' })
  longitude: number;

  @Column()
  address: string;

  @Column({ type: 'int', default: 100 })
  capacity: number;

  @Column({ type: 'int', default: 0 })
  current_count: number;

  @Column({ type: 'simple-json', nullable: true })
  facilities: {
    shelter?: boolean;
    first_aid?: boolean;
    water?: boolean;
    restrooms?: boolean;
    power?: boolean;
  };

  @Column({ type: 'simple-json', nullable: true })
  assigned_departments: string[];

  @Column({ default: true })
  is_active: boolean;

  @Column({ type: 'simple-json', nullable: true })
  images: string[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
