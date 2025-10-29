import { describe, it, expect } from 'vitest';
import { ADRTemplate } from './adr.template';
import {
  ADRStatus,
  type ADRTemplateContext,
} from '@product-initiatives-api/architecture-decision-records-models';

describe('ADRTemplate', () => {
  const mockContext: ADRTemplateContext = {
    adrId: 'ADR-2025-001',
    title: 'Microservices Architecture Decision',
    status: ADRStatus.APPROVED,
    overview: {
      businessDrivers: ['Scalability', 'Team autonomy'],
      strategicAlignment: ['Cloud-first strategy'],
      owner: '@jane.smith',
      priority: 'HIGH',
      description:
        'Decision on adopting microservices architecture for platform modernization',
    },
    problemStatement: {
      need: 'Need to scale development teams independently',
      challenge: 'Monolithic architecture limits velocity',
      decisionRequired: 'Should we migrate to microservices',
      successCriteria: {
        technicalMetrics: ['P99 latency < 200ms'],
      },
      constraints: {
        timeline: ['Q2 2025'],
      },
    },
    options: [
      {
        name: 'Microservices',
        overview: 'Decompose into independent services',
        keyBenefits: ['Independent scaling', 'Technology diversity'],
        keyRisks: ['Increased complexity', 'Operational overhead'],
      },
      {
        name: 'Modular Monolith',
        overview: 'Refactor into well-defined modules',
        keyBenefits: ['Simpler deployment', 'Lower operational cost'],
        keyRisks: ['Limited scaling flexibility'],
      },
    ],
    evaluationCriteria: null,
    decisionOutcome: {
      selectedOption: 'Microservices',
      justification: [
        'Aligns with cloud-first strategy',
        'Enables team scaling',
      ],
      stakeholders: {
        decisionMakers: ['@cto'],
        consulted: ['@tech-lead'],
      },
    },
    arbReview: null,
    implementationPlan: null,
    relatedInformation: null,
    tags: ['architecture', 'microservices'],
    decisionDate: new Date('2025-02-15'),
    supersededBy: null,
    updatedAt: new Date('2025-02-15'),
  };

  describe('generate()', () => {
    it('should produce valid Confluence storage format', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should include metadata table with all required fields', () => {
      const result = ADRTemplate.generate(mockContext);

      // Check for all metadata table fields using Confluence highlight-grey class with <th> tags
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Title</strong></th>'
      );
      expect(result).toContain('Microservices Architecture Decision');
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Business Drivers</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Strategic Alignment</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Scope</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Status</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Owner</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Contributors</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Priority</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Due Date</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Approved</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Approval Date</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Decision</strong></th>'
      );
    });

    it('should include all ADR sections', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('Overview');
      expect(result).toContain('Problem Statement');
      expect(result).toContain('Options');
      expect(result).toContain('Decision Outcome');
    });

    it('should include status with color styling', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('approved');
      expect(result).toContain('background-color: #36b37e');
    });

    it('should include overview details', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('Scalability');
      expect(result).toContain('Team autonomy');
      expect(result).toContain('@jane.smith');
      expect(result).toContain('HIGH');
    });

    it('should include problem statement in table format', () => {
      const result = ADRTemplate.generate(mockContext);

      // Check for Problem Statement table structure with Description row
      expect(result).toContain('<h2>Problem Statement</h2>');
      expect(result).toContain(
        '<th class="highlight-red" data-highlight-colour="red"><strong>Description</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-red" data-highlight-colour="red"><strong>Success Criteria</strong></th>'
      );
      expect(result).toContain(
        '<th class="highlight-red" data-highlight-colour="red"><strong>Constraints</strong></th>'
      );

      // Check for content
      expect(result).toContain('Need to scale development teams independently');
      expect(result).toContain('Monolithic architecture limits velocity');
      expect(result).toContain('Should we migrate to microservices');
    });

    it('should include evaluation criteria table when present', () => {
      const contextWithCriteria: ADRTemplateContext = {
        ...mockContext,
        evaluationCriteria: {
          performance: 'Must handle 10k requests/sec',
          scalability: ['Horizontal scaling', 'Auto-scaling support'],
          cost: {
            development: ['Initial investment: $100k'],
            operational: ['Monthly: $5k'],
          },
        },
      };
      const result = ADRTemplate.generate(contextWithCriteria);

      expect(result).toContain('<h2>Evaluation Criteria</h2>');
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Performance</strong></th>'
      );
      expect(result).toContain('Must handle 10k requests/sec');
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Scalability</strong></th>'
      );
      expect(result).toContain('Horizontal scaling');
      expect(result).toContain(
        '<th class="highlight-grey" data-highlight-colour="grey"><strong>Cost</strong></th>'
      );
    });

    it('should not include evaluation criteria section when null or empty', () => {
      const result = ADRTemplate.generate(mockContext);
      expect(result).not.toContain('<h2>Evaluation Criteria</h2>');
    });

    it('should include all options with benefits and risks', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('Microservices');
      expect(result).toContain('Modular Monolith');
      expect(result).toContain('Independent scaling');
      expect(result).toContain('Increased complexity');
      expect(result).toContain('Simpler deployment');
    });

    it('should include decision outcome when present', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('Decision Outcome');
      expect(result).toContain('Selected Option');
      expect(result).toContain('Microservices');
      expect(result).toContain('Aligns with cloud-first strategy');
    });

    it('should handle missing optional fields gracefully', () => {
      const minimalContext: ADRTemplateContext = {
        ...mockContext,
        evaluationCriteria: null,
        decisionOutcome: null,
        arbReview: null,
        implementationPlan: null,
        relatedInformation: null,
        decisionDate: null,
        supersededBy: null,
      };

      const result = ADRTemplate.generate(minimalContext);

      expect(result).toBeDefined();
      expect(result).toContain('Microservices Architecture Decision');
      expect(result).not.toContain('Decision Outcome');
      // Decision field should not appear when decisionOutcome is null
      expect(result).not.toContain(
        '<td class="highlight-grey" data-highlight-colour="grey">Decision</td>'
      );
    });

    it('should include tags when present', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('architecture');
      expect(result).toContain('microservices');
    });

    it('should show "Yes" for approved status in Approved field', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('approved');
      // The Approved field should show "Yes"
      expect(result).toMatch(
        /<th class="highlight-grey" data-highlight-colour="grey"><strong>Approved<\/strong><\/th>[\s\S]*?<td>Yes<\/td>/
      );
    });

    it('should show "No" for rejected status in Approved field', () => {
      const rejectedContext: ADRTemplateContext = {
        ...mockContext,
        status: ADRStatus.REJECTED,
      };
      const result = ADRTemplate.generate(rejectedContext);

      expect(result).toContain('rejected');
      // The Approved field should show "No"
      expect(result).toMatch(
        /<th class="highlight-grey" data-highlight-colour="grey"><strong>Approved<\/strong><\/th>[\s\S]*?<td>No<\/td>/
      );
    });

    it('should show empty string for pending/draft status in Approved field', () => {
      const draftContext: ADRTemplateContext = {
        ...mockContext,
        status: ADRStatus.DRAFT,
      };
      const result = ADRTemplate.generate(draftContext);

      expect(result).toContain('draft');
      // The Approved field should be empty
      expect(result).toMatch(
        /<th class="highlight-grey" data-highlight-colour="grey"><strong>Approved<\/strong><\/th>[\s\S]*?<td><\/td>/
      );
    });
  });

  describe('generateTitle()', () => {
    it('should generate title from context', () => {
      const title = ADRTemplate.generateTitle(mockContext);

      expect(title).toBe('ADR-2025-001: Microservices Architecture Decision');
    });
  });
});
