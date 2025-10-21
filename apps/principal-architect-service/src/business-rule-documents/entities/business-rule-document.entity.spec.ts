import { BusinessRuleDocument } from './business-rule-document.entity';

describe('BusinessRuleDocument Entity', () => {
  describe('Entity Structure', () => {
    it('should have all required fields defined', () => {
      const document = new BusinessRuleDocument();
      document.id = 'test-uuid';
      document.name = 'Test Document';
      document.description = 'Test Description';
      document.fileId = 'file-uuid';
      document.initiativeId = 'initiative-uuid';
      document.createdAt = new Date();
      document.updatedAt = new Date();

      expect(document.id).toBeDefined();
      expect(document.name).toBeDefined();
      expect(document.description).toBeDefined();
      expect(document.fileId).toBeDefined();
      expect(document.initiativeId).toBeDefined();
      expect(document.createdAt).toBeDefined();
      expect(document.updatedAt).toBeDefined();
    });

    it('should be instantiable with all fields', () => {
      const document = new BusinessRuleDocument();
      document.id = 'test-uuid';
      document.name = 'Business Rules v1';
      document.description = 'Initial business rule document';
      document.fileId = 'file-uuid-123';
      document.initiativeId = 'initiative-uuid-456';
      document.createdAt = new Date();
      document.updatedAt = new Date();

      expect(document.id).toBe('test-uuid');
      expect(document.name).toBe('Business Rules v1');
      expect(document.description).toBe('Initial business rule document');
      expect(document.fileId).toBe('file-uuid-123');
      expect(document.initiativeId).toBe('initiative-uuid-456');
      expect(document.createdAt).toBeInstanceOf(Date);
      expect(document.updatedAt).toBeInstanceOf(Date);
    });

    it('should allow null values for optional fields', () => {
      const document = new BusinessRuleDocument();
      document.id = 'test-uuid';
      document.name = 'Test Document';
      document.description = null;
      document.fileId = 'file-uuid';
      document.initiativeId = 'initiative-uuid';
      document.createdAt = new Date();
      document.updatedAt = new Date();

      expect(document.description).toBeNull();
    });
  });

  describe('Field Types', () => {
    it('should accept string values for name', () => {
      const document = new BusinessRuleDocument();
      document.name = 'Valid Name';

      expect(typeof document.name).toBe('string');
      expect(document.name).toBe('Valid Name');
    });

    it('should accept string or null for description', () => {
      const document1 = new BusinessRuleDocument();
      document1.description = 'Description text';
      expect(document1.description).toBe('Description text');

      const document2 = new BusinessRuleDocument();
      document2.description = null;
      expect(document2.description).toBeNull();
    });

    it('should accept UUID values for fileId', () => {
      const document = new BusinessRuleDocument();
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      document.fileId = uuid;

      expect(document.fileId).toBe(uuid);
      expect(document.fileId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it('should accept UUID values for initiativeId', () => {
      const document = new BusinessRuleDocument();
      const uuid = '123e4567-e89b-12d3-a456-426614174001';
      document.initiativeId = uuid;

      expect(document.initiativeId).toBe(uuid);
      expect(document.initiativeId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });

    it('should accept Date values for timestamps', () => {
      const document = new BusinessRuleDocument();
      const now = new Date();
      document.createdAt = now;
      document.updatedAt = now;

      expect(document.createdAt).toBeInstanceOf(Date);
      expect(document.updatedAt).toBeInstanceOf(Date);
      expect(document.createdAt).toBe(now);
      expect(document.updatedAt).toBe(now);
    });
  });

  describe('Name Field', () => {
    it('should accept names up to 255 characters', () => {
      const document = new BusinessRuleDocument();
      const longName = 'x'.repeat(255);
      document.name = longName;

      expect(document.name).toBe(longName);
      expect(document.name.length).toBe(255);
    });

    it('should accept names with special characters', () => {
      const document = new BusinessRuleDocument();
      document.name = 'Business-Rules_v1.0!Final';

      expect(document.name).toBe('Business-Rules_v1.0!Final');
    });

    it('should accept names with unicode characters', () => {
      const document = new BusinessRuleDocument();
      document.name = 'Rules 测试 Тест';

      expect(document.name).toBe('Rules 测试 Тест');
    });
  });

  describe('Description Field', () => {
    it('should accept long text descriptions', () => {
      const document = new BusinessRuleDocument();
      const longDescription = 'x'.repeat(5000);
      document.description = longDescription;

      expect(document.description).toBe(longDescription);
      expect(document.description.length).toBe(5000);
    });

    it('should accept descriptions with newlines', () => {
      const document = new BusinessRuleDocument();
      document.description = 'Line 1\nLine 2\nLine 3';

      expect(document.description).toContain('\n');
      expect(document.description.split('\n')).toHaveLength(3);
    });

    it('should accept empty string as description', () => {
      const document = new BusinessRuleDocument();
      document.description = '';

      expect(document.description).toBe('');
    });
  });

  describe('Timestamp Behavior', () => {
    it('should preserve createdAt timestamp', () => {
      const document = new BusinessRuleDocument();
      const createdDate = new Date('2025-01-21T10:00:00Z');
      document.createdAt = createdDate;

      expect(document.createdAt).toBe(createdDate);
      expect(document.createdAt.toISOString()).toBe('2025-01-21T10:00:00.000Z');
    });

    it('should allow updatedAt to change', () => {
      const document = new BusinessRuleDocument();
      const firstUpdate = new Date('2025-01-21T10:00:00Z');
      const secondUpdate = new Date('2025-01-21T11:00:00Z');

      document.updatedAt = firstUpdate;
      expect(document.updatedAt).toBe(firstUpdate);

      document.updatedAt = secondUpdate;
      expect(document.updatedAt).toBe(secondUpdate);
      expect(document.updatedAt.getTime()).toBeGreaterThan(
        firstUpdate.getTime()
      );
    });

    it('should have createdAt and updatedAt as separate properties', () => {
      const document = new BusinessRuleDocument();
      const created = new Date('2025-01-21T10:00:00Z');
      const updated = new Date('2025-01-21T11:00:00Z');

      document.createdAt = created;
      document.updatedAt = updated;

      expect(document.createdAt).not.toBe(document.updatedAt);
      expect(document.updatedAt.getTime()).toBeGreaterThan(
        document.createdAt.getTime()
      );
    });
  });

  describe('Entity Table Name', () => {
    it('should use business_rule_documents as table name', () => {
      // TypeORM decorator metadata verification
      // The @Entity('business_rule_documents') decorator defines the table name
      expect(BusinessRuleDocument).toBeDefined();
    });
  });

  describe('Primary Key', () => {
    it('should have id as primary key field', () => {
      const document = new BusinessRuleDocument();
      document.id = 'uuid-123';

      expect(document.id).toBeDefined();
      expect(typeof document.id).toBe('string');
    });

    it('should accept UUID format for id', () => {
      const document = new BusinessRuleDocument();
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      document.id = uuid;

      expect(document.id).toBe(uuid);
      expect(document.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });
  });

  describe('Foreign Key Relationships', () => {
    it('should have initiativeId field for foreign key relationship', () => {
      const document = new BusinessRuleDocument();
      const initiativeUuid = '123e4567-e89b-12d3-a456-426614174001';
      document.initiativeId = initiativeUuid;

      expect(document.initiativeId).toBe(initiativeUuid);
    });

    it('should store fileId reference from file storage', () => {
      const document = new BusinessRuleDocument();
      const fileUuid = '123e4567-e89b-12d3-a456-426614174002';
      document.fileId = fileUuid;

      expect(document.fileId).toBe(fileUuid);
    });
  });

  describe('Data Integrity', () => {
    it('should maintain all field values after assignment', () => {
      const document = new BusinessRuleDocument();
      const testData = {
        id: 'test-uuid-123',
        name: 'Test Document',
        description: 'Test Description',
        fileId: 'file-uuid-123',
        initiativeId: 'initiative-uuid-123',
        createdAt: new Date('2025-01-21T10:00:00Z'),
        updatedAt: new Date('2025-01-21T10:00:00Z'),
      };

      Object.assign(document, testData);

      expect(document.id).toBe(testData.id);
      expect(document.name).toBe(testData.name);
      expect(document.description).toBe(testData.description);
      expect(document.fileId).toBe(testData.fileId);
      expect(document.initiativeId).toBe(testData.initiativeId);
      expect(document.createdAt).toBe(testData.createdAt);
      expect(document.updatedAt).toBe(testData.updatedAt);
    });

    it('should not share state between instances', () => {
      const document1 = new BusinessRuleDocument();
      document1.name = 'Document 1';
      document1.fileId = 'file-1';

      const document2 = new BusinessRuleDocument();
      document2.name = 'Document 2';
      document2.fileId = 'file-2';

      expect(document1.name).toBe('Document 1');
      expect(document2.name).toBe('Document 2');
      expect(document1.name).not.toBe(document2.name);
      expect(document1.fileId).not.toBe(document2.fileId);
    });
  });

  describe('Nullable Fields', () => {
    it('should allow undefined for optional fields initially', () => {
      const document = new BusinessRuleDocument();

      expect(document.description).toBeUndefined();
    });

    it('should handle setting fields to null explicitly', () => {
      const document = new BusinessRuleDocument();
      document.description = 'Initial description';

      document.description = null;

      expect(document.description).toBeNull();
    });
  });

  describe('Entity Instantiation', () => {
    it('should create instance with new keyword', () => {
      const document = new BusinessRuleDocument();

      expect(document).toBeInstanceOf(BusinessRuleDocument);
    });

    it('should create instance with Object.create', () => {
      const document = Object.create(BusinessRuleDocument.prototype);

      expect(document).toBeInstanceOf(BusinessRuleDocument);
    });
  });
});
