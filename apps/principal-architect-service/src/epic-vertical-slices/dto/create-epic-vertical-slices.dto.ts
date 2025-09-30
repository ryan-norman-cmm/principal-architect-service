import type { EpicVerticalSlicesDocument } from '@principal-architect-service/epic-vertical-slices-models';

// Simple DTO that matches the interface structure
// TypeScript types provide compile-time validation
export class CreateEpicVerticalSlicesDto implements EpicVerticalSlicesDocument {
  metadata!: {
    initiative_name: string;
    initiative_id: string;
    total_epics: number;
    target_release?: string;
  };

  epics!: Array<{
    epic_id: string;
    epic_name: string;
    epic_type?: 'user_facing' | 'infrastructure' | 'enabling';
    value_proposition: {
      user_story: string;
      business_impact: string;
      user_outcome: string;
      key_personas?: string[];
    };
    sequence_rationale: {
      priority_score: number;
      sequence_number?: number;
      sequencing_reason: string;
      scoring_breakdown?: {
        user_value?: number;
        learning_potential?: number;
        technical_risk_reduction?: number;
        build_cost_inverse?: number;
        dependency_minimal?: number;
      };
    };
    scope: {
      included: {
        user_capabilities?: string[];
        technical_components?: {
          ui_screens?: string[];
          ui_components?: string[];
          services?: string[];
          integrations?: string[];
          workflows?: string[];
          fhir_resources?: string[];
        };
      };
      excluded: Array<{
        capability: string;
        reason: string;
        deferred_to: string;
      }>;
      tradeoffs: Array<{
        decision: string;
        chosen_approach: string;
        alternatives_considered: string;
        when_to_revisit?: string;
      }>;
    };
    success_metrics: {
      leading_indicators: Array<{
        metric: string;
        target: string;
        measurement_method: string;
        measurement_frequency?:
          | 'daily'
          | 'weekly'
          | 'per_sprint'
          | 'end_of_epic';
      }>;
      lagging_indicators: Array<{
        metric: string;
        target: string;
        measurement_method: string;
      }>;
      learning_objectives: Array<{
        assumption: string;
        validation_method: string;
        success_criteria: string;
        impact_if_invalid: string;
        risk_level?: 'high' | 'medium' | 'low';
      }>;
    };
    dependencies: {
      prerequisite_epics: Array<{
        epic_id?: string;
        reason?: string;
      }>;
      parallel_epics: Array<{
        epic_id?: string;
        coordination_needed?: string;
      }>;
      blocking_items: Array<{
        item: string;
        owner: string;
        status?: 'resolved' | 'in_progress' | 'at_risk' | 'blocked';
        impact: string;
      }>;
    };
    release_strategy?: {
      deployment_approach?:
        | 'feature_flag'
        | 'beta_practices'
        | 'gradual_rollout'
        | 'full_release';
      rollout_plan?: string;
      rollback_criteria?: string[];
    };
  }>;

  sequencing_rationale?: {
    delivery_tracks?: Array<{
      track_name: string;
      purpose: string;
      epic_ids: string[];
      owning_teams?: string[];
    }>;
    key_principles?: string[];
  };
}
