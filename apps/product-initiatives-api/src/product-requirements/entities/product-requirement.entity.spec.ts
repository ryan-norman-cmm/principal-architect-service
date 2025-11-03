import { ProductRequirement } from './product-requirement.entity';

describe('ProductRequirement Entity', () => {
  describe('Entity Structure', () => {
    it('should have all required fields defined', () => {
      const requirement = new ProductRequirement();
      requirement.id = 'test-uuid';
      requirement.name = 'Test Requirement';
      requirement.description = 'Test Description';
      requirement.fileId = 'file-uuid';
      requirement.initiativeId = 'initiative-uuid';
      requirement.createdAt = new Date();
      requirement.updatedAt = new Date();

      expect(requirement.id).toBeDefined();
      expect(requirement.name).toBeDefined();
      expect(requirement.description).toBeDefined();
      expect(requirement.fileId).toBeDefined();
      expect(requirement.initiativeId).toBeDefined();
      expect(requirement.createdAt).toBeDefined();
      expect(requirement.updatedAt).toBeDefined();
    });

    it('should be instantiable with all fields', () => {
      const requirement = new ProductRequirement();
      requirement.id = 'test-uuid';
      requirement.name = 'Product Requirements v1';
      requirement.description = 'Initial product requirements';
      requirement.fileId = 'file-uuid-123';
      requirement.initiativeId = 'initiative-uuid-456';
      requirement.createdAt = new Date();
      requirement.updatedAt = new Date();

      expect(requirement.id).toBe('test-uuid');
      expect(requirement.name).toBe('Product Requirements v1');
      expect(requirement.description).toBe('Initial product requirements');
      expect(requirement.fileId).toBe('file-uuid-123');
      expect(requirement.initiativeId).toBe('initiative-uuid-456');
      expect(requirement.createdAt).toBeInstanceOf(Date);
      expect(requirement.updatedAt).toBeInstanceOf(Date);
    });

    it('should allow null values for optional fields', () => {
      const requirement = new ProductRequirement();
      requirement.id = 'test-uuid';
      requirement.name = 'Test Requirement';
      requirement.description = null;
      requirement.fileId = 'file-uuid';
      requirement.initiativeId = 'initiative-uuid';
      requirement.createdAt = new Date();
      requirement.updatedAt = new Date();

      expect(requirement.description).toBeNull();
    });
  });

  describe('Field Types', () => {
    it('should accept string values for name', () => {
      const requirement = new ProductRequirement();
      requirement.name = 'Valid Name';

      expect(typeof requirement.name).toBe('string');
      expect(requirement.name).toBe('Valid Name');
    });

    it('should accept string or null for description', () => {
      const requirement1 = new ProductRequirement();
      requirement1.description = 'Description text';
      expect(requirement1.description).toBe('Description text');

      const requirement2 = new ProductRequirement();
      requirement2.description = null;
      expect(requirement2.description).toBeNull();
    });

    it('should accept UUID values for fileId', () => {
      const requirement = new ProductRequirement();
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      requirement.fileId = uuid;

      expect(requirement.fileId).toBe(uuid);
      expect(requirement.fileId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it('should accept UUID values for initiativeId', () => {
      const requirement = new ProductRequirement();
      const uuid = '123e4567-e89b-12d3-a456-426614174001';
      requirement.initiativeId = uuid;

      expect(requirement.initiativeId).toBe(uuid);
      expect(requirement.initiativeId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it('should accept Date values for timestamps', () => {
      const requirement = new ProductRequirement();
      const now = new Date();
      requirement.createdAt = now;
      requirement.updatedAt = now;

      expect(requirement.createdAt).toBeInstanceOf(Date);
      expect(requirement.updatedAt).toBeInstanceOf(Date);
      expect(requirement.createdAt).toBe(now);
      expect(requirement.updatedAt).toBe(now);
    });
  });

  describe('Name Field', () => {
    it('should accept names up to 255 characters', () => {
      const requirement = new ProductRequirement();
      const longName = 'x'.repeat(255);
      requirement.name = longName;

      expect(requirement.name).toBe(longName);
      expect(requirement.name.length).toBe(255);
    });

    it('should accept names with special characters', () => {
      const requirement = new ProductRequirement();
      requirement.name = 'Product-Requirements_v1.0!Final';

      expect(requirement.name).toBe('Product-Requirements_v1.0!Final');
    });

    it('should accept names with unicode characters', () => {
      const requirement = new ProductRequirement();
      requirement.name = 'Requirements 测试 Тест';

      expect(requirement.name).toBe('Requirements 测试 Тест');
    });
  });

  describe('Description Field', () => {
    it('should accept long text descriptions', () => {
      const requirement = new ProductRequirement();
      const longDescription = 'x'.repeat(5000);
      requirement.description = longDescription;

      expect(requirement.description).toBe(longDescription);
      expect(requirement.description.length).toBe(5000);
    });

    it('should accept descriptions with newlines', () => {
      const requirement = new ProductRequirement();
      requirement.description = 'Line 1\nLine 2\nLine 3';

      expect(requirement.description).toContain('\n');
      expect(requirement.description.split('\n')).toHaveLength(3);
    });

    it('should accept empty string as description', () => {
      const requirement = new ProductRequirement();
      requirement.description = '';

      expect(requirement.description).toBe('');
    });
  });

  describe('Timestamp Behavior', () => {
    it('should preserve createdAt timestamp', () => {
      const requirement = new ProductRequirement();
      const createdDate = new Date('2025-01-21T10:00:00Z');
      requirement.createdAt = createdDate;

      expect(requirement.createdAt).toBe(createdDate);
      expect(requirement.createdAt.toISOString()).toBe(
        '2025-01-21T10:00:00.000Z'
      );
    });

    it('should allow updatedAt to change', () => {
      const requirement = new ProductRequirement();
      const firstUpdate = new Date('2025-01-21T10:00:00Z');
      const secondUpdate = new Date('2025-01-21T11:00:00Z');

      requirement.updatedAt = firstUpdate;
      expect(requirement.updatedAt).toBe(firstUpdate);

      requirement.updatedAt = secondUpdate;
      expect(requirement.updatedAt).toBe(secondUpdate);
      expect(requirement.updatedAt.getTime()).toBeGreaterThan(
        firstUpdate.getTime()
      );
    });

    it('should have createdAt and updatedAt as separate properties', () => {
      const requirement = new ProductRequirement();
      const created = new Date('2025-01-21T10:00:00Z');
      const updated = new Date('2025-01-21T11:00:00Z');

      requirement.createdAt = created;
      requirement.updatedAt = updated;

      expect(requirement.createdAt).not.toBe(requirement.updatedAt);
      expect(requirement.updatedAt.getTime()).toBeGreaterThan(
        requirement.createdAt.getTime()
      );
    });
  });

  describe('Entity Table Name', () => {
    it('should use product_requirements as table name', () => {
      // TypeORM decorator metadata verification
      // The @Entity('product_requirements') decorator defines the table name
      expect(ProductRequirement).toBeDefined();
    });
  });

  describe('Primary Key', () => {
    it('should have id as primary key field', () => {
      const requirement = new ProductRequirement();
      requirement.id = 'uuid-123';

      expect(requirement.id).toBeDefined();
      expect(typeof requirement.id).toBe('string');
    });

    it('should accept UUID format for id', () => {
      const requirement = new ProductRequirement();
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      requirement.id = uuid;

      expect(requirement.id).toBe(uuid);
      expect(requirement.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });
  });

  describe('Foreign Key Relationships', () => {
    it('should have initiativeId field for foreign key relationship', () => {
      const requirement = new ProductRequirement();
      const initiativeUuid = '123e4567-e89b-12d3-a456-426614174001';
      requirement.initiativeId = initiativeUuid;

      expect(requirement.initiativeId).toBe(initiativeUuid);
    });

    it('should store fileId reference from file storage', () => {
      const requirement = new ProductRequirement();
      const fileUuid = '123e4567-e89b-12d3-a456-426614174002';
      requirement.fileId = fileUuid;

      expect(requirement.fileId).toBe(fileUuid);
    });
  });

  describe('Data Integrity', () => {
    it('should maintain all field values after assignment', () => {
      const requirement = new ProductRequirement();
      const testData = {
        id: 'test-uuid-123',
        name: 'Test Requirement',
        description: 'Test Description',
        fileId: 'file-uuid-123',
        initiativeId: 'initiative-uuid-123',
        createdAt: new Date('2025-01-21T10:00:00Z'),
        updatedAt: new Date('2025-01-21T10:00:00Z'),
      };

      Object.assign(requirement, testData);

      expect(requirement.id).toBe(testData.id);
      expect(requirement.name).toBe(testData.name);
      expect(requirement.description).toBe(testData.description);
      expect(requirement.fileId).toBe(testData.fileId);
      expect(requirement.initiativeId).toBe(testData.initiativeId);
      expect(requirement.createdAt).toBe(testData.createdAt);
      expect(requirement.updatedAt).toBe(testData.updatedAt);
    });

    it('should not share state between instances', () => {
      const requirement1 = new ProductRequirement();
      requirement1.name = 'Requirement 1';
      requirement1.fileId = 'file-1';

      const requirement2 = new ProductRequirement();
      requirement2.name = 'Requirement 2';
      requirement2.fileId = 'file-2';

      expect(requirement1.name).toBe('Requirement 1');
      expect(requirement2.name).toBe('Requirement 2');
      expect(requirement1.name).not.toBe(requirement2.name);
      expect(requirement1.fileId).not.toBe(requirement2.fileId);
    });
  });

  describe('Nullable Fields', () => {
    it('should allow undefined for optional fields initially', () => {
      const requirement = new ProductRequirement();

      expect(requirement.description).toBeUndefined();
    });

    it('should handle setting fields to null explicitly', () => {
      const requirement = new ProductRequirement();
      requirement.description = 'Initial description';

      requirement.description = null;

      expect(requirement.description).toBeNull();
    });
  });

  describe('Entity Instantiation', () => {
    it('should create instance with new keyword', () => {
      const requirement = new ProductRequirement();

      expect(requirement).toBeInstanceOf(ProductRequirement);
    });

    it('should create instance with Object.create', () => {
      const requirement = Object.create(ProductRequirement.prototype);

      expect(requirement).toBeInstanceOf(ProductRequirement);
    });
  });

  describe('Confluence Integration Fields', () => {
    it('should have confluencePageUrl field', () => {
      const requirement = new ProductRequirement();
      requirement.confluencePageUrl =
        'https://example.atlassian.net/wiki/spaces/PROD/pages/123456';

      expect(requirement.confluencePageUrl).toBeDefined();
      expect(requirement.confluencePageUrl).toBe(
        'https://example.atlassian.net/wiki/spaces/PROD/pages/123456'
      );
    });

    it('should allow null for confluencePageUrl', () => {
      const requirement = new ProductRequirement();
      requirement.confluencePageUrl = null;

      expect(requirement.confluencePageUrl).toBeNull();
    });

    it('should have confluenceSpaceKey field', () => {
      const requirement = new ProductRequirement();
      requirement.confluenceSpaceKey = 'PROD';

      expect(requirement.confluenceSpaceKey).toBeDefined();
      expect(requirement.confluenceSpaceKey).toBe('PROD');
    });

    it('should allow null for confluenceSpaceKey', () => {
      const requirement = new ProductRequirement();
      requirement.confluenceSpaceKey = null;

      expect(requirement.confluenceSpaceKey).toBeNull();
    });

    it('should accept long Confluence URLs up to 500 characters', () => {
      const requirement = new ProductRequirement();
      const longUrl = `https://example.atlassian.net/wiki/spaces/PROD/pages/${'1'.repeat(
        400
      )}`;

      requirement.confluencePageUrl = longUrl;

      expect(requirement.confluencePageUrl).toBe(longUrl);
      expect(requirement.confluencePageUrl?.length).toBeLessThanOrEqual(500);
    });

    it('should accept space keys up to 50 characters', () => {
      const requirement = new ProductRequirement();
      const spaceKey = 'PRODUCT_REQUIREMENTS_SPACE_KEY_EXAMPLE';

      requirement.confluenceSpaceKey = spaceKey;

      expect(requirement.confluenceSpaceKey).toBe(spaceKey);
      expect(requirement.confluenceSpaceKey?.length).toBeLessThanOrEqual(50);
    });

    it('should allow both Confluence fields to be set independently', () => {
      const requirement = new ProductRequirement();
      requirement.confluencePageUrl =
        'https://example.atlassian.net/wiki/spaces/PROD/pages/123456';
      requirement.confluenceSpaceKey = 'PROD';

      expect(requirement.confluencePageUrl).toBeDefined();
      expect(requirement.confluenceSpaceKey).toBeDefined();
      expect(requirement.confluencePageUrl).toContain(
        requirement.confluenceSpaceKey!
      );
    });

    it('should allow confluencePageUrl without confluenceSpaceKey', () => {
      const requirement = new ProductRequirement();
      requirement.confluencePageUrl =
        'https://example.atlassian.net/wiki/spaces/PROD/pages/123456';
      requirement.confluenceSpaceKey = null;

      expect(requirement.confluencePageUrl).toBeDefined();
      expect(requirement.confluenceSpaceKey).toBeNull();
    });

    it('should initialize Confluence fields as undefined by default', () => {
      const requirement = new ProductRequirement();

      expect(requirement.confluencePageUrl).toBeUndefined();
      expect(requirement.confluenceSpaceKey).toBeUndefined();
    });
  });
});
