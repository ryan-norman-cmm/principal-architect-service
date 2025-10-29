import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import {
  ADRStatus,
  ADROverview,
  ADRProblemStatement,
  ADROption,
  ADRDecisionOutcome,
  ADRARBReview,
  ADRImplementationPlan,
  EvaluationCriteriaMap,
} from '@product-initiatives-api/architecture-decision-records-models';
import { InitiativeResource } from '../../initiative-resources/entities/initiative-resource.entity';

@Entity('architecture_decision_records')
export class ArchitectureDecisionRecord {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  @Index()
  adrId!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @Index()
  title!: string;

  @Column({
    type: 'varchar',
    enum: ADRStatus,
    default: ADRStatus.DRAFT,
  })
  @Index()
  status!: ADRStatus;

  @Column({ type: 'simple-json' })
  overview!: ADROverview;

  @Column({ type: 'simple-json' })
  problemStatement!: ADRProblemStatement;

  @Column({ type: 'simple-json' })
  options!: ADROption[];

  @Column({ type: 'simple-json', nullable: true })
  evaluationCriteria!: EvaluationCriteriaMap | null;

  @Column({ type: 'simple-json', nullable: true })
  decisionOutcome!: ADRDecisionOutcome | null;

  @Column({ type: 'simple-json', nullable: true })
  relatedInformation!: {
    dependencies?: Array<{
      dependency: string;
      details: string;
      status: string;
    }>;
    references?: Array<{ reference: string; link: string; type: string }>;
  } | null;

  @Column({ type: 'simple-json', nullable: true })
  implementationPlan!: ADRImplementationPlan | null;

  @Column({ type: 'simple-json', nullable: true })
  arbReview!: ADRARBReview | null;

  @Column({ type: 'date', nullable: true })
  decisionDate!: Date | null;

  @Column({ type: 'uuid', nullable: true })
  supersededBy!: string | null;

  @Column({ type: 'simple-json' })
  tags!: string[];

  @Column({ type: 'uuid', nullable: true })
  @Index()
  initiativeId!: string | null;

  @ManyToOne(() => InitiativeResource, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'initiativeId' })
  initiative!: InitiativeResource | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  confluencePageUrl!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt!: Date;
}
