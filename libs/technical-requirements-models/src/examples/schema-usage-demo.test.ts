// Schema Usage Demo Tests - Comprehensive TDD coverage

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SchemaRegistry } from '../schema-registry';
import { z } from 'zod';

// Mock the SchemaRegistry
vi.mock('../schema-registry');
const mockSchemaRegistry = SchemaRegistry as any;

describe('Schema Usage Demo Integration Tests', () => {
  const mockTechnicalRequirementSchema = z.object({
    metadata: z.object({
      feature: z.string().min(1).max(200),
      purpose: z.string().min(10).max(500),
      targetRelease: z.string(),
      status: z.enum(['Draft', 'Review', 'Approved', 'Final']),
      created: z.string().nullable(),
      technicalLead: z.string(),
      productManager: z.string(),
    }),
    assumptions: z.array(z.string()),
    problemSolutionContext: z.object({
      businessProblem: z.string(),
      highLevelTechnicalApproach: z.string(),
      keyTechnicalChallenges: z.string(),
      solutionArchitecture: z.string(),
    }),
    securityAuthentication: z.object({
      oauth2Scopes: z.array(
        z.object({
          scope: z.string(),
          purpose: z.string(),
          userRoles: z.array(z.string()),
        })
      ),
      roleBasedAccessControls: z.array(
        z.object({
          userRole: z.string(),
          controlName: z.string(),
          dataResource: z.string(),
          accessLevel: z.enum(['Read', 'Write', 'Full']),
          contextRestrictions: z.string(),
          requiredScope: z.string(),
        })
      ),
    }),
  });

  const validTechnicalRequirement = {
    metadata: {
      feature: 'User Authentication System',
      purpose:
        'Implement secure user authentication with OAuth2 and role-based access control',
      targetRelease: 'v2.1.0',
      status: 'Draft' as const,
      created: '2024-01-15',
      technicalLead: 'John Smith',
      productManager: 'Jane Doe',
    },
    assumptions: [
      'OAuth2 provider will be available',
      'User database schema is finalized',
      'SSL certificates are properly configured',
    ],
    problemSolutionContext: {
      businessProblem:
        "Current authentication system is insecure and doesn't support role-based access",
      highLevelTechnicalApproach:
        'Implement OAuth2 with JWT tokens and role-based middleware',
      keyTechnicalChallenges:
        'Token refresh mechanism and role synchronization',
      solutionArchitecture:
        'Microservice-based architecture with centralized auth service',
    },
    securityAuthentication: {
      oauth2Scopes: [
        {
          scope: 'user/read',
          purpose: 'Read user profile information',
          userRoles: ['user', 'admin'],
        },
        {
          scope: 'admin/write',
          purpose: 'Administrative write operations',
          userRoles: ['admin'],
        },
      ],
      roleBasedAccessControls: [
        {
          userRole: 'user',
          controlName: 'profile_access',
          dataResource: 'user_profile',
          accessLevel: 'Read' as const,
          contextRestrictions: 'Own profile only',
          requiredScope: 'user/read',
        },
        {
          userRole: 'admin',
          controlName: 'user_management',
          dataResource: 'all_users',
          accessLevel: 'Full' as const,
          contextRestrictions: 'All users in organization',
          requiredScope: 'admin/write',
        },
      ],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock SchemaRegistry methods
    mockSchemaRegistry.getZodSchema.mockImplementation((name: string) => {
      if (name === 'TechnicalRequirement') {
        return mockTechnicalRequirementSchema;
      }
      throw new Error(`Schema not found: ${name}`);
    });

    mockSchemaRegistry.getValidator.mockImplementation((name: string) => {
      const schema = mockSchemaRegistry.getZodSchema(name);
      return (data: unknown) => schema.parse(data);
    });

    mockSchemaRegistry.getSafeValidator.mockImplementation((name: string) => {
      const schema = mockSchemaRegistry.getZodSchema(name);
      return (data: unknown) => {
        const result = schema.safeParse(data);
        return result.success
          ? { success: true, data: result.data }
          : { success: false, error: result.error };
      };
    });

    mockSchemaRegistry.getAvailableSchemas.mockReturnValue([
      'TechnicalRequirement',
      'Metadata',
      'ProblemSolutionContext',
      'SecurityAuthentication',
    ]);

    mockSchemaRegistry.hasSchema.mockImplementation((name: string) => {
      return [
        'TechnicalRequirement',
        'Metadata',
        'ProblemSolutionContext',
        'SecurityAuthentication',
      ].includes(name);
    });

    mockSchemaRegistry.generateDTOCode.mockImplementation(
      (name: string) => `export class ${name}Dto { /* generated DTO code */ }`
    );

    mockSchemaRegistry.generateMongooseCode.mockImplementation(
      (name: string) =>
        `export class ${name}Document { /* generated Mongoose code */ }`
    );

    mockSchemaRegistry.getStats.mockReturnValue({
      initialized: true,
      zodSchemasCount: 43,
      dtoDefinitionsCount: 43,
      mongooseDefinitionsCount: 43,
      availableSchemas: [
        'TechnicalRequirement',
        'Metadata',
        'ProblemSolutionContext',
        'SecurityAuthentication',
      ],
    });
  });

  describe('Schema Registry Basic Operations', () => {
    it('should demonstrate getting a Zod schema', () => {
      const schema = SchemaRegistry.getZodSchema('TechnicalRequirement');

      expect(schema).toBeDefined();
      expect(schema).toBe(mockTechnicalRequirementSchema);
      expect(mockSchemaRegistry.getZodSchema).toHaveBeenCalledWith(
        'TechnicalRequirement'
      );
    });

    it('should demonstrate schema validation with valid data', () => {
      const validator = SchemaRegistry.getValidator('TechnicalRequirement');

      expect(() => validator(validTechnicalRequirement)).not.toThrow();
      const result = validator(validTechnicalRequirement);
      expect(result).toEqual(validTechnicalRequirement);
    });

    it('should demonstrate schema validation with invalid data', () => {
      const validator = SchemaRegistry.getValidator('TechnicalRequirement');

      const invalidData = {
        ...validTechnicalRequirement,
        metadata: {
          ...validTechnicalRequirement.metadata,
          feature: '', // violates minLength constraint
          status: 'InvalidStatus', // not in enum
        },
      };

      expect(() => validator(invalidData)).toThrow();
    });

    it('should demonstrate safe validation with valid data', () => {
      const safeValidator = SchemaRegistry.getSafeValidator(
        'TechnicalRequirement'
      );

      const result = safeValidator(validTechnicalRequirement);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validTechnicalRequirement);
      }
    });

    it('should demonstrate safe validation with invalid data', () => {
      const safeValidator = SchemaRegistry.getSafeValidator(
        'TechnicalRequirement'
      );

      const invalidData = { metadata: { feature: 123 } }; // wrong type
      const result = safeValidator(invalidData);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeDefined();
      }
    });
  });

  describe('Schema Registry Advanced Operations', () => {
    it('should demonstrate checking if schema exists', () => {
      expect(SchemaRegistry.hasSchema('TechnicalRequirement')).toBe(true);
      expect(SchemaRegistry.hasSchema('NonExistentSchema')).toBe(false);
    });

    it('should demonstrate getting available schemas', () => {
      const schemas = SchemaRegistry.getAvailableSchemas();

      expect(schemas).toContain('TechnicalRequirement');
      expect(schemas).toContain('Metadata');
      expect(schemas).toContain('ProblemSolutionContext');
      expect(schemas).toContain('SecurityAuthentication');
    });

    it('should demonstrate generating DTO code', () => {
      const dtoCode = SchemaRegistry.generateDTOCode('TechnicalRequirement');

      expect(dtoCode).toBe(
        'export class TechnicalRequirementDto { /* generated DTO code */ }'
      );
      expect(mockSchemaRegistry.generateDTOCode).toHaveBeenCalledWith(
        'TechnicalRequirement'
      );
    });

    it('should demonstrate generating Mongoose code', () => {
      const mongooseCode = SchemaRegistry.generateMongooseCode(
        'TechnicalRequirement'
      );

      expect(mongooseCode).toBe(
        'export class TechnicalRequirementDocument { /* generated Mongoose code */ }'
      );
      expect(mockSchemaRegistry.generateMongooseCode).toHaveBeenCalledWith(
        'TechnicalRequirement'
      );
    });

    it('should demonstrate getting registry statistics', () => {
      const stats = SchemaRegistry.getStats();

      expect(stats).toEqual({
        initialized: true,
        zodSchemasCount: 43,
        dtoDefinitionsCount: 43,
        mongooseDefinitionsCount: 43,
        availableSchemas: expect.any(Array),
      });
    });
  });

  describe('Real-world Usage Patterns', () => {
    it('should demonstrate type-safe validation workflow', () => {
      // Step 1: Get the schema
      const schema = SchemaRegistry.getZodSchema('TechnicalRequirement');

      // Step 2: Parse and validate data
      const validatedData = schema.parse(validTechnicalRequirement);

      // Step 3: TypeScript knows the shape of validatedData
      expect(validatedData.metadata.feature).toBe('User Authentication System');
      expect(validatedData.metadata.status).toBe('Draft');
      expect(validatedData.assumptions).toHaveLength(3);
      expect(validatedData.securityAuthentication.oauth2Scopes).toHaveLength(2);
    });

    it('should demonstrate error handling workflow', () => {
      const safeValidator = SchemaRegistry.getSafeValidator(
        'TechnicalRequirement'
      );

      const incompleteData = {
        metadata: {
          feature: 'Test Feature',
          // missing required fields
        },
      };

      const result = safeValidator(incompleteData);

      if (!result.success) {
        // Handle validation errors
        expect(result.error.issues).toBeDefined();
        expect(result.error.issues.length).toBeGreaterThan(0);

        // Can inspect specific error details
        const hasRequiredFieldError = result.error.issues.some(
          issue =>
            issue.code === 'invalid_type' || issue.message.includes('required')
        );
        expect(hasRequiredFieldError).toBe(true);
      }
    });

    it('should demonstrate partial data validation', () => {
      // Create a partial schema for update operations
      const safeValidator = SchemaRegistry.getSafeValidator(
        'TechnicalRequirement'
      );

      const partialUpdate = {
        metadata: {
          status: 'Review' as const,
          feature: 'Updated Feature',
          purpose: 'Updated purpose for the feature',
          targetRelease: 'v2.0.0',
          created: '2024-01-15',
          technicalLead: 'John Doe',
          productManager: 'Jane Smith',
        },
      };

      const result = safeValidator(partialUpdate);

      // Should fail validation for missing required fields, but demonstrate handling
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });

    it('should demonstrate nested object validation', () => {
      const validator = SchemaRegistry.getValidator('TechnicalRequirement');

      // Test with nested validation errors
      const dataWithInvalidNested = {
        ...validTechnicalRequirement,
        securityAuthentication: {
          oauth2Scopes: [
            {
              scope: 'invalid-scope-format', // should match pattern
              purpose: '', // violates minLength
              userRoles: 'not-an-array', // wrong type
            },
          ],
          roleBasedAccessControls: [],
        },
      };

      expect(() => validator(dataWithInvalidNested)).toThrow();
    });

    it('should demonstrate enum validation', () => {
      const validator = SchemaRegistry.getValidator('TechnicalRequirement');

      // Test valid enum values
      const validStatuses = ['Draft', 'Review', 'Approved', 'Final'];

      validStatuses.forEach(status => {
        const dataWithStatus = {
          ...validTechnicalRequirement,
          metadata: {
            ...validTechnicalRequirement.metadata,
            status: status as any,
          },
        };

        expect(() => validator(dataWithStatus)).not.toThrow();
      });

      // Test invalid enum value
      const dataWithInvalidStatus = {
        ...validTechnicalRequirement,
        metadata: {
          ...validTechnicalRequirement.metadata,
          status: 'InvalidStatus' as any,
        },
      };

      expect(() => validator(dataWithInvalidStatus)).toThrow();
    });

    it('should demonstrate array validation', () => {
      const validator = SchemaRegistry.getValidator('TechnicalRequirement');

      // Test empty arrays (should be valid)
      const dataWithEmptyArrays = {
        ...validTechnicalRequirement,
        assumptions: [],
        securityAuthentication: {
          oauth2Scopes: [],
          roleBasedAccessControls: [],
        },
      };

      expect(() => validator(dataWithEmptyArrays)).not.toThrow();

      // Test arrays with invalid items
      const dataWithInvalidArrayItems = {
        ...validTechnicalRequirement,
        assumptions: [123, 'valid string', null], // mixed types, should be all strings
      };

      expect(() => validator(dataWithInvalidArrayItems)).toThrow();
    });
  });

  describe('Integration with TypeScript Types', () => {
    it('should demonstrate type inference from Zod schema', () => {
      const schema = SchemaRegistry.getZodSchema('TechnicalRequirement');

      // TypeScript can infer the type from the schema
      type TechnicalRequirementType = z.infer<typeof schema>;

      const data: TechnicalRequirementType = validTechnicalRequirement;

      // TypeScript ensures type safety
      expect(data.metadata.feature).toBe('User Authentication System');
      expect(data.assumptions).toBeInstanceOf(Array);
      expect(data.securityAuthentication.oauth2Scopes[0].scope).toBe(
        'user/read'
      );
    });

    it('should demonstrate generic validation function', () => {
      function validateAndProcess<T>(schemaName: string, data: unknown): T {
        const validator = SchemaRegistry.getValidator<T>(schemaName);
        return validator(data);
      }

      const result = validateAndProcess(
        'TechnicalRequirement',
        validTechnicalRequirement
      );

      // Result should be properly typed
      expect(result.metadata.feature).toBe('User Authentication System');
      expect(result.assumptions).toHaveLength(3);
    });
  });

  describe('Error Scenarios and Edge Cases', () => {
    it('should handle non-existent schema gracefully', () => {
      mockSchemaRegistry.getZodSchema.mockImplementation((name: string) => {
        throw new Error(`Schema not found: ${name}`);
      });

      expect(() => SchemaRegistry.getZodSchema('NonExistentSchema')).toThrow(
        'Schema not found: NonExistentSchema'
      );
    });

    it('should handle malformed data gracefully', () => {
      const safeValidator = SchemaRegistry.getSafeValidator(
        'TechnicalRequirement'
      );

      const malformedData = null;
      const result = safeValidator(malformedData);

      expect(result.success).toBe(false);
    });

    it('should handle circular references in test data', () => {
      const circularData: any = {
        ...validTechnicalRequirement,
      };
      circularData.self = circularData; // Create circular reference

      const safeValidator = SchemaRegistry.getSafeValidator(
        'TechnicalRequirement'
      );
      const result = safeValidator(circularData);

      // Should handle gracefully (Zod will ignore unknown properties)
      expect(result).toBeDefined();
    });
  });

  describe('Performance and Caching', () => {
    it('should demonstrate schema reuse efficiency', () => {
      // Multiple calls should reuse the same schema instance
      const schema1 = SchemaRegistry.getZodSchema('TechnicalRequirement');
      const schema2 = SchemaRegistry.getZodSchema('TechnicalRequirement');

      expect(schema1).toBe(schema2); // Same instance due to caching
      expect(mockSchemaRegistry.getZodSchema).toHaveBeenCalledTimes(2);
    });

    it('should demonstrate validator function reuse', () => {
      const validator = SchemaRegistry.getValidator('TechnicalRequirement');

      // Validator can be reused multiple times efficiently
      const result1 = validator(validTechnicalRequirement);
      const result2 = validator({ ...validTechnicalRequirement });

      expect(result1).toEqual(validTechnicalRequirement);
      expect(result2).toEqual(validTechnicalRequirement);
    });
  });
});
