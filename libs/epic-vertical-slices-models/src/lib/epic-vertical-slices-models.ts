// Epic Vertical Slices Models Library
// TypeScript interfaces matching epic-vertical-slices.schema.json

export interface EpicVerticalSlicesDocument {
  metadata: InitiativeMetadata;
  epics: EpicSlice[];
  sequencing_rationale?: SequencingRationale;
}

export interface InitiativeMetadata {
  initiative_name: string;
  initiative_id: string;
  total_epics: number;
  target_release?: string;
}

export interface EpicSlice {
  epic_id: string;
  epic_name: string;
  epic_type?: 'user_facing' | 'infrastructure' | 'enabling';
  value_proposition: ValueProposition;
  sequence_rationale: SequenceRationale;
  scope: EpicScope;
  success_metrics: SuccessMetrics;
  dependencies: Dependencies;
  release_strategy?: ReleaseStrategy;
}

export interface ValueProposition {
  user_story: string;
  business_impact: string;
  user_outcome: string;
  key_personas?: string[];
}

export interface SequenceRationale {
  priority_score: number;
  sequence_number?: number;
  sequencing_reason: string;
  scoring_breakdown?: ScoringBreakdown;
}

export interface ScoringBreakdown {
  user_value?: number;
  learning_potential?: number;
  technical_risk_reduction?: number;
  build_cost_inverse?: number;
  dependency_minimal?: number;
}

export interface EpicScope {
  included: ScopeIncluded;
  excluded: ScopeExcluded[];
  tradeoffs: ScopeTradeoff[];
}

export interface ScopeIncluded {
  user_capabilities?: string[];
  technical_components?: TechnicalComponents;
}

export interface TechnicalComponents {
  ui_screens?: string[];
  ui_components?: string[];
  services?: string[];
  integrations?: string[];
  workflows?: string[];
  fhir_resources?: string[];
}

export interface ScopeExcluded {
  capability: string;
  reason: string;
  deferred_to: string;
}

export interface ScopeTradeoff {
  decision: string;
  chosen_approach: string;
  alternatives_considered: string;
  when_to_revisit?: string;
}

export interface SuccessMetrics {
  leading_indicators: LeadingIndicator[];
  lagging_indicators: LaggingIndicator[];
  learning_objectives: LearningObjective[];
}

export interface LeadingIndicator {
  metric: string;
  target: string;
  measurement_method: string;
  measurement_frequency?: 'daily' | 'weekly' | 'per_sprint' | 'end_of_epic';
}

export interface LaggingIndicator {
  metric: string;
  target: string;
  measurement_method: string;
}

export interface LearningObjective {
  assumption: string;
  validation_method: string;
  success_criteria: string;
  impact_if_invalid: string;
  risk_level?: 'high' | 'medium' | 'low';
}

export interface Dependencies {
  prerequisite_epics: PrerequisiteEpic[];
  parallel_epics: ParallelEpic[];
  blocking_items: BlockingItem[];
}

export interface PrerequisiteEpic {
  epic_id?: string;
  reason?: string;
}

export interface ParallelEpic {
  epic_id?: string;
  coordination_needed?: string;
}

export interface BlockingItem {
  item: string;
  owner: string;
  status?: 'resolved' | 'in_progress' | 'at_risk' | 'blocked';
  impact: string;
}

export interface ReleaseStrategy {
  deployment_approach?:
    | 'feature_flag'
    | 'beta_practices'
    | 'gradual_rollout'
    | 'full_release';
  rollout_plan?: string;
  rollback_criteria?: string[];
}

export interface SequencingRationale {
  delivery_tracks?: DeliveryTrack[];
  key_principles?: string[];
}

export interface DeliveryTrack {
  track_name: string;
  purpose: string;
  epic_ids: string[];
  owning_teams?: string[];
}
