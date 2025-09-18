import { Test, type TestingModule } from '@nestjs/testing';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import type { Model } from 'mongoose';
import {
  TechnicalRequirement,
  TechnicalRequirementSchema,
} from './technical-requirement.schema';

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
});
