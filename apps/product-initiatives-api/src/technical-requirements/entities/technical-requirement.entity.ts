import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { InitiativeResource } from '../../initiative-resources/entities/initiative-resource.entity';

@Entity('technical_requirements')
export class TechnicalRequirement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'uuid', unique: true })
  @Index()
  fileId!: string;

  @Column({ type: 'uuid' })
  @Index()
  initiativeId!: string;

  @ManyToOne(() => InitiativeResource, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'initiativeId' })
  initiative!: InitiativeResource;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt!: Date;
}
