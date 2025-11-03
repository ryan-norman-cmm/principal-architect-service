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

@Entity('product_requirements')
export class ProductRequirement {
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

  @Column({ type: 'varchar', length: 500, nullable: true })
  confluencePageUrl!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  confluenceSpaceKey!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt!: Date;
}
