import { TechnologySelection } from './technology-selection.entity';
import { TechnologyCategory } from '../enums/technology-category.enum';

describe('TechnologySelection Entity', () => {
  describe('Entity Structure', () => {
    it('should have all required fields defined', () => {
      const selection = new TechnologySelection();
      selection.id = 'test-uuid';
      selection.category = TechnologyCategory.DATABASE;
      selection.name = 'PostgreSQL';
      selection.version = '15.0';
      selection.rationale =
        'Chosen for robust JSONB support and excellent performance characteristics for our use case.';
      selection.decisionDate = new Date('2025-01-15');
      selection.alternatives = [
        {
          name: 'MySQL',
          version: '8.0',
          rejectionReason: 'Limited JSONB support compared to PostgreSQL',
        },
      ];
      selection.references = ['https://postgresql.org/docs'];
      selection.isDeprecated = false;
      selection.replacementId = null;
      selection.createdAt = new Date();
      selection.updatedAt = new Date();

      expect(selection.id).toBeDefined();
      expect(selection.category).toBeDefined();
      expect(selection.name).toBeDefined();
      expect(selection.version).toBeDefined();
      expect(selection.rationale).toBeDefined();
      expect(selection.decisionDate).toBeDefined();
      expect(selection.alternatives).toBeDefined();
      expect(selection.references).toBeDefined();
      expect(selection.isDeprecated).toBeDefined();
      expect(selection.replacementId).toBeDefined();
      expect(selection.createdAt).toBeDefined();
      expect(selection.updatedAt).toBeDefined();
    });

    it('should be instantiable with all fields', () => {
      const selection = new TechnologySelection();
      const decisionDate = new Date('2025-01-15');
      const createdAt = new Date();
      const updatedAt = new Date();

      selection.id = 'test-uuid-123';
      selection.category = TechnologyCategory.FRAMEWORK;
      selection.name = 'NestJS';
      selection.version = '10.0.0';
      selection.rationale =
        'Modern TypeScript framework with excellent DI and modularity, perfect for scalable API development.';
      selection.decisionDate = decisionDate;
      selection.alternatives = [
        {
          name: 'Express',
          version: '4.18.0',
          rejectionReason: 'Less opinionated, requires more boilerplate',
        },
      ];
      selection.references = ['https://nestjs.com', 'https://docs.nestjs.com'];
      selection.isDeprecated = false;
      selection.replacementId = null;
      selection.createdAt = createdAt;
      selection.updatedAt = updatedAt;

      expect(selection.id).toBe('test-uuid-123');
      expect(selection.category).toBe(TechnologyCategory.FRAMEWORK);
      expect(selection.name).toBe('NestJS');
      expect(selection.version).toBe('10.0.0');
      expect(selection.rationale).toContain('TypeScript framework');
      expect(selection.decisionDate).toBe(decisionDate);
      expect(selection.alternatives).toHaveLength(1);
      expect(selection.references).toHaveLength(2);
      expect(selection.isDeprecated).toBe(false);
      expect(selection.replacementId).toBeNull();
      expect(selection.createdAt).toBe(createdAt);
      expect(selection.updatedAt).toBe(updatedAt);
    });

    it('should allow null values for optional fields', () => {
      const selection = new TechnologySelection();
      selection.id = 'test-uuid';
      selection.category = TechnologyCategory.LIBRARY;
      selection.name = 'Lodash';
      selection.version = '4.17.21';
      selection.rationale =
        'Utility library for common operations with proven reliability and excellent browser compatibility.';
      selection.decisionDate = new Date();
      selection.alternatives = [];
      selection.references = [];
      selection.isDeprecated = false;
      selection.replacementId = null;
      selection.createdAt = new Date();
      selection.updatedAt = new Date();

      expect(selection.alternatives).toEqual([]);
      expect(selection.references).toEqual([]);
      expect(selection.replacementId).toBeNull();
    });
  });

  describe('Field Types', () => {
    it('should accept string values for name', () => {
      const selection = new TechnologySelection();
      selection.name = 'React';

      expect(typeof selection.name).toBe('string');
      expect(selection.name).toBe('React');
    });

    it('should accept TechnologyCategory enum for category', () => {
      const selection = new TechnologySelection();
      selection.category = TechnologyCategory.FRAMEWORK;

      expect(selection.category).toBe(TechnologyCategory.FRAMEWORK);
    });

    it('should accept string for version', () => {
      const selection = new TechnologySelection();
      selection.version = '18.2.0';

      expect(selection.version).toBe('18.2.0');
    });

    it('should accept long text for rationale', () => {
      const selection = new TechnologySelection();
      const longRationale = 'x'.repeat(1000);
      selection.rationale = longRationale;

      expect(selection.rationale).toBe(longRationale);
      expect(selection.rationale.length).toBe(1000);
    });

    it('should accept Date for decisionDate', () => {
      const selection = new TechnologySelection();
      const date = new Date('2025-01-15');
      selection.decisionDate = date;

      expect(selection.decisionDate).toBeInstanceOf(Date);
      expect(selection.decisionDate).toBe(date);
    });

    it('should accept array of alternatives', () => {
      const selection = new TechnologySelection();
      const alternatives = [
        {
          name: 'Vue',
          version: '3.0',
          rejectionReason: 'Smaller ecosystem',
        },
        {
          name: 'Angular',
          version: '17.0',
          rejectionReason: 'Steeper learning curve',
        },
      ];
      selection.alternatives = alternatives;

      expect(selection.alternatives).toEqual(alternatives);
      expect(selection.alternatives).toHaveLength(2);
    });

    it('should accept array of reference URLs', () => {
      const selection = new TechnologySelection();
      const refs = ['https://react.dev', 'https://github.com/facebook/react'];
      selection.references = refs;

      expect(selection.references).toEqual(refs);
      expect(selection.references).toHaveLength(2);
    });

    it('should accept boolean for isDeprecated', () => {
      const selection = new TechnologySelection();
      selection.isDeprecated = true;

      expect(typeof selection.isDeprecated).toBe('boolean');
      expect(selection.isDeprecated).toBe(true);
    });

    it('should accept string or null for replacementId', () => {
      const selection1 = new TechnologySelection();
      selection1.replacementId = 'replacement-uuid';
      expect(selection1.replacementId).toBe('replacement-uuid');

      const selection2 = new TechnologySelection();
      selection2.replacementId = null;
      expect(selection2.replacementId).toBeNull();
    });
  });

  describe('Category Enum', () => {
    it('should accept all valid category values', () => {
      const categories = [
        TechnologyCategory.LANGUAGE,
        TechnologyCategory.FRAMEWORK,
        TechnologyCategory.LIBRARY,
        TechnologyCategory.DATABASE,
        TechnologyCategory.CLOUD_SERVICE,
        TechnologyCategory.TOOL,
        TechnologyCategory.PLATFORM,
        TechnologyCategory.OTHER,
      ];

      categories.forEach(category => {
        const selection = new TechnologySelection();
        selection.category = category;
        expect(selection.category).toBe(category);
      });
    });
  });

  describe('Rationale Validation', () => {
    it('should accept rationale with minimum 50 characters', () => {
      const selection = new TechnologySelection();
      const minRationale = 'a'.repeat(50);
      selection.rationale = minRationale;

      expect(selection.rationale).toBe(minRationale);
      expect(selection.rationale.length).toBe(50);
    });

    it('should accept rationale with newlines and formatting', () => {
      const selection = new TechnologySelection();
      selection.rationale = `Chosen for the following reasons:
- Excellent performance
- Strong community support
- Battle-tested in production environments`;

      expect(selection.rationale).toContain('\n');
      expect(selection.rationale).toContain('-');
    });
  });

  describe('Decision Date', () => {
    it('should accept past dates', () => {
      const selection = new TechnologySelection();
      const pastDate = new Date('2024-01-01');
      selection.decisionDate = pastDate;

      expect(selection.decisionDate).toBe(pastDate);
      expect(selection.decisionDate.getTime()).toBeLessThan(Date.now());
    });

    it('should accept today as decision date', () => {
      const selection = new TechnologySelection();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      selection.decisionDate = today;

      expect(selection.decisionDate).toBe(today);
    });
  });

  describe('Alternatives Structure', () => {
    it('should store alternatives with name, version, and rejectionReason', () => {
      const selection = new TechnologySelection();
      selection.alternatives = [
        {
          name: 'Alternative A',
          version: '1.0',
          rejectionReason: 'Reason A',
        },
      ];

      expect(selection.alternatives[0].name).toBe('Alternative A');
      expect(selection.alternatives[0].version).toBe('1.0');
      expect(selection.alternatives[0].rejectionReason).toBe('Reason A');
    });

    it('should handle empty alternatives array', () => {
      const selection = new TechnologySelection();
      selection.alternatives = [];

      expect(selection.alternatives).toEqual([]);
      expect(selection.alternatives).toHaveLength(0);
    });

    it('should handle multiple alternatives', () => {
      const selection = new TechnologySelection();
      selection.alternatives = [
        { name: 'Alt1', version: '1.0', rejectionReason: 'Reason1' },
        { name: 'Alt2', version: '2.0', rejectionReason: 'Reason2' },
        { name: 'Alt3', version: '3.0', rejectionReason: 'Reason3' },
      ];

      expect(selection.alternatives).toHaveLength(3);
    });
  });

  describe('Deprecation Workflow', () => {
    it('should support deprecation without replacement', () => {
      const selection = new TechnologySelection();
      selection.isDeprecated = true;
      selection.replacementId = null;

      expect(selection.isDeprecated).toBe(true);
      expect(selection.replacementId).toBeNull();
    });

    it('should support deprecation with replacement', () => {
      const selection = new TechnologySelection();
      selection.isDeprecated = true;
      selection.replacementId = 'replacement-tech-uuid';

      expect(selection.isDeprecated).toBe(true);
      expect(selection.replacementId).toBe('replacement-tech-uuid');
    });

    it('should support non-deprecated selections', () => {
      const selection = new TechnologySelection();
      selection.isDeprecated = false;
      selection.replacementId = null;

      expect(selection.isDeprecated).toBe(false);
      expect(selection.replacementId).toBeNull();
    });
  });

  describe('Timestamp Behavior', () => {
    it('should preserve createdAt timestamp', () => {
      const selection = new TechnologySelection();
      const createdDate = new Date('2025-01-20T10:00:00Z');
      selection.createdAt = createdDate;

      expect(selection.createdAt).toBe(createdDate);
      expect(selection.createdAt.toISOString()).toBe(
        '2025-01-20T10:00:00.000Z'
      );
    });

    it('should allow updatedAt to change', () => {
      const selection = new TechnologySelection();
      const firstUpdate = new Date('2025-01-20T10:00:00Z');
      const secondUpdate = new Date('2025-01-20T11:00:00Z');

      selection.updatedAt = firstUpdate;
      expect(selection.updatedAt).toBe(firstUpdate);

      selection.updatedAt = secondUpdate;
      expect(selection.updatedAt).toBe(secondUpdate);
      expect(selection.updatedAt.getTime()).toBeGreaterThan(
        firstUpdate.getTime()
      );
    });
  });

  describe('Primary Key', () => {
    it('should have id as primary key field', () => {
      const selection = new TechnologySelection();
      selection.id = 'uuid-123';

      expect(selection.id).toBeDefined();
      expect(typeof selection.id).toBe('string');
    });

    it('should accept UUID format for id', () => {
      const selection = new TechnologySelection();
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      selection.id = uuid;

      expect(selection.id).toBe(uuid);
      expect(selection.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });
  });

  describe('Data Integrity', () => {
    it('should maintain all field values after assignment', () => {
      const selection = new TechnologySelection();
      const testData = {
        id: 'test-uuid-123',
        category: TechnologyCategory.DATABASE,
        name: 'PostgreSQL',
        version: '15.0',
        rationale:
          'Excellent JSONB support and proven reliability for our data model requirements.',
        decisionDate: new Date('2025-01-15'),
        alternatives: [
          { name: 'MySQL', version: '8.0', rejectionReason: 'Limited JSONB' },
        ],
        references: ['https://postgresql.org'],
        isDeprecated: false,
        replacementId: null,
        createdAt: new Date('2025-01-20T10:00:00Z'),
        updatedAt: new Date('2025-01-20T10:00:00Z'),
      };

      Object.assign(selection, testData);

      expect(selection.id).toBe(testData.id);
      expect(selection.category).toBe(testData.category);
      expect(selection.name).toBe(testData.name);
      expect(selection.version).toBe(testData.version);
      expect(selection.rationale).toBe(testData.rationale);
      expect(selection.decisionDate).toBe(testData.decisionDate);
      expect(selection.alternatives).toEqual(testData.alternatives);
      expect(selection.references).toEqual(testData.references);
      expect(selection.isDeprecated).toBe(testData.isDeprecated);
      expect(selection.replacementId).toBe(testData.replacementId);
      expect(selection.createdAt).toBe(testData.createdAt);
      expect(selection.updatedAt).toBe(testData.updatedAt);
    });

    it('should not share state between instances', () => {
      const selection1 = new TechnologySelection();
      selection1.name = 'React';
      selection1.alternatives = [
        { name: 'Vue', version: '3.0', rejectionReason: 'Smaller ecosystem' },
      ];

      const selection2 = new TechnologySelection();
      selection2.name = 'Angular';
      selection2.alternatives = [
        {
          name: 'React',
          version: '18.0',
          rejectionReason: 'Less opinionated',
        },
      ];

      expect(selection1.name).toBe('React');
      expect(selection2.name).toBe('Angular');
      expect(selection1.name).not.toBe(selection2.name);
      expect(selection1.alternatives).not.toBe(selection2.alternatives);
    });
  });

  describe('Entity Instantiation', () => {
    it('should create instance with new keyword', () => {
      const selection = new TechnologySelection();

      expect(selection).toBeInstanceOf(TechnologySelection);
    });
  });
});
