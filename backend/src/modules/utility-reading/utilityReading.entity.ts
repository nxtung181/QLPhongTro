import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { RoomService } from '../rental-service/service.entity';

@Entity({ name: 'utility_reading' })
export class UtilityReading {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  month: number;

  @Column({ type: 'int' })
  year: number;

  @Column({ name: 'old_index', type: 'int', nullable: true })
  oldIndex: number;

  @Column({ name: 'new_index', type: 'int', nullable: true })
  newIndex: number;
  
  @Column({ name: 'price_per_unit', type: 'int', nullable: true })
  pricePerUnit: number;

  @CreateDateColumn({ name: 'recorded_at', type: 'timestamp' })
  recordedAt: Date;

  @ManyToOne(() => RoomService, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_service_id' })
  roomService: RoomService;
}
