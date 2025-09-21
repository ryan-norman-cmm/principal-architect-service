/**
 * Basic E2E Test for Principal Architect Service Structure
 *
 * This is a simple test that verifies the e2e test structure works
 * without requiring MongoDB to be running.
 */

import { describe, test, expect } from 'vitest';
import { createValidTechnicalRequirement } from './helpers/test-utils';

describe('Principal Architect Service E2E - Basic Structure', () => {
  test('should create valid test data', () => {
    const requirement = createValidTechnicalRequirement();

    expect(requirement).toBeDefined();
    expect(requirement.metadata).toBeDefined();
    expect(requirement.basicInfo).toBeDefined();
    expect(requirement.metadata.feature).toContain('e2e-testing');
    expect(requirement.metadata.status).toBe('Draft');
    expect(requirement.basicInfo.priority).toBe('High');
  });

  test('should have required fields in test data', () => {
    const requirement = createValidTechnicalRequirement();

    // Metadata fields
    expect(requirement.metadata.feature).toBeDefined();
    expect(requirement.metadata.purpose).toBeDefined();
    expect(requirement.metadata.status).toBe('Draft');
    expect(requirement.metadata.created).toBeDefined();

    // BasicInfo fields
    expect(requirement.basicInfo.description).toBeDefined();
    expect(requirement.basicInfo.priority).toBe('High');
    expect(requirement.basicInfo.tags).toContain('test');
    expect(requirement.basicInfo.tags).toContain('e2e');
  });

  test('should create unique test data on each call', async () => {
    const req1 = createValidTechnicalRequirement();
    // Add a small delay to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 1));
    const req2 = createValidTechnicalRequirement();

    expect(req1.metadata.feature).not.toBe(req2.metadata.feature);
    expect(req1.basicInfo.description).not.toBe(req2.basicInfo.description);
  });
});
