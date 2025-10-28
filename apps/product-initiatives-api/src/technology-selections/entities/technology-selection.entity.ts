import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { TechnologyCategory } from '../enums/technology-category.enum';
import { Alternative } from '../interfaces/alternative.interface';
import { UsageGuidelines } from '../interfaces/usage-guidelines.interface';
import { Resources } from '../interfaces/resources.interface';

@Entity('technology_selections')
export class TechnologySelection {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'varchar',
    enum: TechnologyCategory,
  })
  @Index()
  category!: TechnologyCategory;

  @Column({ type: 'varchar', length: 255 })
  @Index()
  name!: string;

  @Column({ type: 'varchar', length: 50 })
  version!: string;

  @Column({ type: 'text' })
  rationale!: string;

  @Column({ type: 'date' })
  decisionDate!: Date;

  @Column({ type: 'simple-json' })
  alternatives!: Alternative[];

  @Column({ type: 'simple-json' })
  references!: string[];

  @Column({ type: 'boolean', default: false })
  isDeprecated!: boolean;

  @Column({ type: 'uuid', nullable: true })
  replacementId!: string | null;

  @Column({ type: 'simple-json', nullable: true })
  usageGuidelines!: UsageGuidelines | null;

  @Column({ type: 'simple-json', nullable: true })
  resources!: Resources | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt!: Date;
}
