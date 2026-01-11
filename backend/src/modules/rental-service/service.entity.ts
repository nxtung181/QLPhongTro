import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Apartment } from '../apartment/apartment.entity';
import { Room } from '../room/room.entity';

export enum Status {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum ServiceUnit {
  ROOM = 'Phòng',
  PERSON = 'Người',
  KWH = 'kWh',
  MASS = 'Khối'
}

@Entity({ name: 'service' })
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty()
  @IsString()
  name: string;

  @Column()
  @IsNotEmpty()
  @IsString()
  unit: string;

  @Column()
  @IsNotEmpty()
  @IsBoolean()
  isUtilityReading: boolean;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  note?: string;

  @ManyToOne(() => Apartment, (apartment) => apartment.services, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'apartment_id' })
  apartment: Apartment;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}

@Entity({ name: 'room_service' })
export class RoomService {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty()
  @IsNumber()
  price: number;

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.ACTIVE,
  })
  status: string;

  @ManyToOne(() => Room, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'room_id' })
  room: Room;

  @ManyToOne(() => Service, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @Column({ name: 'start_date', type: 'datetime', nullable: true })
  startDate?: Date;

  @Column({ name: 'end_date', type: 'datetime', nullable: true })
  endDate?: Date;
}
