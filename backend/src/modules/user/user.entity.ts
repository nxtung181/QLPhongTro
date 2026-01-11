import { IsEmail, MaxLength, MinLength } from 'class-validator';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Role } from '../role/role.entity';
import { Apartment } from '../apartment/apartment.entity';
import { Template } from '../template/template.entity';
import { Issue } from '../issue/issue.entity';
import { Notification } from '../notification/entity/notification.entity';
import { Tenant } from '../tenant/tenant.entity';
import { NotificationReceiver } from '../notification/entity/notification-receiver.entity';


@Entity({ name: 'user' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, nullable: true })
  @IsEmail()
  email: string;

  @Column({ nullable: true })
  @MinLength(8)
  @MaxLength(50)
  password: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ name: 'birth_of_date', type: 'date', nullable: true })
  birthOfDate: Date;

  @Column({ name: 'citizen_id', nullable: true })
  citizenId: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  note: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @ManyToMany(() => Role, (role) => role.users)
  @JoinTable({
    name: 'user_role',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];

  @OneToMany(() => Apartment, (apartment) => apartment.landlord)
  apartments: Apartment[];

  @OneToMany(() => Tenant, (t) => t.user)
  tenants: Tenant[];

  @OneToMany(() => Template, (template) => template.user)
  templates: Template[];

  @OneToMany(() => NotificationReceiver, notification => notification.receiver)
  receiveNotifications: NotificationReceiver[];

  @OneToMany(() => Notification, notification => notification.sender)
  sendNotifications: Notification[];

  @OneToMany(() => Issue, (issue) => issue.sender)
  sentIssues: Issue[];

  @OneToMany(() => Issue, (issue) => issue.handler)
  handleIssues: Issue[];
}
