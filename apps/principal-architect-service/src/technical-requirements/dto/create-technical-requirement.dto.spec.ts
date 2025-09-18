import { validate } from 'class-validator';
import {
  CreateTechnicalRequirementDto,
  CreateMetadataDto,
  CreateProblemContextDto,
  CreateSecurityDto,
} from './create-technical-requirement.dto';
import { Priority, Status } from '../schemas/technical-requirement.schema';

describe('CreateTechnicalRequirementDto', () => {
  const createValidDto = () => {
    const dto = new CreateTechnicalRequirementDto();
    dto.title = 'Test Requirement';
    dto.description = 'This is a test requirement';
    dto.priority = Priority.HIGH;
    dto.status = Status.DRAFT;

    const metadata = new CreateMetadataDto();
    metadata.feature = 'Test Feature';
    metadata.purpose = 'Test Purpose';
    dto.metadata = metadata;

    const problemContext = new CreateProblemContextDto();
    problemContext.businessProblem = 'Test Problem';
    problemContext.technicalApproach = 'Test Approach';
    dto.problemContext = problemContext;

    const security = new CreateSecurityDto();
    security.oauth2Scopes = [];
    security.roleBasedAccess = [];
    dto.security = security;

    return dto;
  };
  it('should pass validation with valid data', async () => {
    const dto = createValidDto();
    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation when title is missing', async () => {
    const dto = createValidDto();
    (dto as any).title = undefined;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const titleError = errors.find(error => error.property === 'title');
    expect(titleError).toBeDefined();
  });

  it('should fail validation when description is missing', async () => {
    const dto = createValidDto();
    (dto as any).description = undefined;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const descriptionError = errors.find(
      error => error.property === 'description'
    );
    expect(descriptionError).toBeDefined();
  });

  it('should fail validation when title is empty string', async () => {
    const dto = createValidDto();
    dto.title = '';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const titleError = errors.find(error => error.property === 'title');
    expect(titleError).toBeDefined();
    expect(titleError?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when description is empty string', async () => {
    const dto = createValidDto();
    dto.description = '';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const descriptionError = errors.find(
      error => error.property === 'description'
    );
    expect(descriptionError).toBeDefined();
    expect(descriptionError?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when priority is invalid', async () => {
    const dto = createValidDto();
    dto.priority = 'invalid' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const priorityError = errors.find(error => error.property === 'priority');
    expect(priorityError).toBeDefined();
    expect(priorityError?.constraints).toHaveProperty('isIn');
  });

  it('should fail validation when status is invalid', async () => {
    const dto = createValidDto();
    dto.status = 'invalid' as any;

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const statusError = errors.find(error => error.property === 'status');
    expect(statusError).toBeDefined();
    expect(statusError?.constraints).toHaveProperty('isIn');
  });

  it('should pass validation with optional projectId', async () => {
    const dto = createValidDto();
    dto.projectId = 'project-123';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation when metadata is missing', async () => {
    const dto = new CreateTechnicalRequirementDto();
    dto.title = 'Test Requirement';
    dto.description = 'This is a test requirement';
    dto.priority = Priority.HIGH;
    dto.status = Status.DRAFT;
    // Missing metadata, problemContext, and security

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const metadataError = errors.find(error => error.property === 'metadata');
    expect(metadataError).toBeDefined();
  });

  it('should fail validation when title exceeds max length', async () => {
    const dto = createValidDto();
    dto.title = 'A'.repeat(201); // Assuming max length is 200

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const titleError = errors.find(error => error.property === 'title');
    expect(titleError).toBeDefined();
    expect(titleError?.constraints).toHaveProperty('maxLength');
  });

  it('should fail validation when description exceeds max length', async () => {
    const dto = createValidDto();
    dto.description = 'A'.repeat(1001); // Assuming max length is 1000

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    const descriptionError = errors.find(
      error => error.property === 'description'
    );
    expect(descriptionError).toBeDefined();
    expect(descriptionError?.constraints).toHaveProperty('maxLength');
  });
});
