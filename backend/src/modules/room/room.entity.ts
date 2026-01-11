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
import { IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { Apartment } from '../apartment/apartment.entity';
import { RoomService } from '../rental-service/service.entity';
import { Bill } from '../bill/entities/bill.entity';
import { Contract } from '../contract/entities/contract.entity';
import { AssetRoom } from '../asset/entities/asset-room.entity';

export enum RoomStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  MAINTENANCE = 'maintenance',
  RESERVED = 'reserved',
}

@Entity({ name: 'room' })
export class Room {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty()
  name: string;

  @Column()
  @IsNotEmpty()
  @IsNumber()
  price: number;

  @Column({ type: 'float' })
  @IsNumber()
  area: number;

  @Column({ name: 'floor', type: 'int' })
  @IsNumber()
  floor: number;

  @Column({ nullable: true })
  note: string;

  @Column({ name: 'max_occupancy', type: 'int' })
  @IsNumber()
  maxOccupancy: number;

  @Column({
    type: 'enum',
    enum: RoomStatus,
    default: RoomStatus.AVAILABLE,
  })
  status: string;

  @ManyToOne(() => Apartment, (apartment) => apartment.rooms, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'apartment_id' })
  apartment: Apartment;

  @OneToMany(() => RoomService, (rs) => rs.room)
  roomServices: RoomService[];

  @OneToMany(() => AssetRoom, (ar) => ar.room)
  assetRooms: AssetRoom[];

  @OneToMany(() => Contract, (contract) => contract.room)
  contracts: Contract[];

  @OneToMany(() => Bill, (bill) => bill.room)
  bills: Bill[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
