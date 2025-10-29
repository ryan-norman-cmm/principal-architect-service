import { describe, it, expect } from 'vitest';
import { ADRToConfluenceMapper } from './adr-to-confluence.mapper';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';
import type { ArchitectureDecisionRecord } from './adr-to-confluence.mapper';

describe('ADRToConfluenceMapper', () => {
  const mockADR: ArchitectureDecisionRecord = {
    id: 'uuid-123',
    adrId: 'ADR-2025-001',
    title: 'Microservices Architecture Decision',
    status: ADRStatus.APPROVED,
    overview: {
      businessDrivers: ['Scalability'],
      strategicAlignment: ['Cloud-first'],
      owner: '@owner',
      priority: 'HIGH',
      description: 'Test description',
    },
    problemStatement: {
      need: 'Test need',
      challenge: 'Test challenge',
      decisionRequired: 'Test decision',
      successCriteria: {},
      constraints: {},
    },
    options: [
      {
        name: 'Option 1',
        overview: 'Overview 1',
        keyBenefits: ['Benefit 1'],
        keyRisks: ['Risk 1'],
      },
    ],
    evaluationCriteria: null,
    decisionOutcome: null,
    relatedInformation: null,
    implementationPlan: null,
    arbReview: null,
    decisionDate: null,
    supersededBy: null,
    tags: ['test'],
    initiativeId: null,
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-02-01'),
  };

  describe('mapToTemplateContext()', () => {
    it('should map ADR to template context', () => {
      const result = ADRToConfluenceMapper.mapToTemplateContext(mockADR);

      expect(result).toBeDefined();
      expect(result.adrId).toBe('ADR-2025-001');
      expect(result.title).toBe('Microservices Architecture Decision');
      expect(result.status).toBe(ADRStatus.APPROVED);
    });

    it('should map overview correctly', () => {
      const result = ADRToConfluenceMapper.mapToTemplateContext(mockADR);

      expect(result.overview).toEqual(mockADR.overview);
      expect(result.overview.businessDrivers).toEqual(['Scalability']);
      expect(result.overview.owner).toBe('@owner');
    });

    it('should map problem statement correctly', () => {
      const result = ADRToConfluenceMapper.mapToTemplateContext(mockADR);

      expect(result.problemStatement).toEqual(mockADR.problemStatement);
      expect(result.problemStatement.need).toBe('Test need');
    });

    it('should map options correctly', () => {
      const result = ADRToConfluenceMapper.mapToTemplateContext(mockADR);

      expect(result.options).toEqual(mockADR.options);
      expect(result.options).toHaveLength(1);
      expect(result.options[0].name).toBe('Option 1');
    });

    it('should map dates correctly', () => {
      const result = ADRToConfluenceMapper.mapToTemplateContext(mockADR);

      expect(result.updatedAt).toBeInstanceOf(Date);
      expect(result.updatedAt).toEqual(mockADR.updatedAt);
    });

    it('should handle null optional fields', () => {
      const result = ADRToConfluenceMapper.mapToTemplateContext(mockADR);

      expect(result.decisionOutcome).toBeNull();
      expect(result.arbReview).toBeNull();
      expect(result.implementationPlan).toBeNull();
      expect(result.decisionDate).toBeNull();
    });

    it('should map all fields', () => {
      const fullADR: ArchitectureDecisionRecord = {
        ...mockADR,
        decisionOutcome: {
          selectedOption: 'Option 1',
          justification: ['Reason 1'],
          stakeholders: {},
        },
        decisionDate: new Date('2025-03-01'),
      };

      const result = ADRToConfluenceMapper.mapToTemplateContext(fullADR);

      expect(result.decisionOutcome).toBeDefined();
      expect(result.decisionOutcome?.selectedOption).toBe('Option 1');
      expect(result.decisionDate).toBeInstanceOf(Date);
    });
  });

  describe('validateADR()', () => {
    it('should return empty array for valid ADR', () => {
      const errors = ADRToConfluenceMapper.validateADR(mockADR);

      expect(errors).toEqual([]);
    });

    it('should detect missing adrId', () => {
      const invalidADR = { ...mockADR, adrId: '' };
      const errors = ADRToConfluenceMapper.validateADR(invalidADR);

      expect(errors).toContain('ADR ID is required');
    });

    it('should detect missing title', () => {
      const invalidADR = { ...mockADR, title: '' };
      const errors = ADRToConfluenceMapper.validateADR(invalidADR);

      expect(errors).toContain('Title is required');
    });

    it('should detect missing overview', () => {
      const invalidADR = { ...mockADR, overview: null as any };
      const errors = ADRToConfluenceMapper.validateADR(invalidADR);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should detect missing problem statement', () => {
      const invalidADR = { ...mockADR, problemStatement: null as any };
      const errors = ADRToConfluenceMapper.validateADR(invalidADR);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should detect empty options array', () => {
      const invalidADR = { ...mockADR, options: [] };
      const errors = ADRToConfluenceMapper.validateADR(invalidADR);

      expect(errors).toContain('At least one option is required');
    });
  });
});
