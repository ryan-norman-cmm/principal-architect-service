import { validate } from 'class-validator';
import { UpdateTechnicalRequirementDto } from './update-technical-requirement.dto';
import { Priority, Status } from '../schemas/technical-requirement.schema';

describe('UpdateTechnicalRequirementDto', () => {
  it('should pass validation with partial valid data', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.title = 'Updated Requirement';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should pass validation with all fields', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.title = 'Updated Requirement';
    dto.description = 'Updated description';
    dto.priority = Priority.CRITICAL;
    dto.status = Status.ACTIVE;
    dto.projectId = 'project-456';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should pass validation with empty object', async () => {
    const dto = new UpdateTechnicalRequirementDto();

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should fail validation when title is empty string', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.title = '';

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.property).toBe('title');
    expect(errors[0]?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when description is empty string', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.description = '';

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.property).toBe('description');
    expect(errors[0]?.constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation when priority is invalid', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.priority = 'invalid' as any;

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.property).toBe('priority');
    expect(errors[0]?.constraints).toHaveProperty('isIn');
  });

  it('should fail validation when status is invalid', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.status = 'invalid' as any;

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.property).toBe('status');
    expect(errors[0]?.constraints).toHaveProperty('isIn');
  });

  it('should fail validation when title exceeds max length', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.title = 'A'.repeat(201);

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.property).toBe('title');
    expect(errors[0]?.constraints).toHaveProperty('maxLength');
  });

  it('should fail validation when description exceeds max length', async () => {
    const dto = new UpdateTechnicalRequirementDto();
    dto.description = 'A'.repeat(1001);

    const errors = await validate(dto);
    expect(errors).toHaveLength(1);
    expect(errors[0]?.property).toBe('description');
    expect(errors[0]?.constraints).toHaveProperty('maxLength');
  });
});
