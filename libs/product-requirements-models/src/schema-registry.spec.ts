import { describe, it, expect } from 'vitest';
import { ProductRequirementsSchemaRegistry } from './schema-registry';

describe('ProductRequirementsSchemaRegistry', () => {
  it('should be defined', () => {
    expect(ProductRequirementsSchemaRegistry).toBeDefined();
  });

  it('should create an instance', () => {
    const instance = ProductRequirementsSchemaRegistry.getInstance();
    expect(instance).toBeInstanceOf(ProductRequirementsSchemaRegistry);
  });

  it('should return the same instance on multiple calls', () => {
    const instance1 = ProductRequirementsSchemaRegistry.getInstance();
    const instance2 = ProductRequirementsSchemaRegistry.getInstance();
    expect(instance1).toBe(instance2);
  });

  it('should have a getSchema method', () => {
    const instance = ProductRequirementsSchemaRegistry.getInstance();
    expect(instance.getSchema).toBeDefined();
    expect(typeof instance.getSchema).toBe('function');
  });

  it('should have a validateData method', () => {
    const instance = ProductRequirementsSchemaRegistry.getInstance();
    expect(instance.validateData).toBeDefined();
    expect(typeof instance.validateData).toBe('function');
  });

  it('should validate data correctly', () => {
    const instance = ProductRequirementsSchemaRegistry.getInstance();

    // Valid data
    const validData = {
      metadata: { productName: 'Test' },
      productDefinition: { problemStatement: 'Test problem' },
    };
    const validResult = instance.validateData(validData);
    expect(validResult.isValid).toBe(true);
    expect(validResult.errors).toBeUndefined();

    // Invalid data - missing metadata
    const invalidData = {
      productDefinition: { problemStatement: 'Test problem' },
    };
    const invalidResult = instance.validateData(invalidData);
    expect(invalidResult.isValid).toBe(false);
    expect(invalidResult.errors).toBeDefined();
    expect(invalidResult.errors).toContain('metadata is required');
  });
});
