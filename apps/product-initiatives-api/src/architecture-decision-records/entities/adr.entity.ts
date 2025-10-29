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
import { ADRStatus } from '../enums/adr-status.enum';
import { ADROverview } from '../interfaces/adr-overview.interface';
import { ADRProblemStatement } from '../interfaces/adr-problem-statement.interface';
import { ADROption } from '../interfaces/adr-option.interface';
import { ADRDecisionOutcome } from '../interfaces/adr-decision-outcome.interface';
import { ADRARBReview } from '../interfaces/adr-arb-review.interface';
import { ADRImplementationPlan } from '../interfaces/adr-implementation-plan.interface';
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
  evaluationCriteria!: Record<string, unknown> | null;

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

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt!: Date;
}
