import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateBusinessRuleDocumentDto } from './create-business-rule-document.dto';

describe('CreateBusinessRuleDocumentDto', () => {
  const createValidDto = () => ({
    metadata: {
      documentName: 'Patient Portal Initiative',
      productInitiative: 'Digital Health Platform',
      status: 'Draft' as const,
      owner: 'John Smith',
    },
    scopeDefinition: {
      problemStatement:
        'Patients need a secure way to access their health records online and communicate with healthcare providers.',
      scopeDescription:
        'Create a web-based patient portal that allows secure access to health records, appointment scheduling, and messaging.',
      targetUsers: ['Patients', 'Healthcare Providers'],
    },
    businessRequirements: {
      functionalRequirements: [
        'User authentication and authorization',
        'Health record viewing capabilities',
      ],
      acceptanceCriteria: [
        'Users can log in securely',
        'Health records display correctly',
      ],
    },
  });

  describe('validation', () => {
    it('should validate a complete valid DTO', async () => {
      const dto = plainToInstance(
        CreateBusinessRuleDocumentDto,
        createValidDto()
      );
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail when metadata is missing', async () => {
      const invalidDto = { ...createValidDto() };
      delete (invalidDto as any).metadata;

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('metadata');
    });

    it('should fail when scopeDefinition is missing', async () => {
      const invalidDto = { ...createValidDto() };
      delete (invalidDto as any).scopeDefinition;

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('scopeDefinition');
    });

    it('should fail when businessRequirements is missing', async () => {
      const invalidDto = { ...createValidDto() };
      delete (invalidDto as any).businessRequirements;

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].property).toBe('businessRequirements');
    });
  });

  describe('metadata validation', () => {
    it('should fail when documentName is too short', async () => {
      const invalidDto = createValidDto();
      invalidDto.metadata.documentName = '';

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail when status is invalid', async () => {
      const invalidDto = createValidDto();
      (invalidDto.metadata.status as any) = 'InvalidStatus';

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('scopeDefinition validation', () => {
    it('should fail when problemStatement is too short', async () => {
      const invalidDto = createValidDto();
      invalidDto.scopeDefinition.problemStatement = 'Too short';

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail when targetUsers is empty', async () => {
      const invalidDto = createValidDto();
      invalidDto.scopeDefinition.targetUsers = [];

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('businessRequirements validation', () => {
    it('should fail when functionalRequirements is empty', async () => {
      const invalidDto = createValidDto();
      invalidDto.businessRequirements.functionalRequirements = [];

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should fail when acceptanceCriteria is empty', async () => {
      const invalidDto = createValidDto();
      invalidDto.businessRequirements.acceptanceCriteria = [];

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, invalidDto);
      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });

  describe('optional fields', () => {
    it('should validate when additionalContext is provided', async () => {
      const validDto = {
        ...createValidDto(),
        additionalContext: {
          dependencies: ['Identity Management System'],
          assumptions: ['Users have email addresses'],
          risks: ['Data breach potential'],
        },
      };

      const dto = plainToInstance(CreateBusinessRuleDocumentDto, validDto);
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate when additionalContext is omitted', async () => {
      const dto = plainToInstance(
        CreateBusinessRuleDocumentDto,
        createValidDto()
      );
      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});
