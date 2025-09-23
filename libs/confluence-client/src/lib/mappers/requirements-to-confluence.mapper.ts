import type { TemplateContext } from '../types/confluence.types';

export interface TechnicalRequirement {
  metadata?: {
    feature?: string;
    purpose?: string;
    status?: string;
    targetRelease?: string;
    businessRulesDocument?: string;
    productRequirements?: string;
    created?: string;
    approved?: string;
    technicalLead?: string;
    productManager?: string;
  };
  basicInfo?: {
    description?: string;
    priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    tags?: string[];
  };
  assumptions?: string[];
  constraints?: string[];
  dependencies?: string[];
  technicalSpecs?: {
    architecture?: string;
    technologies?: string[];
    constraints?: string[];
    dependencies?: string[];
  };
  functionalRequirements?: Array<{
    id?: string;
    description?: string;
    requirement?: string;
    priority?: string;
    status?: string;
  }>;
  nonFunctionalRequirements?: Array<{
    id?: string;
    category?: string;
    description?: string;
    requirement?: string;
    targetValue?: string;
    value?: string;
  }>;
}

export class RequirementsToConfluenceMapper {
  static mapToTemplateContext(
    requirement: TechnicalRequirement
  ): TemplateContext {
    const title = requirement.metadata?.feature || 'Technical Requirements';
    const description =
      requirement.basicInfo?.description || requirement.metadata?.purpose;

    const templateContext: TemplateContext = {
      title,
      description,
      functionalRequirements: requirement.functionalRequirements || [],
      nonFunctionalRequirements: requirement.nonFunctionalRequirements || [],
      technicalSpecs: {
        architecture: requirement.technicalSpecs?.architecture,
        technologies: requirement.technicalSpecs?.technologies || [],
        constraints: [
          ...(requirement.constraints || []),
          ...(requirement.technicalSpecs?.constraints || []),
        ],
        dependencies: [
          ...(requirement.dependencies || []),
          ...(requirement.technicalSpecs?.dependencies || []),
        ],
      },
      metadata: {},
    };

    if (requirement.metadata) {
      templateContext.metadata = {
        Feature: requirement.metadata.feature,
        Purpose: requirement.metadata.purpose,
        Status: requirement.metadata.status,
        Priority: requirement.basicInfo?.priority,
        'Target Release': requirement.metadata.targetRelease,
        'Business Rules Document': requirement.metadata.businessRulesDocument,
        'Product Requirements': requirement.metadata.productRequirements,
        Created: requirement.metadata.created,
        Approved: requirement.metadata.approved,
        'Technical Lead': requirement.metadata.technicalLead,
        'Product Manager': requirement.metadata.productManager,
        Tags: requirement.basicInfo?.tags?.join(', '),
      };

      // Remove undefined values
      Object.keys(templateContext.metadata).forEach(key => {
        if (
          templateContext.metadata &&
          templateContext.metadata[key] === undefined
        ) {
          delete templateContext.metadata[key];
        }
      });
    }

    if (requirement.assumptions && requirement.assumptions.length > 0) {
      if (!templateContext.metadata) templateContext.metadata = {};
      templateContext.metadata['Assumptions'] =
        requirement.assumptions.join('; ');
    }

    return templateContext;
  }

  static validateRequirement(requirement: TechnicalRequirement): string[] {
    const errors: string[] = [];

    if (!requirement.metadata?.feature) {
      errors.push('Feature name is required');
    }

    if (!requirement.basicInfo?.description && !requirement.metadata?.purpose) {
      errors.push('Description or purpose is required');
    }

    if (!requirement.basicInfo?.priority) {
      errors.push('Priority is required');
    }

    return errors;
  }

  static sanitizeForConfluence(text: string): string {
    if (!text) return '';

    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
