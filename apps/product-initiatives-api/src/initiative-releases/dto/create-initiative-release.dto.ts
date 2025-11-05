// DTO that accepts the complete InitiativeRelease schema
// TypeScript provides compile-time structure validation
export class CreateInitiativeReleaseDto {
  confluencePageUrl?: string;

  metadata!: {
    initiative_name: string;
    initiative_id: string;
    total_releases: number;
    target_release: string;
    created?: string;
    last_updated?: string;
  };

  release_overview!: {
    summary_table: Array<{
      release_id: string;
      name: string;
      sequence_number: number;
      priority_score: number;
      user_capability: string;
      category: 'MVP' | 'CONDITIONAL' | 'DEFER';
      dependencies?: string;
    }>;
    key_insights: {
      fastest_path?: string;
      optional_enhancements?: string[];
      critical_blockers?: Array<{
        blocker: string;
        blocks_release: string;
      }>;
      decision_gates?: Array<{
        after_release: string;
        decision: string;
        condition: string;
      }>;
    };
  };

  releases!: Array<{
    release_id: string;
    name: string;
    category: 'MVP' | 'CONDITIONAL' | 'DEFER';
    priority_score: number;
    scoring_breakdown?: {
      user_value?: number;
      learning_potential?: number;
      technical_risk_reduction?: number;
      dependency_minimal?: number;
    };
    value_summary: string;
    scope: {
      user_capabilities: string[];
      excluded_capabilities?: Array<{
        capability: string;
        reason: string;
        deferred_to: string;
      }>;
    };
    validation: {
      hypothesis: string;
      metrics: Array<{
        metric: string;
        target: string;
        frequency: 'daily' | 'weekly' | 'end_of_release';
      }>;
      success_criteria?: string;
      failure_action?: string;
    };
    technical_surface?: {
      integrations?: string[];
      fhir_resources?: string[];
      workflows?: string[];
      biggest_risk?: {
        risk: string;
        mitigation: string;
      };
    };
    delivery?: {
      deployment_approach?:
        | 'feature_flag'
        | 'beta_practices'
        | 'gradual_rollout'
        | 'full_release';
      rollback_criteria?: string[];
    };
    sequencing_rationale?: string;
    dependencies?: {
      prerequisite_releases?: string[];
      parallel_releases?: string[];
      blocking_items?: Array<{
        item: string;
        owner: string;
        impact: string;
      }>;
    };
  }>;
}
