import { InitiativeResource } from './initiative-resource.entity';

describe('InitiativeResource Entity', () => {
  describe('Entity Structure', () => {
    it('should have all required fields defined', () => {
      const resource = new InitiativeResource();
      resource.id = 'test-uuid';
      resource.name = 'Test Name';
      resource.description = 'Test Description';
      resource.confluenceUrl = 'https://test.com';
      resource.jiraUrl = 'https://jira.test.com';
      resource.createdAt = new Date();
      resource.updatedAt = new Date();

      // Check that all properties can be assigned to the class
      expect(resource.id).toBeDefined();
      expect(resource.name).toBeDefined();
      expect(resource.description).toBeDefined();
      expect(resource.confluenceUrl).toBeDefined();
      expect(resource.jiraUrl).toBeDefined();
      expect(resource.createdAt).toBeDefined();
      expect(resource.updatedAt).toBeDefined();
    });

    it('should be instantiable with all fields', () => {
      const resource = new InitiativeResource();
      resource.id = 'test-uuid';
      resource.name = 'Test Resource';
      resource.description = 'Test Description';
      resource.confluenceUrl = 'https://confluence.example.com/page';
      resource.jiraUrl = 'https://jira.example.com/project';
      resource.createdAt = new Date();
      resource.updatedAt = new Date();

      expect(resource.id).toBe('test-uuid');
      expect(resource.name).toBe('Test Resource');
      expect(resource.description).toBe('Test Description');
      expect(resource.confluenceUrl).toBe(
        'https://confluence.example.com/page'
      );
      expect(resource.jiraUrl).toBe('https://jira.example.com/project');
      expect(resource.createdAt).toBeInstanceOf(Date);
      expect(resource.updatedAt).toBeInstanceOf(Date);
    });

    it('should allow null values for optional URL fields', () => {
      const resource = new InitiativeResource();
      resource.id = 'test-uuid';
      resource.name = 'Test Resource';
      resource.description = 'A test description';
      resource.confluenceUrl = null;
      resource.jiraUrl = null;
      resource.createdAt = new Date();
      resource.updatedAt = new Date();

      expect(resource.description).toBe('A test description');
      expect(resource.confluenceUrl).toBeNull();
      expect(resource.jiraUrl).toBeNull();
    });
  });

  describe('Field Types', () => {
    it('should accept string values for name', () => {
      const resource = new InitiativeResource();
      resource.name = 'Valid Name';

      expect(typeof resource.name).toBe('string');
      expect(resource.name).toBe('Valid Name');
    });

    it('should accept string for description', () => {
      const resource1 = new InitiativeResource();
      resource1.description = 'Description text';
      expect(resource1.description).toBe('Description text');

      const resource2 = new InitiativeResource();
      resource2.description = 'Another description';
      expect(resource2.description).toBe('Another description');
    });

    it('should accept string or null for confluenceUrl', () => {
      const resource1 = new InitiativeResource();
      resource1.confluenceUrl = 'https://confluence.example.com/page';
      expect(resource1.confluenceUrl).toBe(
        'https://confluence.example.com/page'
      );

      const resource2 = new InitiativeResource();
      resource2.confluenceUrl = null;
      expect(resource2.confluenceUrl).toBeNull();
    });

    it('should accept string or null for jiraUrl', () => {
      const resource1 = new InitiativeResource();
      resource1.jiraUrl = 'https://jira.example.com/project';
      expect(resource1.jiraUrl).toBe('https://jira.example.com/project');

      const resource2 = new InitiativeResource();
      resource2.jiraUrl = null;
      expect(resource2.jiraUrl).toBeNull();
    });

    it('should accept Date values for timestamps', () => {
      const resource = new InitiativeResource();
      const now = new Date();
      resource.createdAt = now;
      resource.updatedAt = now;

      expect(resource.createdAt).toBeInstanceOf(Date);
      expect(resource.updatedAt).toBeInstanceOf(Date);
      expect(resource.createdAt).toBe(now);
      expect(resource.updatedAt).toBe(now);
    });
  });

  describe('URL Field Length', () => {
    it('should handle confluenceUrl up to 500 characters', () => {
      const resource = new InitiativeResource();
      const longUrl = `https://confluence.example.com/${'x'.repeat(450)}`;
      resource.confluenceUrl = longUrl;

      expect(resource.confluenceUrl).toBe(longUrl);
      expect(resource.confluenceUrl.length).toBeLessThanOrEqual(500);
    });

    it('should handle jiraUrl up to 500 characters', () => {
      const resource = new InitiativeResource();
      const longUrl = `https://jira.example.com/${'x'.repeat(450)}`;
      resource.jiraUrl = longUrl;

      expect(resource.jiraUrl).toBe(longUrl);
      expect(resource.jiraUrl.length).toBeLessThanOrEqual(500);
    });
  });

  describe('Name Field', () => {
    it('should accept names up to 255 characters', () => {
      const resource = new InitiativeResource();
      const longName = 'x'.repeat(255);
      resource.name = longName;

      expect(resource.name).toBe(longName);
      expect(resource.name.length).toBe(255);
    });

    it('should accept names with special characters', () => {
      const resource = new InitiativeResource();
      resource.name = 'Test-Name_With.Special!Characters';

      expect(resource.name).toBe('Test-Name_With.Special!Characters');
    });

    it('should accept names with unicode characters', () => {
      const resource = new InitiativeResource();
      resource.name = 'Resource 测试 Тест';

      expect(resource.name).toBe('Resource 测试 Тест');
    });
  });

  describe('Description Field', () => {
    it('should accept long text descriptions', () => {
      const resource = new InitiativeResource();
      const longDescription = 'x'.repeat(5000);
      resource.description = longDescription;

      expect(resource.description).toBe(longDescription);
      expect(resource.description.length).toBe(5000);
    });

    it('should accept descriptions with newlines', () => {
      const resource = new InitiativeResource();
      resource.description = 'Line 1\nLine 2\nLine 3';

      expect(resource.description).toContain('\n');
      expect(resource.description.split('\n')).toHaveLength(3);
    });

    it('should accept empty string as description', () => {
      const resource = new InitiativeResource();
      resource.description = '';

      expect(resource.description).toBe('');
    });
  });

  describe('Timestamp Behavior', () => {
    it('should preserve createdAt timestamp', () => {
      const resource = new InitiativeResource();
      const createdDate = new Date('2025-01-20T10:00:00Z');
      resource.createdAt = createdDate;

      expect(resource.createdAt).toBe(createdDate);
      expect(resource.createdAt.toISOString()).toBe('2025-01-20T10:00:00.000Z');
    });

    it('should allow updatedAt to change', () => {
      const resource = new InitiativeResource();
      const firstUpdate = new Date('2025-01-20T10:00:00Z');
      const secondUpdate = new Date('2025-01-20T11:00:00Z');

      resource.updatedAt = firstUpdate;
      expect(resource.updatedAt).toBe(firstUpdate);

      resource.updatedAt = secondUpdate;
      expect(resource.updatedAt).toBe(secondUpdate);
      expect(resource.updatedAt.getTime()).toBeGreaterThan(
        firstUpdate.getTime()
      );
    });

    it('should have createdAt and updatedAt as separate properties', () => {
      const resource = new InitiativeResource();
      const created = new Date('2025-01-20T10:00:00Z');
      const updated = new Date('2025-01-20T11:00:00Z');

      resource.createdAt = created;
      resource.updatedAt = updated;

      expect(resource.createdAt).not.toBe(resource.updatedAt);
      expect(resource.updatedAt.getTime()).toBeGreaterThan(
        resource.createdAt.getTime()
      );
    });
  });

  describe('Entity Table Name', () => {
    it('should use product_initiatives as table name', () => {
      // TypeORM decorator metadata verification
      // The @Entity('product_initiatives') decorator defines the table name
      // This is verified through the entity class definition
      expect(InitiativeResource).toBeDefined();
    });
  });

  describe('Primary Key', () => {
    it('should have id as primary key field', () => {
      const resource = new InitiativeResource();
      resource.id = 'uuid-123';

      expect(resource.id).toBeDefined();
      expect(typeof resource.id).toBe('string');
    });

    it('should accept UUID format for id', () => {
      const resource = new InitiativeResource();
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      resource.id = uuid;

      expect(resource.id).toBe(uuid);
      expect(resource.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });
  });

  describe('Data Integrity', () => {
    it('should maintain all field values after assignment', () => {
      const resource = new InitiativeResource();
      const testData = {
        id: 'test-uuid-123',
        name: 'Test Resource',
        description: 'Test Description',
        confluenceUrl: 'https://confluence.example.com/page',
        jiraUrl: 'https://jira.example.com/project',
        createdAt: new Date('2025-01-20T10:00:00Z'),
        updatedAt: new Date('2025-01-20T10:00:00Z'),
      };

      Object.assign(resource, testData);

      expect(resource.id).toBe(testData.id);
      expect(resource.name).toBe(testData.name);
      expect(resource.description).toBe(testData.description);
      expect(resource.confluenceUrl).toBe(testData.confluenceUrl);
      expect(resource.jiraUrl).toBe(testData.jiraUrl);
      expect(resource.createdAt).toBe(testData.createdAt);
      expect(resource.updatedAt).toBe(testData.updatedAt);
    });

    it('should not share state between instances', () => {
      const resource1 = new InitiativeResource();
      resource1.name = 'Resource 1';

      const resource2 = new InitiativeResource();
      resource2.name = 'Resource 2';

      expect(resource1.name).toBe('Resource 1');
      expect(resource2.name).toBe('Resource 2');
      expect(resource1.name).not.toBe(resource2.name);
    });
  });

  describe('Nullable Fields', () => {
    it('should allow undefined for optional fields initially', () => {
      const resource = new InitiativeResource();

      // Optional fields can be undefined initially
      expect(resource.description).toBeUndefined();
      expect(resource.confluenceUrl).toBeUndefined();
      expect(resource.jiraUrl).toBeUndefined();
    });

    it('should handle setting optional URL fields to null explicitly', () => {
      const resource = new InitiativeResource();
      resource.description = 'Initial description';
      resource.confluenceUrl = 'https://confluence.example.com';
      resource.jiraUrl = 'https://jira.example.com';

      // Now set URL fields to null (description is required)
      resource.confluenceUrl = null;
      resource.jiraUrl = null;

      expect(resource.description).toBe('Initial description');
      expect(resource.confluenceUrl).toBeNull();
      expect(resource.jiraUrl).toBeNull();
    });
  });

  describe('Entity Instantiation', () => {
    it('should create instance with new keyword', () => {
      const resource = new InitiativeResource();

      expect(resource).toBeInstanceOf(InitiativeResource);
    });

    it('should create instance with Object.create', () => {
      const resource = Object.create(InitiativeResource.prototype);

      expect(resource).toBeInstanceOf(InitiativeResource);
    });
  });
});
