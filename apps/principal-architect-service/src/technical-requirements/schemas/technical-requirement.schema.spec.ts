import { Test, type TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Model } from 'mongoose';
import {
  TechnicalRequirement,
  TechnicalRequirementSchema,
} from './technical-requirement.schema';
import * as SharedEnums from '@principal-architect-service/technical-requirements-models';

describe('TechnicalRequirement Schema', () => {
  let module: TestingModule;
  let model: Model<TechnicalRequirement>;
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    module = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri),
        MongooseModule.forFeature([
          {
            name: TechnicalRequirement.name,
            schema: TechnicalRequirementSchema,
          },
        ]),
      ],
    }).compile();

    model = module.get<Model<TechnicalRequirement>>(
      getModelToken(TechnicalRequirement.name)
    );
  });

  afterAll(async () => {
    await module.close();
    await mongod.stop();
  });

  beforeEach(async () => {
    await model.deleteMany({});
  });

  const createValidData = () => ({
    title: 'Test Requirement',
    description: 'This is a test requirement',
    priority: 'high',
    status: 'draft',
    metadata: {
      feature: 'Test Feature',
      purpose: 'Test Purpose',
    },
    problemContext: {
      businessProblem: 'Test Problem',
      technicalApproach: 'Test Approach',
    },
    security: {
      oauth2Scopes: [],
      roleBasedAccess: [],
    },
  });

  it('should create a valid technical requirement', async () => {
    const validData = createValidData();

    const requirement = new model(validData);
    const savedRequirement = await requirement.save();

    expect(savedRequirement.title).toBe(validData.title);
    expect(savedRequirement.description).toBe(validData.description);
    expect(savedRequirement.priority).toBe(validData.priority);
    expect(savedRequirement.status).toBe(validData.status);
    expect((savedRequirement as any).createdAt).toBeDefined();
    expect((savedRequirement as any).updatedAt).toBeDefined();
    expect(savedRequirement._id).toBeDefined();
  });

  it('should require title field', async () => {
    const invalidData = {
      description: 'This is a test requirement',
      priority: 'high',
      status: 'draft',
    };

    const requirement = new model(invalidData);
    await expect(requirement.save()).rejects.toThrow();
  });

  it('should require description field', async () => {
    const invalidData = {
      title: 'Test Requirement',
      priority: 'high',
      status: 'draft',
    };

    const requirement = new model(invalidData);
    await expect(requirement.save()).rejects.toThrow();
  });

  it('should validate priority enum values', async () => {
    const invalidData = {
      title: 'Test Requirement',
      description: 'This is a test requirement',
      priority: 'invalid',
      status: 'draft',
    };

    const requirement = new model(invalidData);
    await expect(requirement.save()).rejects.toThrow();
  });

  it('should validate status enum values', async () => {
    const invalidData = {
      title: 'Test Requirement',
      description: 'This is a test requirement',
      priority: 'high',
      status: 'invalid',
    };

    const requirement = new model(invalidData);
    await expect(requirement.save()).rejects.toThrow();
  });

  it('should allow optional projectId field', async () => {
    const validData = {
      ...createValidData(),
      projectId: 'project-123',
    };

    const requirement = new model(validData);
    const savedRequirement = await requirement.save();

    expect(savedRequirement.projectId).toBe(validData.projectId);
  });

  it('should set default priority to medium', async () => {
    const validData = {
      ...createValidData(),
      status: 'draft',
    };
    (validData as any).priority = undefined;

    const requirement = new model(validData);
    const savedRequirement = await requirement.save();

    expect(savedRequirement.priority).toBe('medium');
  });

  it('should set default status to draft', async () => {
    const validData = {
      ...createValidData(),
      priority: 'high',
    };
    (validData as any).status = undefined;

    const requirement = new model(validData);
    const savedRequirement = await requirement.save();

    expect(savedRequirement.status).toBe('draft');
  });

  describe('Enum Migration to Shared Library', () => {
    describe('Shared enum values validation', () => {
      it('should have correct Priority enum values', () => {
        // Verify the shared library has the expected enum values
        expect(SharedEnums.Priority.LOW).toBe('low');
        expect(SharedEnums.Priority.MEDIUM).toBe('medium');
        expect(SharedEnums.Priority.HIGH).toBe('high');
        expect(SharedEnums.Priority.CRITICAL).toBe('critical');
      });

      it('should have correct Status enum values', () => {
        expect(SharedEnums.Status.DRAFT).toBe('draft');
        expect(SharedEnums.Status.REVIEW).toBe('review');
        expect(SharedEnums.Status.APPROVED).toBe('approved');
        expect(SharedEnums.Status.REJECTED).toBe('rejected');
        expect(SharedEnums.Status.ARCHIVE).toBe('archive');
      });

      it('should have correct RequirementStatus enum values', () => {
        expect(SharedEnums.RequirementStatus.PENDING).toBe('pending');
        expect(SharedEnums.RequirementStatus.APPROVED).toBe('approved');
        expect(SharedEnums.RequirementStatus.REJECTED).toBe('rejected');
        expect(SharedEnums.RequirementStatus.REVISION_REQUIRED).toBe(
          'revisionRequired'
        );
      });
    });

    describe('Schema validation with shared enum values', () => {
      it('should accept shared Priority enum values', async () => {
        const testCases = [
          { priority: SharedEnums.Priority.LOW, expected: 'low' },
          { priority: SharedEnums.Priority.MEDIUM, expected: 'medium' },
          { priority: SharedEnums.Priority.HIGH, expected: 'high' },
          { priority: SharedEnums.Priority.CRITICAL, expected: 'critical' },
        ];

        for (const testCase of testCases) {
          const data = {
            ...createValidData(),
            priority: testCase.priority,
          };

          const requirement = new model(data);
          const saved = await requirement.save();
          expect(saved.priority).toBe(testCase.expected);
        }
      });

      it('should accept shared Status enum values', async () => {
        const testCases = [
          { status: SharedEnums.Status.DRAFT, expected: 'draft' },
          { status: SharedEnums.Status.REVIEW, expected: 'review' },
          { status: SharedEnums.Status.APPROVED, expected: 'approved' },
          { status: SharedEnums.Status.REJECTED, expected: 'rejected' },
          { status: SharedEnums.Status.ARCHIVE, expected: 'archive' },
        ];

        for (const testCase of testCases) {
          const data = {
            ...createValidData(),
            status: testCase.status,
          };

          const requirement = new model(data);
          const saved = await requirement.save();
          expect(saved.status).toBe(testCase.expected);
        }
      });
    });

    describe('Data migration compatibility', () => {
      it('should handle existing data with local enum values', async () => {
        // Simulate existing data with current enum values
        const existingData = {
          title: 'Existing Requirement',
          description: 'This simulates existing data',
          priority: 'high', // Current local enum value
          status: 'draft', // Current local enum value
          metadata: {
            feature: 'Legacy Feature',
            requirementStatus: 'pending', // Local enum value
          },
        };

        const requirement = new model(existingData);
        const saved = await requirement.save();

        // Should work without modification
        expect(saved.priority).toBe('high');
        expect(saved.status).toBe('draft');
        expect(saved.metadata?.requirementStatus).toBe('pending');
      });

      it('should validate complex nested enum fields from shared library', async () => {
        const testData = {
          ...createValidData(),
          assumptions: [
            {
              description: 'Test assumption',
              category: SharedEnums.AssumptionCategory.TECHNICAL,
              riskLevel: SharedEnums.RiskLevel.LOW,
            },
          ],
          serviceDependencies: {
            internalServices: [
              {
                service: 'test-service',
                method: SharedEnums.HttpMethod.GET,
              },
            ],
            externalIntegrations: {
              outgoingEndpoints: [
                {
                  system: 'external-system',
                  type: SharedEnums.IntegrationType.REST,
                  apiType: SharedEnums.ApiType.REST,
                },
              ],
            },
          },
        };

        const requirement = new model(testData);
        const saved = await requirement.save();

        expect(saved.assumptions?.[0]?.category).toBe('technical');
        expect(saved.assumptions?.[0]?.riskLevel).toBe('low');
        expect(saved.serviceDependencies?.internalServices?.[0]?.method).toBe(
          'GET'
        );
        expect(
          saved.serviceDependencies?.externalIntegrations
            ?.outgoingEndpoints?.[0]?.type
        ).toBe('rest');
      });
    });
  });
});
