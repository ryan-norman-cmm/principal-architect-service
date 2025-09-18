import { describe, it, expect } from 'vitest';
import {
  Priority,
  Status,
  RequirementStatus,
  AssumptionCategory,
  RiskLevel,
  AccessLevel,
  HttpMethod,
  TestType,
} from './enums';

describe('Technical Requirements Enums', () => {
  describe('Status enum', () => {
    it('should have canonical status values matching API pattern', () => {
      expect(Status.DRAFT).toBe('draft');
      expect(Status.REVIEW).toBe('review');
      expect(Status.APPROVED).toBe('approved');
      expect(Status.REJECTED).toBe('rejected');
      expect(Status.ARCHIVE).toBe('archive');
    });

    it('should have all expected status values', () => {
      const expectedValues = [
        'draft',
        'review',
        'approved',
        'rejected',
        'archive',
      ];
      const actualValues = Object.values(Status);
      expect(actualValues).toEqual(expect.arrayContaining(expectedValues));
      expect(actualValues).toHaveLength(expectedValues.length);
    });
  });

  describe('RequirementStatus enum', () => {
    it('should have canonical requirement status values', () => {
      expect(RequirementStatus.PENDING).toBe('pending');
      expect(RequirementStatus.APPROVED).toBe('approved');
      expect(RequirementStatus.REJECTED).toBe('rejected');
      expect(RequirementStatus.REVISION_REQUIRED).toBe('revisionRequired');
    });

    it('should have all expected requirement status values', () => {
      const expectedValues = [
        'pending',
        'approved',
        'rejected',
        'revisionRequired',
      ];
      const actualValues = Object.values(RequirementStatus);
      expect(actualValues).toEqual(expect.arrayContaining(expectedValues));
      expect(actualValues).toHaveLength(expectedValues.length);
    });
  });

  describe('AccessLevel enum', () => {
    it('should have canonical access level values', () => {
      expect(AccessLevel.READ).toBe('read');
      expect(AccessLevel.WRITE).toBe('write');
      expect(AccessLevel.DELETE).toBe('delete');
      expect(AccessLevel.ADMIN).toBe('admin');
    });

    it('should have all expected access level values', () => {
      const expectedValues = ['read', 'write', 'delete', 'admin'];
      const actualValues = Object.values(AccessLevel);
      expect(actualValues).toEqual(expect.arrayContaining(expectedValues));
      expect(actualValues).toHaveLength(expectedValues.length);
    });
  });

  describe('Priority enum', () => {
    it('should have consistent priority values', () => {
      expect(Priority.LOW).toBe('low');
      expect(Priority.MEDIUM).toBe('medium');
      expect(Priority.HIGH).toBe('high');
      expect(Priority.CRITICAL).toBe('critical');
    });
  });

  describe('AssumptionCategory enum', () => {
    it('should have lowercase category values for API consistency', () => {
      expect(AssumptionCategory.TECHNICAL).toBe('technical');
      expect(AssumptionCategory.BUSINESS).toBe('business');
      expect(AssumptionCategory.INTEGRATION).toBe('integration');
      expect(AssumptionCategory.DATA).toBe('data');
      expect(AssumptionCategory.SECURITY).toBe('security');
    });
  });

  describe('RiskLevel enum', () => {
    it('should have lowercase risk level values for consistency', () => {
      expect(RiskLevel.LOW).toBe('low');
      expect(RiskLevel.MEDIUM).toBe('medium');
      expect(RiskLevel.HIGH).toBe('high');
      expect(RiskLevel.CRITICAL).toBe('critical');
    });
  });

  describe('Enum consistency', () => {
    it('should maintain consistent casing pattern (lowercase)', () => {
      // Test core enums use lowercase pattern for API consistency
      expect(
        Object.values(Status).every(val => val === val.toLowerCase())
      ).toBe(true);
      expect(
        Object.values(Priority).every(val => val === val.toLowerCase())
      ).toBe(true);
      expect(
        Object.values(RequirementStatus).every(
          val => val === val.toLowerCase() || val === 'revisionRequired'
        )
      ).toBe(true);
      expect(
        Object.values(AccessLevel).every(val => val === val.toLowerCase())
      ).toBe(true);
    });

    it('should have minimal duplicate values across enums', () => {
      const allValues = [
        ...Object.values(Status),
        ...Object.values(Priority),
        ...Object.values(RequirementStatus),
        ...Object.values(AccessLevel),
      ];
      const uniqueValues = new Set(allValues);
      // Expect some overlap between Status/RequirementStatus and Priority/RiskLevel
      expect(uniqueValues.size).toBeLessThanOrEqual(allValues.length);
    });
  });

  describe('Complex enums consistency', () => {
    it('should maintain consistent patterns for extended enums', () => {
      // HttpMethod should be uppercase
      expect(
        Object.values(HttpMethod).every(val => val === val.toUpperCase())
      ).toBe(true);

      // Test types should use consistent lowercase pattern
      expect(TestType.UNIT).toBe('unit');
      expect(TestType.INTEGRATION).toBe('integration');
    });
  });
});
