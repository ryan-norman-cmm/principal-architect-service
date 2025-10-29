import { describe, it, expect } from 'vitest';
import { ADRTemplate } from './adr.template';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';
import type { ADRTemplateContext } from '@product-initiatives-api/architecture-decision-records-models';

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
      description: 'Decision on adopting microservices architecture for platform modernization',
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
      justification: ['Aligns with cloud-first strategy', 'Enables team scaling'],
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

    it('should include ADR title as h1', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('<h1>');
      expect(result).toContain('Microservices Architecture Decision');
    });

    it('should include all ADR sections', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('Document Information');
      expect(result).toContain('Overview');
      expect(result).toContain('Problem Statement');
      expect(result).toContain('Options Analysis');
      expect(result).toContain('Decision Outcome');
    });

    it('should include ADR ID and status', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('ADR-2025-001');
      expect(result).toContain('approved');
    });

    it('should include overview details', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('Scalability');
      expect(result).toContain('Team autonomy');
      expect(result).toContain('@jane.smith');
      expect(result).toContain('HIGH');
    });

    it('should include problem statement sections', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('Need to scale development teams independently');
      expect(result).toContain('Monolithic architecture limits velocity');
      expect(result).toContain('Should we migrate to microservices');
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
      expect(result).toContain('ADR-2025-001');
      expect(result).not.toContain('Decision Outcome');
    });

    it('should include tags when present', () => {
      const result = ADRTemplate.generate(mockContext);

      expect(result).toContain('architecture');
      expect(result).toContain('microservices');
    });
  });

  describe('generateTitle()', () => {
    it('should generate title from context', () => {
      const title = ADRTemplate.generateTitle(mockContext);

      expect(title).toBe('ADR-2025-001: Microservices Architecture Decision');
    });
  });
});
