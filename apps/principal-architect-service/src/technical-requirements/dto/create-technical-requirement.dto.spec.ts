import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateTechnicalRequirementDto } from './create-technical-requirement.dto';

describe('CreateTechnicalRequirementDto', () => {
  describe('valid data', () => {
    it('should validate with all required fields', async () => {
      const validData = {
        metadata: {
          feature: 'User Authentication',
          purpose: 'Implement secure user login functionality',
          status: 'Draft',
        },
        basicInfo: {
          description: 'Secure authentication system with JWT tokens',
          priority: 'High',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, validData);
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should validate with optional fields', async () => {
      const validData = {
        metadata: {
          feature: 'User Authentication',
          purpose: 'Implement secure user login functionality',
          status: 'Draft',
          created: '2023-12-01',
        },
        basicInfo: {
          description: 'Secure authentication system with JWT tokens',
          priority: 'High',
          tags: ['security', 'authentication', 'jwt'],
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, validData);
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });
  });

  describe('validation errors', () => {
    it('should reject when metadata is missing', async () => {
      const invalidData = {
        basicInfo: {
          description: 'Secure authentication system with JWT tokens',
          priority: 'High',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some(error => error.property === 'metadata')).toBe(true);
    });

    it('should reject when basicInfo is missing', async () => {
      const invalidData = {
        metadata: {
          feature: 'User Authentication',
          purpose: 'Implement secure user login functionality',
          status: 'Draft',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some(error => error.property === 'basicInfo')).toBe(true);
    });

    it('should reject invalid status enum', async () => {
      const invalidData = {
        metadata: {
          feature: 'User Authentication',
          purpose: 'Implement secure user login functionality',
          status: 'InvalidStatus',
        },
        basicInfo: {
          description: 'Secure authentication system with JWT tokens',
          priority: 'High',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject invalid priority enum', async () => {
      const invalidData = {
        metadata: {
          feature: 'User Authentication',
          purpose: 'Implement secure user login functionality',
          status: 'Draft',
        },
        basicInfo: {
          description: 'Secure authentication system with JWT tokens',
          priority: 'InvalidPriority',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject feature that is too long', async () => {
      const invalidData = {
        metadata: {
          feature: 'a'.repeat(101), // exceeds 100 char limit
          purpose: 'Implement secure user login functionality',
          status: 'Draft',
        },
        basicInfo: {
          description: 'Secure authentication system with JWT tokens',
          priority: 'High',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject purpose that is too short', async () => {
      const invalidData = {
        metadata: {
          feature: 'User Auth',
          purpose: 'Short', // less than 10 chars
          status: 'Draft',
        },
        basicInfo: {
          description: 'Secure authentication system with JWT tokens',
          priority: 'High',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });

    it('should reject description that is too short', async () => {
      const invalidData = {
        metadata: {
          feature: 'User Authentication',
          purpose: 'Implement secure user login functionality',
          status: 'Draft',
        },
        basicInfo: {
          description: 'Short desc', // less than 20 chars
          priority: 'High',
        },
      };

      const dto = plainToClass(CreateTechnicalRequirementDto, invalidData);
      const errors = await validate(dto);

      expect(errors.length).toBeGreaterThan(0);
    });
  });
});
