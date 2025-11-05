import type { ProductRequirementsDocument } from '@product-initiatives-api/product-requirements-models';

// Simple DTO that matches the interface structure from the models library
// TypeScript types provide compile-time validation
export class CreateProductRequirementsDto
  implements ProductRequirementsDocument
{
  initiativeId!: string;

  project_metadata!: {
    project_name: string;
    document_version: string;
    created_date: string | null;
    last_modified?: string | null;
    author?: string | null;
    stakeholders?: string[];
    project_status?:
      | 'planning'
      | 'in_progress'
      | 'review'
      | 'approved'
      | 'implemented'
      | null;
  };

  feature_summary!: {
    description?: string | null;
    business_value?: string | null;
    target_audience?: string | null;
    success_metrics?: Array<{
      success_indicator: string;
      leading_indicators: string[];
      lagging_indicators: string[];
    }>;
    assumptions?: string[];
    constraints?: string[];
  };

  requirement_open_items!: Array<{
    open_item: string;
    section?: string | null;
    reason?: string | null;
    answer?: string | null;
    answered_by?: string | null;
    answered_on?: string | null;
    status: 'answered' | 'pending' | 'blocked' | 'resolved';
    priority?: 'high' | 'medium' | 'low' | null;
  }>;

  problem_and_solution!: {
    problem_statement?: string | null;
    proposed_solution?: string | null;
    alternative_solutions?: Array<{
      solution: string;
      pros?: string[];
      cons?: string[];
      reason_not_chosen?: string | null;
    }>;
    impact_if_not_implemented?: string | null;
    // Enhanced fields
    primary_sufferer?: {
      role: string;
      impact: string;
    };
    secondary_impact?: {
      stakeholders: string[];
      impact: string;
    };
    user_facing_capabilities?: string[];
    core_services?: string[];
    expected_benefits?: string[];
  };

  users_and_stakeholders!: {
    roles?: Array<{
      user_type: string;
      needs_to_do?: string | null;
      current_user_count?: number | string | null;
      future_user_count?: number | string | null;
      usage_frequency?: string | null;
      network_category?: string | null;
      pain_points?: string[];
      goals?: string[];
      primary_use_cases?: string[];
    }>;
    stakeholder_matrix?: Array<{
      stakeholder: string;
      role: string;
      influence?: 'high' | 'medium' | 'low';
      interest?: 'high' | 'medium' | 'low';
      communication_preference?: string | null;
    }>;
  };

  workflows!: Array<{
    id: string; // Pattern: ^workflow_[0-9]+$
    name: string;
    frequency?: string | number | null;
    volume?: string | number | null;
    starting_point?: string | null;
    success_endpoint?: string | null;
    failure_scenarios?: Array<{
      scenario: string;
      handling?: string | null;
    }>;
    steps?: Array<{
      step_number: number; // minimum: 1
      action: string;
      actor?: string | null;
      location?: string | null;
      information_needed?: string | string[] | null;
      common_issues?: string | string[] | null;
      duration?: string | number | null;
      prerequisites?: string[];
      validation_rules?: string[];
    }>;
    decision_points?: Array<{
      decision: string;
      information_needed: string;
      outcomes: string;
      decision_maker: string;
    }>;
    business_rules?: string[];
    performance_requirements?: {
      response_time?: string | null;
      throughput?: string | null;
      availability?: string | null;
    };
  }>;

  ui_requirements!: {
    pages_screens?: Array<{
      page_name: string;
      purpose?: string | null;
      user_roles?: string[];
      components?: Array<{
        component_type: string;
        description?: string | null;
        required?: boolean;
        validation_rules?: string[];
      }>;
      data_elements?: Array<{
        element: string;
        description: string;
        source?: string | null;
      }>;
      user_actions?: Array<{
        action: string;
        description: string;
      }>;
      wireframe_reference?: string | null;
      responsive_requirements?: string | null;
    }>;
    design_standards?: {
      style_guide?: string | null;
      accessibility_requirements?: string[];
      browser_support?: string[];
      mobile_requirements?: string | null;
    };
    user_experience?: {
      navigation_flow?: string | null;
      error_handling?: string[];
      loading_states?: string[];
      feedback_mechanisms?: string[];
    };
  };

  notifications!: {
    events?: Array<{
      event_name: string;
      notify_who?: string[];
      notification_methods?: (
        | 'in-app'
        | 'email'
        | 'sms'
        | 'push'
        | 'slack'
        | 'webhook'
      )[];
      description?: string | null;
      frequency?: string | null;
      template?: string | null;
      escalation_rules?: Array<{
        condition: string;
        action: string;
        delay?: string | null;
      }>;
    }>;
    notification_preferences?: {
      user_configurable?: boolean;
      default_settings?: Record<string, unknown> | null;
      opt_out_options?: string[];
    };
  };

  access_permissions!: {
    roles?: Array<{
      role_name: string;
      description?: string | null;
      permissions?: Array<{
        resource: string;
        actions: string[];
        conditions?: string[];
      }>;
      inheritance?: string[];
      restrictions?: string[];
    }>;
    authentication_requirements?: {
      method?: string | null;
      multi_factor?: boolean | null;
      session_timeout?: string | number | null;
      password_requirements?: string | null;
    };
    data_access_controls?: Array<{
      data_type: string;
      access_level: string;
      role_restrictions?: string[];
      audit_requirements?: boolean | null;
    }>;
  };

  services_integrations!: {
    internal_services?: Array<{
      service_name: string;
      purpose?: string | null;
      integration_type?: string | null;
      data_exchanged?: string[];
      frequency?: string | null;
      dependencies?: string[];
      sla_requirements?: string | null;
    }>;
    external_services?: Array<{
      service_name: string;
      vendor?: string | null;
      purpose?: string | null;
      integration_method?: string | null;
      authentication?: string | null;
      rate_limits?: string | null;
      cost_implications?: string | null;
      fallback_strategy?: string | null;
    }>;
    data_flows?: Array<{
      flow_name: string;
      source: string;
      destination: string;
      data_format?: string | null;
      transformation_required?: boolean | null;
      error_handling?: string | null;
    }>;
  };

  requirements_priority!: {
    must_have?: Array<{
      requirement: string;
      justification?: string | null;
      impact_if_missing?: string | null;
    }>;
    should_have?: Array<{
      requirement: string;
      business_value?: string | null;
      effort_estimate?: string | null;
    }>;
    could_have?: Array<{
      requirement: string;
      future_consideration?: boolean | null;
      conditions?: string | null;
    }>;
    wont_have?: Array<{
      requirement: string;
      reason_excluded?: string | null;
      future_release?: boolean | null;
    }>;
  };

  open_questions_risks!: {
    open_questions?: Array<{
      question: string;
      category?: string | null;
      owner?: string | null;
      due_date?: string | null;
      impact?: string | null;
      status?: 'open' | 'in_progress' | 'resolved';
    }>;
    risks?: Array<{
      risk_description: string;
      probability: 'high' | 'medium' | 'low';
      impact: 'high' | 'medium' | 'low';
      mitigation_strategy?: string | null;
      owner?: string | null;
      status?: 'identified' | 'mitigating' | 'resolved' | 'accepted';
    }>;
    dependencies?: Array<{
      dependency: string;
      type: 'internal' | 'external' | 'technical' | 'business';
      owner?: string | null;
      target_date?: string | null;
      risk_if_delayed?: string | null;
    }>;
  };

  appendix!: {
    references?: Array<{
      title: string;
      type: string;
      url?: string | null;
      description?: string | null;
    }>;
    glossary?: Array<{
      term: string;
      definition: string;
      context?: string | null;
    }>;
    mockups_wireframes?: Array<{
      name: string;
      type: 'mockup' | 'wireframe' | 'prototype';
      url?: string | null;
      description?: string | null;
      related_requirements?: string[];
    }>;
    technical_specifications?: Array<{
      specification: string;
      details: string;
      rationale?: string | null;
    }>;
    approval_history?: Array<{
      version: string;
      approved_by: string;
      approval_date: string;
      comments?: string | null;
    }>;
  };
}
