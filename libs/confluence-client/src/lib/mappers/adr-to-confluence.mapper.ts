import type {
  ADRStatus,
  ADROverview,
  ADRProblemStatement,
  ADROption,
  ADRDecisionOutcome,
  ADRARBReview,
  ADRImplementationPlan,
  ADRTemplateContext,
  EvaluationCriteriaMap,
} from '@product-initiatives-api/architecture-decision-records-models';

// Define the ADR entity type for mapping
export interface ArchitectureDecisionRecord {
  id: string;
  adrId: string;
  title: string;
  status: ADRStatus;
  overview: ADROverview;
  problemStatement: ADRProblemStatement;
  options: ADROption[];
  evaluationCriteria: Record<string, unknown> | null;
  decisionOutcome: ADRDecisionOutcome | null;
  arbReview: ADRARBReview | null;
  implementationPlan: ADRImplementationPlan | null;
  relatedInformation: {
    dependencies?: Array<{
      dependency: string;
      details: string;
      status: string;
    }>;
    references?: Array<{ reference: string; link: string; type: string }>;
  } | null;
  decisionDate: Date | null;
  supersededBy: string | null;
  tags: string[];
  initiativeId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class ADRToConfluenceMapper {
  /**
   * Maps an ADR entity to a Confluence template context
   */
  static mapToTemplateContext(
    adr: ArchitectureDecisionRecord
  ): ADRTemplateContext {
    return {
      adrId: adr.adrId,
      title: adr.title,
      status: adr.status,
      overview: adr.overview,
      problemStatement: adr.problemStatement,
      options: adr.options,
      evaluationCriteria:
        adr.evaluationCriteria as EvaluationCriteriaMap | null,
      decisionOutcome: adr.decisionOutcome,
      arbReview: adr.arbReview,
      implementationPlan: adr.implementationPlan,
      relatedInformation: adr.relatedInformation,
      tags: adr.tags,
      decisionDate: adr.decisionDate
        ? new Date(adr.decisionDate)
        : adr.decisionDate,
      supersededBy: adr.supersededBy,
      updatedAt: new Date(adr.updatedAt),
    };
  }

  /**
   * Validates an ADR for Confluence publication
   * Returns an array of validation error messages
   */
  static validateADR(adr: ArchitectureDecisionRecord): string[] {
    const errors: string[] = [];

    // Required fields
    if (!adr.adrId || adr.adrId.trim() === '') {
      errors.push('ADR ID is required');
    }

    if (!adr.title || adr.title.trim() === '') {
      errors.push('Title is required');
    }

    if (!adr.overview) {
      errors.push('Overview is required');
    } else {
      if (
        !adr.overview.businessDrivers ||
        adr.overview.businessDrivers.length === 0
      ) {
        errors.push('At least one business driver is required');
      }
      if (
        !adr.overview.strategicAlignment ||
        adr.overview.strategicAlignment.length === 0
      ) {
        errors.push('At least one strategic alignment is required');
      }
      if (!adr.overview.owner || adr.overview.owner.trim() === '') {
        errors.push('Owner is required');
      }
      if (!adr.overview.description || adr.overview.description.trim() === '') {
        errors.push('Overview description is required');
      }
    }

    if (!adr.problemStatement) {
      errors.push('Problem statement is required');
    } else {
      if (
        !adr.problemStatement.need ||
        adr.problemStatement.need.trim() === ''
      ) {
        errors.push('Problem statement need is required');
      }
      if (
        !adr.problemStatement.challenge ||
        adr.problemStatement.challenge.trim() === ''
      ) {
        errors.push('Problem statement challenge is required');
      }
      if (
        !adr.problemStatement.decisionRequired ||
        adr.problemStatement.decisionRequired.trim() === ''
      ) {
        errors.push('Problem statement decision required is required');
      }
    }

    if (!adr.options || adr.options.length === 0) {
      errors.push('At least one option is required');
    }

    return errors;
  }
}
