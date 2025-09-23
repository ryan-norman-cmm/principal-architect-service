import { vi } from 'vitest';
import { ProductRequirementsController } from './product-requirements.controller';
import type { ProductRequirementsService as _ProductRequirementsService } from './product-requirements.service';
import type {
  CreateProductRequirementsDto,
  UpdateProductRequirementsDto,
} from './dto';
import type { ProductRequirement } from './interfaces/product-requirement.interface';

describe('ProductRequirementsController', () => {
  let controller: ProductRequirementsController;
  let service: any;

  const mockProductRequirement: ProductRequirement = {
    id: 'test-id',
    metadata: {
      productName: 'Test Product',
      purpose: 'Test purpose for the product',
      status: 'Draft',
      owner: 'Test Owner',
      created: '2024-01-01',
      lastModified: '2024-01-01',
    },
    productDefinition: {
      problemStatement:
        'This is a test problem statement that needs to be addressed',
      solutionOverview: 'This is a test solution overview',
      targetUsers: ['Test User Group'],
    },
  };

  const mockCreateDto: CreateProductRequirementsDto = {
    metadata: {
      productName: 'Test Product',
      purpose: 'Test purpose for the product',
      status: 'Draft',
      owner: 'Test Owner',
    },
    productDefinition: {
      problemStatement:
        'This is a test problem statement that needs to be addressed',
      solutionOverview: 'This is a test solution overview',
      targetUsers: ['Test User Group'],
    },
  };

  beforeEach(async () => {
    const mockService = {
      create: vi.fn(),
      findAll: vi.fn(),
      findOne: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    };

    service = mockService;
    controller = new ProductRequirementsController(service as any);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a product requirement', async () => {
      service.create.mockResolvedValue(mockProductRequirement);

      const result = await controller.create(mockCreateDto);

      expect(result).toEqual(mockProductRequirement);
      expect(service.create).toHaveBeenCalledWith(mockCreateDto);
    });
  });

  describe('findAll', () => {
    it('should return all product requirements', async () => {
      const mockRequirements = [mockProductRequirement];
      service.findAll.mockResolvedValue(mockRequirements);

      const result = await controller.findAll();

      expect(result).toEqual(mockRequirements);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a product requirement by id', async () => {
      service.findOne.mockResolvedValue(mockProductRequirement);

      const result = await controller.findOne('test-id');

      expect(result).toEqual(mockProductRequirement);
      expect(service.findOne).toHaveBeenCalledWith('test-id');
    });
  });

  describe('update', () => {
    it('should update a product requirement', async () => {
      const updateDto: UpdateProductRequirementsDto = {
        metadata: { productName: 'Updated Product' },
      };
      const updatedRequirement = { ...mockProductRequirement, ...updateDto };

      service.update.mockResolvedValue(updatedRequirement);

      const result = await controller.update('test-id', updateDto);

      expect(result).toEqual(updatedRequirement);
      expect(service.update).toHaveBeenCalledWith('test-id', updateDto);
    });
  });

  describe('remove', () => {
    it('should remove a product requirement', async () => {
      service.remove.mockResolvedValue(undefined);

      await controller.remove('test-id');

      expect(service.remove).toHaveBeenCalledWith('test-id');
    });
  });
});
