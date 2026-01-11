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
import { IsNotEmpty } from 'class-validator';
import { User } from '../user/user.entity';
import { Room } from '../room/room.entity';
import { Service } from '../rental-service/service.entity';
import { Issue } from '../issue/issue.entity';
import { CashFlow } from '../cash-flow/cash-flow.entity';
import { Asset } from '../asset/entities/asset.entity';

@Entity({ name: 'apartment' })
export class Apartment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @IsNotEmpty()
  name: string;

  @Column()
  @IsNotEmpty()
  address: string;

  @Column({ name: 'number_of_floors', nullable: true })
  numberOfFloors: number;

  @Column({ name: 'number_of_rooms', nullable: true })
  numberOfRooms: number;

  @Column({ nullable: true })
  note: string;

  @Column({ name: 'bank_name', nullable: true })
  bankName: string;

  @Column({ name: 'bank_short_name', nullable: true })
  bankShortName: string;

  @Column({ name: 'bank_bin', nullable: true })
  bankBin: string;

  @Column({ name: 'bank_account_number', nullable: true })
  bankAccountNumber: string;

  @Column({ name: 'bank_owner_name', nullable: true })
  bankOwnerName: string;

  @Column({ name: 'is_active_bank', nullable: true })
  isActiveBank: boolean;

  @ManyToOne(() => User, (landlord) => landlord.apartments)
  @JoinColumn({ name: 'landlord_id' })
  landlord: User;

  @OneToMany(() => Room, (room) => room.apartment, { cascade: true })
  rooms: Room[];

  @OneToMany(() => Service, (service) => service.apartment)
  services: Service[];

  @OneToMany(() => Issue, (issue) => issue.apartment)
  issues: Issue[];

  @OneToMany(() => CashFlow, (cf) => cf.apartment)
  cashFlows: CashFlow[];

  @OneToMany(() => Asset, (asset) => asset.apartment)
  assets: Asset[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;
}
