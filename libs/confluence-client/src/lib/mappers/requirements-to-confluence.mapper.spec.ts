import { describe, it, expect } from 'vitest';
import {
  RequirementsToConfluenceMapper,
  type TechnicalRequirement,
} from './requirements-to-confluence.mapper';

describe('RequirementsToConfluenceMapper', () => {
  describe('mapToTemplateContext', () => {
    it('should map complete requirement to template context', () => {
      const requirement: TechnicalRequirement = {
        metadata: {
          feature: 'User Authentication',
          purpose: 'Enable secure user login',
          status: 'Draft',
          priority: 'High',
          targetRelease: 'v2.1',
          technicalLead: 'John Doe',
          productManager: 'Jane Smith',
        },
        basicInfo: {
          description: 'Implement OAuth2 authentication system',
          priority: 'High',
          tags: ['security', 'auth'],
        },
        functionalRequirements: [
          {
            id: 'FR-001',
            description: 'User can login with OAuth2',
            priority: 'High',
            status: 'Draft',
          },
        ],
        nonFunctionalRequirements: [
          {
            id: 'NFR-001',
            category: 'Security',
            description: 'System must use HTTPS',
            targetValue: '100%',
          },
        ],
        assumptions: ['OAuth provider is available'],
        constraints: ['Must comply with GDPR'],
        dependencies: ['External OAuth provider'],
      };

      const context =
        RequirementsToConfluenceMapper.mapToTemplateContext(requirement);

      expect(context.title).toBe('User Authentication');
      expect(context.description).toBe(
        'Implement OAuth2 authentication system'
      );
      expect(context.functionalRequirements).toHaveLength(1);
      expect(context.nonFunctionalRequirements).toHaveLength(1);
      expect(context.technicalSpecs?.constraints).toContain(
        'Must comply with GDPR'
      );
      expect(context.technicalSpecs?.dependencies).toContain(
        'External OAuth provider'
      );
      expect(context.metadata?.Feature).toBe('User Authentication');
      expect(context.metadata?.Priority).toBe('High');
      expect(context.metadata?.Tags).toBe('security, auth');
      expect(context.metadata?.Assumptions).toBe('OAuth provider is available');
    });

    it('should handle minimal requirement data', () => {
      const requirement: TechnicalRequirement = {
        metadata: {
          feature: 'Minimal Feature',
        },
        basicInfo: {
          description: 'Basic description',
          priority: 'Low',
        },
      };

      const context =
        RequirementsToConfluenceMapper.mapToTemplateContext(requirement);

      expect(context.title).toBe('Minimal Feature');
      expect(context.description).toBe('Basic description');
      expect(context.functionalRequirements).toEqual([]);
      expect(context.nonFunctionalRequirements).toEqual([]);
      expect(context.technicalSpecs?.constraints).toEqual([]);
      expect(context.technicalSpecs?.dependencies).toEqual([]);
    });

    it('should use purpose as description fallback', () => {
      const requirement: TechnicalRequirement = {
        metadata: {
          feature: 'Test Feature',
          purpose: 'Test Purpose',
        },
        basicInfo: {
          priority: 'Medium',
        },
      };

      const context =
        RequirementsToConfluenceMapper.mapToTemplateContext(requirement);

      expect(context.description).toBe('Test Purpose');
    });

    it('should filter out undefined metadata values', () => {
      const requirement: TechnicalRequirement = {
        metadata: {
          feature: 'Test Feature',
          purpose: 'Test Purpose',
          targetRelease: undefined,
          technicalLead: 'John Doe',
        },
        basicInfo: {
          description: 'Test description',
          priority: 'Low',
        },
      };

      const context =
        RequirementsToConfluenceMapper.mapToTemplateContext(requirement);

      expect(context.metadata).toBeDefined();
      expect(context.metadata!['Target Release']).toBeUndefined();
      expect(context.metadata!['Technical Lead']).toBe('John Doe');
    });
  });

  describe('validateRequirement', () => {
    it('should return no errors for valid requirement', () => {
      const requirement: TechnicalRequirement = {
        metadata: {
          feature: 'Valid Feature',
        },
        basicInfo: {
          description: 'Valid description',
          priority: 'High',
        },
      };

      const errors =
        RequirementsToConfluenceMapper.validateRequirement(requirement);

      expect(errors).toEqual([]);
    });

    it('should return errors for missing required fields', () => {
      const requirement: TechnicalRequirement = {};

      const errors =
        RequirementsToConfluenceMapper.validateRequirement(requirement);

      expect(errors).toContain('Feature name is required');
      expect(errors).toContain('Description or purpose is required');
      expect(errors).toContain('Priority is required');
    });

    it('should accept purpose as description alternative', () => {
      const requirement: TechnicalRequirement = {
        metadata: {
          feature: 'Valid Feature',
          purpose: 'Valid purpose',
        },
        basicInfo: {
          priority: 'High',
        },
      };

      const errors =
        RequirementsToConfluenceMapper.validateRequirement(requirement);

      expect(errors).not.toContain('Description or purpose is required');
    });
  });

  describe('sanitizeForConfluence', () => {
    it('should escape HTML entities', () => {
      const text =
        '<script>alert("test")</script> & "quotes" & \'apostrophes\'';
      const sanitized =
        RequirementsToConfluenceMapper.sanitizeForConfluence(text);

      expect(sanitized).toBe(
        '&lt;script&gt;alert(&quot;test&quot;)&lt;/script&gt; &amp; &quot;quotes&quot; &amp; &#39;apostrophes&#39;'
      );
    });

    it('should handle empty string', () => {
      const sanitized =
        RequirementsToConfluenceMapper.sanitizeForConfluence('');

      expect(sanitized).toBe('');
    });

    it('should handle null/undefined input', () => {
      expect(
        RequirementsToConfluenceMapper.sanitizeForConfluence(null as any)
      ).toBe('');
      expect(
        RequirementsToConfluenceMapper.sanitizeForConfluence(undefined as any)
      ).toBe('');
    });
  });
});
