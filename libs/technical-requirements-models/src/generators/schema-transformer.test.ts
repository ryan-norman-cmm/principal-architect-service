// Schema Transformer Tests - TDD for dynamic schema handling with defaults

import { SchemaTransformer } from './schema-transformer';
import { SchemaRegistry } from '../schema-registry';

describe('SchemaTransformer', () => {
  beforeAll(async () => {
    await SchemaRegistry.initialize();
  });

  describe('generateDefaultsForSchema', () => {
    it('should generate default values for all required fields in TechnicalRequirement schema', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      // Should have all required top-level fields
      expect(defaults).toHaveProperty('metadata');
      expect(defaults).toHaveProperty('assumptions');
      expect(defaults).toHaveProperty('problemSolutionContext');
      expect(defaults).toHaveProperty('securityAuthentication');
      expect(defaults).toHaveProperty('serviceDependencies');
      expect(defaults).toHaveProperty('healthcareStandards');
      expect(defaults).toHaveProperty('workflowOrchestration');
      expect(defaults).toHaveProperty('eventsNotifications');
      expect(defaults).toHaveProperty('uiTechnicalRequirements');
      expect(defaults).toHaveProperty('performanceScale');
      expect(defaults).toHaveProperty('testingQuality');
      expect(defaults).toHaveProperty('risksMitigations');
      expect(defaults).toHaveProperty('openQuestions');
    });

    it('should generate proper defaults for metadata object', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      expect(defaults.metadata).toHaveProperty('feature');
      expect(defaults.metadata).toHaveProperty('purpose');
      expect(defaults.metadata).toHaveProperty('targetRelease');
      expect(defaults.metadata).toHaveProperty('status');
      expect(defaults.metadata).toHaveProperty('created');
      expect(defaults.metadata).toHaveProperty('technicalLead');
      expect(defaults.metadata).toHaveProperty('productManager');

      expect(defaults.metadata.status).toBe('Draft');
      expect(defaults.metadata.created).toMatch(/^\d{4}-\d{2}-\d{2}$/); // YYYY-MM-DD format
    });

    it('should generate defaults that respect minLength constraints', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      // Check that fields with minLength requirements have sufficiently long defaults
      expect(
        defaults.problemSolutionContext.businessProblem.length
      ).toBeGreaterThanOrEqual(20);
      expect(
        defaults.problemSolutionContext.highLevelTechnicalApproach.length
      ).toBeGreaterThanOrEqual(20);
      expect(
        defaults.problemSolutionContext.keyTechnicalChallenges.length
      ).toBeGreaterThanOrEqual(20);
      expect(
        defaults.problemSolutionContext.solutionArchitecture.length
      ).toBeGreaterThanOrEqual(20);
    });

    it('should generate contextual defaults based on field names', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      expect(defaults.problemSolutionContext.businessProblem).toContain(
        'problem'
      );
      expect(
        defaults.problemSolutionContext.highLevelTechnicalApproach
      ).toContain('approach');
      expect(defaults.problemSolutionContext.keyTechnicalChallenges).toContain(
        'challenges'
      );
      expect(defaults.problemSolutionContext.solutionArchitecture).toContain(
        'architecture'
      );
    });

    it('should generate empty arrays for array-type fields', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      expect(Array.isArray(defaults.assumptions)).toBe(true);
      expect(defaults.assumptions).toHaveLength(0);
    });

    it('should generate nested object defaults', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      expect(typeof defaults.problemSolutionContext).toBe('object');
      expect(defaults.problemSolutionContext).toHaveProperty('businessProblem');
      expect(defaults.problemSolutionContext).toHaveProperty(
        'proposedSolution'
      );
      expect(
        Array.isArray(defaults.problemSolutionContext.successCriteria)
      ).toBe(true);
    });
  });

  describe('transformInputWithDefaults', () => {
    it('should merge simple input with generated defaults', () => {
      const simpleInput = {
        title: 'User Authentication System',
        description: 'OAuth2 integration for secure login',
        status: 'Review',
      };

      const result = SchemaTransformer.transformInputWithDefaults(
        'TechnicalRequirement',
        simpleInput
      );

      // Should preserve input values
      expect(result.metadata.feature).toBe('User Authentication System');
      expect(result.metadata.purpose).toBe(
        'OAuth2 integration for secure login'
      );
      expect(result.metadata.status).toBe('Review');

      // Should add defaults for missing fields
      expect(result).toHaveProperty('assumptions');
      expect(result).toHaveProperty('problemSolutionContext');
      expect(result.metadata).toHaveProperty('created');
      expect(result.metadata).toHaveProperty('technicalLead');
    });

    it('should handle nested metadata input', () => {
      const inputWithMetadata = {
        title: 'Payment Processing',
        metadata: {
          feature: 'Payment Gateway Integration',
          technicalLead: 'John Doe',
          targetRelease: 'v2.1.0',
        },
      };

      const result = SchemaTransformer.transformInputWithDefaults(
        'TechnicalRequirement',
        inputWithMetadata
      );

      // Should use provided metadata values
      expect(result.metadata.feature).toBe('Payment Gateway Integration');
      expect(result.metadata.technicalLead).toBe('John Doe');
      expect(result.metadata.targetRelease).toBe('v2.1.0');

      // Should still provide defaults for missing metadata fields
      expect(result.metadata).toHaveProperty('created');
      expect(result.metadata).toHaveProperty('productManager');
    });

    it('should preserve provided complex objects', () => {
      const inputWithComplexData = {
        title: 'API Gateway',
        assumptions: [
          'External service is available',
          'Rate limiting is required',
        ],
        problemSolutionContext: {
          businessProblem: 'Multiple API endpoints need centralization',
          proposedSolution: 'Implement API Gateway with routing',
          successCriteria: ['99.9% uptime', 'Sub-100ms latency'],
          businessRules: [],
        },
      };

      const result = SchemaTransformer.transformInputWithDefaults(
        'TechnicalRequirement',
        inputWithComplexData
      );

      // Should preserve provided arrays and objects
      expect(result.assumptions).toEqual([
        'External service is available',
        'Rate limiting is required',
      ]);
      expect(result.problemSolutionContext.businessProblem).toBe(
        'Multiple API endpoints need centralization'
      );
      expect(result.problemSolutionContext.successCriteria).toEqual([
        '99.9% uptime',
        'Sub-100ms latency',
      ]);

      // Should still provide defaults for other fields
      expect(result).toHaveProperty('securityAuthentication');
      expect(result).toHaveProperty('serviceDependencies');
    });
  });

  describe('validateTransformedData', () => {
    it('should validate transformed data against full schema', () => {
      const simpleInput = {
        title: 'Test Feature',
        description: 'Test description',
      };

      const transformed = SchemaTransformer.transformInputWithDefaults(
        'TechnicalRequirement',
        simpleInput
      );

      const validation = SchemaTransformer.validateTransformedData(
        'TechnicalRequirement',
        transformed
      );

      expect(validation.success).toBe(true);
      if (validation.success) {
        expect(validation.data).toHaveProperty('metadata');
        expect(validation.data).toHaveProperty('assumptions');
      }
    });

    it('should reject invalid data even after transformation', () => {
      const invalidInput = {
        title: 'Test Feature',
        metadata: {
          status: 'InvalidStatus', // Not in enum
        },
      };

      const transformed = SchemaTransformer.transformInputWithDefaults(
        'TechnicalRequirement',
        invalidInput
      );

      const validation = SchemaTransformer.validateTransformedData(
        'TechnicalRequirement',
        transformed
      );

      expect(validation.success).toBe(false);
    });
  });

  describe('getFlexibleSchema', () => {
    it('should return a partial schema that accepts minimal input', () => {
      const flexibleSchema = SchemaTransformer.getFlexibleSchema(
        'TechnicalRequirement'
      );

      // Should accept minimal input
      const minimalInput = {
        title: 'Test Feature',
      };

      const result = flexibleSchema.safeParse(minimalInput);
      expect(result.success).toBe(true);
    });

    it('should still validate provided fields', () => {
      const flexibleSchema = SchemaTransformer.getFlexibleSchema(
        'TechnicalRequirement'
      );

      // Should reject invalid enum values
      const invalidInput = {
        title: 'Test Feature',
        status: 'InvalidStatus',
      };

      const result = flexibleSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });
  });

  describe('pattern-aware default generation', () => {
    it('should generate storage growth rate patterns correctly', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      // Check that storage growth rate fields match the expected pattern
      const storageField =
        defaults.performanceScale?.growthProjections?.[0]?.storageGrowthRate;
      expect(storageField).toMatch(
        /^\d+(\.\d+)?\s*(KB|MB|GB|TB)\s+per\s+(day|week|month|year)$/
      );
    });

    it('should generate valid defaults for hot storage requirement patterns', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      // Check that hot storage requirement fields match the expected pattern
      const hotStorageField =
        defaults.performanceScale?.growthProjections?.[0]
          ?.hotStorageRequirement;
      expect(hotStorageField).toMatch(
        /^\d+(\.\d+)?\s*(KB|MB|GB|TB)\s+per\s+(day|week|month|year)$/
      );
    });

    it('should handle URL pattern fields', () => {
      // Test pattern-aware generation for URL-like patterns
      // This would be tested with actual URL pattern fields from the schema
      expect(true).toBe(true); // Placeholder - will implement when we see URL patterns
    });
  });

  describe('array defaults with item validation', () => {
    it('should generate array items that meet minLength constraints', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      // Check workflow definitions array has items with valid string lengths
      const workflowDefs = defaults.workflowOrchestration?.workflowDefinitions;
      expect(Array.isArray(workflowDefs)).toBe(true);
      expect(workflowDefs.length).toBeGreaterThan(0);

      // Each workflow definition should have string fields meeting minLength
      workflowDefs.forEach((def: any) => {
        expect(def.humanTasks).toBeDefined();
        expect(typeof def.humanTasks).toBe('string');
        expect(def.humanTasks.length).toBeGreaterThanOrEqual(5);

        expect(def.errorPaths).toBeDefined();
        expect(typeof def.errorPaths).toBe('string');
        expect(def.errorPaths.length).toBeGreaterThanOrEqual(5);
      });
    });

    it('should generate multiple array items for better validation coverage', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      // Arrays should have multiple items (not just empty arrays)
      const workflowDefs = defaults.workflowOrchestration?.workflowDefinitions;
      expect(workflowDefs.length).toBeGreaterThanOrEqual(3);

      const growthProjections = defaults.performanceScale?.growthProjections;
      expect(growthProjections.length).toBeGreaterThanOrEqual(3);
    });

    it('should create varied content in array items', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );

      const workflowDefs = defaults.workflowOrchestration?.workflowDefinitions;

      // Array items should have varied content (not identical)
      const humanTasks = workflowDefs.map((def: any) => def.humanTasks);
      const uniqueValues = new Set(humanTasks);
      expect(uniqueValues.size).toBeGreaterThan(1); // Should have different values
    });
  });

  describe('comprehensive validation compliance', () => {
    it('should generate defaults that pass full schema validation without any errors', () => {
      const defaults = SchemaTransformer.generateDefaultsForSchema(
        'TechnicalRequirement'
      );
      const validation = SchemaTransformer.validateTransformedData(
        'TechnicalRequirement',
        defaults
      );

      if (!validation.success) {
        console.error(
          'Validation errors:',
          validation.error.issues.map(e => `${e.path.join('.')}: ${e.message}`)
        );
      }

      expect(validation.success).toBe(true);
    });

    it('should handle complex nested structures with validation requirements', () => {
      const simpleInput = {
        title: 'Complex Feature Test',
        description: 'Testing complex nested validation requirements',
      };

      const transformed = SchemaTransformer.transformInputWithDefaults(
        'TechnicalRequirement',
        simpleInput
      );
      const validation = SchemaTransformer.validateTransformedData(
        'TechnicalRequirement',
        transformed
      );

      if (!validation.success) {
        console.error(
          'Complex validation errors:',
          validation.error.issues.map(e => `${e.path.join('.')}: ${e.message}`)
        );
      }

      expect(validation.success).toBe(true);
    });
  });

  describe('MCP input schema validation', () => {
    it('should exclude ID fields from the create input schema', () => {
      const mcpSchema = SchemaTransformer.generateMCPInputSchema(
        'TechnicalRequirement'
      );

      // Should not have id or _id in properties
      expect(mcpSchema.properties).not.toHaveProperty('id');
      expect(mcpSchema.properties).not.toHaveProperty('_id');

      // Should not have id or _id in required fields
      const required = mcpSchema.required as string[];
      expect(required).not.toContain('id');
      expect(required).not.toContain('_id');

      // Verify basic input fields are present
      expect(mcpSchema.properties).toHaveProperty('title');
      expect(mcpSchema.properties).toHaveProperty('description');
      expect(required).toContain('title');
      expect(required).toContain('description');
    });

    it('should generate schema suitable for create operations without ID suggestions', () => {
      const mcpSchema = SchemaTransformer.generateMCPInputSchema(
        'TechnicalRequirement'
      );

      // Convert to JSON string to check for any ID mentions in descriptions
      const schemaJson = JSON.stringify(mcpSchema);

      // Should not mention ID in any descriptions (case insensitive)
      expect(schemaJson.toLowerCase()).not.toContain('require id');
      expect(schemaJson.toLowerCase()).not.toContain('provide id');
      expect(schemaJson.toLowerCase()).not.toContain('include id');

      // Basic sanity checks
      expect(mcpSchema.type).toBe('object');
      expect(Array.isArray(mcpSchema.required)).toBe(true);
      expect(typeof mcpSchema.properties).toBe('object');
    });
  });
});
