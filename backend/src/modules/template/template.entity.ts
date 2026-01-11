import { User } from 'src/modules/user/user.entity';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity({ name: 'template' })
export class Template {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ default: false })
  isSystem: boolean;

  @Column({ default: false })
  isActive: boolean;

  @Column({ type: 'json', nullable: true, name: 'field_config' })
  fieldConfig: Record<string, string>;

  @ManyToOne(() => User, (user) => user.templates, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}