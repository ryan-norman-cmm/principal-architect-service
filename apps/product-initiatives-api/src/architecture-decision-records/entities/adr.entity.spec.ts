import { ArchitectureDecisionRecord } from './adr.entity';
import { ADRStatus } from '@product-initiatives-api/architecture-decision-records-models';

describe('ArchitectureDecisionRecord Entity', () => {
  describe('Entity Structure', () => {
    it('should have all required fields defined', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.id = 'test-uuid';
      adr.adrId = 'ADR-2025-001';
      adr.title = 'Technology Stack Selection';
      adr.status = ADRStatus.DRAFT;
      adr.overview = {
        businessDrivers: ['Scalability', 'Performance'],
        strategicAlignment: ['Digital Transformation'],
        owner: '@john.doe',
        priority: 'HIGH',
        description:
          'This ADR documents the selection of the technology stack for our new platform',
      };
      adr.problemStatement = {
        need: 'Need a modern tech stack for scalable applications',
        challenge: 'Multiple viable options with different tradeoffs',
        decisionRequired: 'Which technology stack to adopt',
        successCriteria: {
          technicalMetrics: ['P99 latency < 200ms'],
        },
        constraints: {
          timeline: ['Q1 2025 launch'],
        },
      };
      adr.options = [
        {
          name: 'Option 1',
          overview: 'NestJS with PostgreSQL',
          keyBenefits: ['TypeScript', 'Enterprise ready'],
          keyRisks: ['Learning curve'],
        },
        {
          name: 'Option 2',
          overview: 'Express with MongoDB',
          keyBenefits: ['Flexibility', 'Simple'],
          keyRisks: ['Less structured'],
        },
      ];
      adr.evaluationCriteria = {};
      adr.decisionOutcome = null;
      adr.relatedInformation = null;
      adr.implementationPlan = null;
      adr.arbReview = null;
      adr.decisionDate = null;
      adr.supersededBy = null;
      adr.tags = ['backend', 'infrastructure'];
      adr.createdAt = new Date();
      adr.updatedAt = new Date();

      expect(adr.id).toBeDefined();
      expect(adr.adrId).toBeDefined();
      expect(adr.title).toBeDefined();
      expect(adr.status).toBeDefined();
      expect(adr.overview).toBeDefined();
      expect(adr.problemStatement).toBeDefined();
      expect(adr.options).toBeDefined();
      expect(adr.tags).toBeDefined();
    });

    it('should be instantiable with all template sections', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.id = 'test-uuid-123';
      adr.adrId = 'ADR-2025-001';
      adr.title = 'Microservices Architecture Decision';
      adr.status = ADRStatus.APPROVED;
      adr.overview = {
        businessDrivers: ['Scalability', 'Team autonomy', 'Faster deployments'],
        strategicAlignment: ['Cloud-first strategy', 'DevOps transformation'],
        scope: 'Backend services architecture',
        owner: '@jane.smith',
        contributors: ['@john.doe', '@alice.jones'],
        priority: 'CRITICAL',
        dueDate: '2025-03-01',
        approvalDate: '2025-02-15',
        description:
          'Decision on adopting microservices architecture for our platform modernization initiative',
      };
      adr.problemStatement = {
        need: 'Need to scale development teams and deployment independently',
        challenge:
          'Monolithic architecture limits team velocity and deployment flexibility',
        decisionRequired: 'Should we migrate to microservices architecture',
        successCriteria: {
          userMetrics: ['Service availability > 99.9%'],
          technicalMetrics: [
            'Deploy frequency increased by 5x',
            'P99 latency < 200ms',
          ],
          businessMetrics: ['Time to market reduced by 50%'],
        },
        constraints: {
          timeline: ['Migration must complete by Q2 2025'],
          technical: [
            'Must maintain backward compatibility',
            'Zero downtime migration',
          ],
          policy: ['GDPR compliance required', 'SOC 2 certification needed'],
        },
      };
      adr.options = [
        {
          name: 'Microservices with Event-Driven Architecture',
          overview:
            'Decompose monolith into independently deployable services with async communication',
          architectureDiagram: 'mermaid diagram here',
          keyBenefits: [
            'Independent scaling',
            'Technology diversity',
            'Fault isolation',
          ],
          keyRisks: [
            'Increased complexity',
            'Distributed system challenges',
            'Higher operational overhead',
          ],
        },
        {
          name: 'Modular Monolith',
          overview:
            'Refactor monolith into well-defined modules with clear boundaries',
          keyBenefits: [
            'Simpler deployment',
            'Easier testing',
            'Lower operational cost',
          ],
          keyRisks: [
            'Limited scaling flexibility',
            'Single deployment unit',
            'Technology lock-in',
          ],
        },
      ];
      adr.evaluationCriteria = {
        timeToMarket: 'high_weight',
        technicalRisk: 'medium_weight',
      };
      adr.decisionOutcome = {
        selectedOption: 'Microservices with Event-Driven Architecture',
        justification: [
          'Aligns with cloud-first strategy',
          'Enables independent team scaling',
          'Supports our growth projections',
        ],
        stakeholders: {
          decisionMakers: ['@cto', '@vp-engineering'],
          consulted: ['@tech-lead-1', '@tech-lead-2'],
          informed: ['@all-engineers'],
        },
      };
      adr.relatedInformation = {
        dependencies: [
          {
            dependency: 'Kubernetes',
            details: 'Container orchestration platform',
            status: 'Active',
          },
        ],
        references: [
          {
            reference: 'Martin Fowler on Microservices',
            link: 'https://martinfowler.com/microservices',
            type: 'External',
          },
        ],
      };
      adr.implementationPlan = {
        keyMilestones: [
          {
            milestone: 'Phase 1: Service extraction',
            description: 'Extract first 3 services',
            targetDate: '2025-04-01',
            owner: '@team-alpha',
            status: 'Pending',
          },
        ],
        responsibilities: [
          {
            team: 'Platform Team',
            responsibility: 'Setup Kubernetes infrastructure',
            primaryOwner: '@platform-lead',
            startDate: '2025-03-01',
            endDate: '2025-03-31',
          },
        ],
      };
      adr.arbReview = {
        receivedOn: '2025-02-01',
        scheduledForReview: '2025-02-10',
        recommendations: 'Proceed with phased approach',
      };
      adr.decisionDate = new Date('2025-02-15');
      adr.supersededBy = null;
      adr.tags = ['architecture', 'microservices', 'platform'];
      adr.createdAt = new Date();
      adr.updatedAt = new Date();

      expect(adr.adrId).toBe('ADR-2025-001');
      expect(adr.title).toBe('Microservices Architecture Decision');
      expect(adr.status).toBe(ADRStatus.APPROVED);
      expect(adr.overview.owner).toBe('@jane.smith');
      expect(adr.overview.priority).toBe('CRITICAL');
      expect(adr.options).toHaveLength(2);
      expect(adr.decisionOutcome?.selectedOption).toBe(
        'Microservices with Event-Driven Architecture'
      );
      expect(adr.tags).toHaveLength(3);
    });

    it('should allow null values for optional fields', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.id = 'test-uuid';
      adr.adrId = 'ADR-2025-001';
      adr.title = 'Simple Decision';
      adr.status = ADRStatus.DRAFT;
      adr.overview = {
        businessDrivers: ['Cost reduction'],
        strategicAlignment: ['Efficiency'],
        owner: '@owner',
        priority: 'LOW',
        description: 'A simple decision with minimal documentation',
      };
      adr.problemStatement = {
        need: 'Need to reduce costs',
        challenge: 'Current solution is expensive',
        decisionRequired: 'Choose cheaper alternative',
        successCriteria: {},
        constraints: {},
      };
      adr.options = [
        {
          name: 'Option A',
          overview: 'Cheaper option',
          keyBenefits: ['Lower cost'],
          keyRisks: ['Less features'],
        },
        {
          name: 'Option B',
          overview: 'Status quo',
          keyBenefits: ['Known quantity'],
          keyRisks: ['Higher cost'],
        },
      ];
      adr.evaluationCriteria = null;
      adr.decisionOutcome = null;
      adr.relatedInformation = null;
      adr.implementationPlan = null;
      adr.arbReview = null;
      adr.decisionDate = null;
      adr.supersededBy = null;
      adr.tags = [];
      adr.createdAt = new Date();
      adr.updatedAt = new Date();

      expect(adr.evaluationCriteria).toBeNull();
      expect(adr.decisionOutcome).toBeNull();
      expect(adr.relatedInformation).toBeNull();
      expect(adr.implementationPlan).toBeNull();
      expect(adr.arbReview).toBeNull();
      expect(adr.decisionDate).toBeNull();
      expect(adr.supersededBy).toBeNull();
      expect(adr.tags).toEqual([]);
    });
  });

  describe('Field Types', () => {
    it('should accept ADRStatus enum for status', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.status = ADRStatus.UNDER_REVIEW;

      expect(adr.status).toBe(ADRStatus.UNDER_REVIEW);
    });

    it('should accept string for adrId with proper format', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.adrId = 'ADR-2025-042';

      expect(adr.adrId).toBe('ADR-2025-042');
      expect(adr.adrId).toMatch(/^ADR-\d{4}-\d{3}$/);
    });

    it('should accept complex overview object', () => {
      const adr = new ArchitectureDecisionRecord();
      const overview = {
        businessDrivers: ['Driver 1', 'Driver 2', 'Driver 3'],
        strategicAlignment: ['Strategy A', 'Strategy B'],
        scope: 'Full platform',
        owner: '@tech-lead',
        contributors: ['@dev1', '@dev2'],
        priority: 'HIGH' as const,
        dueDate: '2025-12-31',
        description:
          'This is a comprehensive overview of the architecture decision with sufficient detail',
      };
      adr.overview = overview;

      expect(adr.overview).toEqual(overview);
      expect(adr.overview.businessDrivers).toHaveLength(3);
      expect(adr.overview.contributors).toHaveLength(2);
    });

    it('should accept array of options', () => {
      const adr = new ArchitectureDecisionRecord();
      const options = [
        {
          name: 'Option 1',
          overview: 'First approach',
          keyBenefits: ['Benefit A', 'Benefit B'],
          keyRisks: ['Risk X', 'Risk Y'],
        },
        {
          name: 'Option 2',
          overview: 'Second approach',
          architectureDiagram: 'diagram content',
          keyBenefits: ['Benefit C'],
          keyRisks: ['Risk Z'],
        },
        {
          name: 'Option 3',
          overview: 'Third approach',
          keyBenefits: ['Benefit D', 'Benefit E', 'Benefit F'],
          keyRisks: ['Risk W'],
        },
      ];
      adr.options = options;

      expect(adr.options).toEqual(options);
      expect(adr.options).toHaveLength(3);
      expect(adr.options[1].architectureDiagram).toBeDefined();
    });

    it('should accept array of tags', () => {
      const adr = new ArchitectureDecisionRecord();
      const tags = ['microservices', 'cloud', 'kubernetes', 'api'];
      adr.tags = tags;

      expect(adr.tags).toEqual(tags);
      expect(adr.tags).toHaveLength(4);
    });
  });

  describe('Status Enum', () => {
    it('should accept all valid status values', () => {
      const statuses = [
        ADRStatus.DRAFT,
        ADRStatus.UNDER_REVIEW,
        ADRStatus.APPROVED,
        ADRStatus.REJECTED,
        ADRStatus.SUPERSEDED,
      ];

      statuses.forEach(status => {
        const adr = new ArchitectureDecisionRecord();
        adr.status = status;
        expect(adr.status).toBe(status);
      });
    });
  });

  describe('Overview Validation', () => {
    it('should accept overview description with minimum 50 characters', () => {
      const adr = new ArchitectureDecisionRecord();
      const minDescription = 'a'.repeat(50);
      adr.overview = {
        businessDrivers: ['Driver'],
        strategicAlignment: ['Alignment'],
        owner: '@owner',
        priority: 'MEDIUM',
        description: minDescription,
      };

      expect(adr.overview.description).toBe(minDescription);
      expect(adr.overview.description.length).toBe(50);
    });

    it('should accept all priority levels', () => {
      const priorities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;

      priorities.forEach(priority => {
        const adr = new ArchitectureDecisionRecord();
        adr.overview = {
          businessDrivers: ['Driver'],
          strategicAlignment: ['Alignment'],
          owner: '@owner',
          priority,
          description:
            'This is a valid description meeting minimum requirements',
        };
        expect(adr.overview.priority).toBe(priority);
      });
    });
  });

  describe('Problem Statement Structure', () => {
    it('should store problem statement with all sections', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.problemStatement = {
        need: 'Specific capability required for business growth',
        challenge:
          'Multiple competing requirements and technical constraints to balance',
        decisionRequired: 'Select the optimal architectural pattern',
        successCriteria: {
          userMetrics: [
            'User satisfaction > 90%',
            'Task completion time < 5 min',
          ],
          technicalMetrics: ['System uptime > 99.9%', 'Response time < 100ms'],
          businessMetrics: ['ROI within 12 months', 'Cost reduction of 30%'],
        },
        constraints: {
          timeline: ['Deliver by Q2 2025', '12-week implementation window'],
          technical: [
            'Must integrate with legacy systems',
            'Support 10k concurrent users',
          ],
          policy: ['GDPR compliant', 'SOC 2 Type II certification required'],
        },
      };

      expect(adr.problemStatement.need.length).toBeGreaterThan(30);
      expect(adr.problemStatement.challenge.length).toBeGreaterThan(30);
      expect(adr.problemStatement.successCriteria.userMetrics).toHaveLength(2);
      expect(adr.problemStatement.constraints.technical).toHaveLength(2);
    });
  });

  describe('Options Validation', () => {
    it('should support minimum 2 options', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.options = [
        {
          name: 'Option 1',
          overview: 'First viable approach to solve the problem',
          keyBenefits: ['Benefit 1', 'Benefit 2'],
          keyRisks: ['Risk 1'],
        },
        {
          name: 'Option 2',
          overview: 'Alternative approach with different tradeoffs',
          keyBenefits: ['Benefit 3'],
          keyRisks: ['Risk 2', 'Risk 3'],
        },
      ];

      expect(adr.options).toHaveLength(2);
      expect(adr.options[0].name).toBe('Option 1');
      expect(adr.options[1].name).toBe('Option 2');
    });

    it('should support more than 2 options', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.options = [
        {
          name: 'Opt1',
          overview: 'Overview 1',
          keyBenefits: ['B1'],
          keyRisks: ['R1'],
        },
        {
          name: 'Opt2',
          overview: 'Overview 2',
          keyBenefits: ['B2'],
          keyRisks: ['R2'],
        },
        {
          name: 'Opt3',
          overview: 'Overview 3',
          keyBenefits: ['B3'],
          keyRisks: ['R3'],
        },
        {
          name: 'Opt4',
          overview: 'Overview 4',
          keyBenefits: ['B4'],
          keyRisks: ['R4'],
        },
      ];

      expect(adr.options).toHaveLength(4);
    });
  });

  describe('Decision Outcome Structure', () => {
    it('should store decision outcome with justification', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.decisionOutcome = {
        selectedOption: 'Microservices Architecture',
        justification: [
          'Aligns with strategic cloud-first initiative',
          'Enables independent team scaling and deployment',
          'Supports projected 10x growth over next 2 years',
          'Proven track record in similar organizations',
          'Strong community and vendor support',
        ],
        stakeholders: {
          decisionMakers: ['@cto', '@vp-engineering', '@chief-architect'],
          consulted: ['@tech-lead-backend', '@tech-lead-platform'],
          informed: ['@all-engineering', '@product-managers'],
        },
      };

      expect(adr.decisionOutcome.selectedOption).toBeDefined();
      expect(adr.decisionOutcome.justification).toHaveLength(5);
      expect(adr.decisionOutcome.stakeholders.decisionMakers).toHaveLength(3);
    });

    it('should validate justification minimum length', () => {
      const adr = new ArchitectureDecisionRecord();
      const longJustification = 'a'.repeat(100);
      adr.decisionOutcome = {
        selectedOption: 'Selected Option',
        justification: [longJustification],
        stakeholders: {},
      };

      expect(
        adr.decisionOutcome.justification[0].length
      ).toBeGreaterThanOrEqual(100);
    });
  });

  describe('Supersession Workflow', () => {
    it('should support superseding with reference to new ADR', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.status = ADRStatus.SUPERSEDED;
      adr.supersededBy = 'new-adr-uuid-123';

      expect(adr.status).toBe(ADRStatus.SUPERSEDED);
      expect(adr.supersededBy).toBe('new-adr-uuid-123');
    });

    it('should support non-superseded ADRs', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.status = ADRStatus.APPROVED;
      adr.supersededBy = null;

      expect(adr.status).toBe(ADRStatus.APPROVED);
      expect(adr.supersededBy).toBeNull();
    });
  });

  describe('Implementation Plan Structure', () => {
    it('should store milestones and responsibilities', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.implementationPlan = {
        keyMilestones: [
          {
            milestone: 'Phase 1 Complete',
            description: 'Core infrastructure deployed',
            targetDate: '2025-06-30',
            owner: '@platform-team',
            status: 'In Progress',
          },
          {
            milestone: 'Phase 2 Complete',
            description: 'First services migrated',
            targetDate: '2025-09-30',
            owner: '@backend-team',
            status: 'Pending',
          },
        ],
        responsibilities: [
          {
            team: 'Platform Team',
            responsibility: 'Infrastructure setup and maintenance',
            primaryOwner: '@platform-lead',
            startDate: '2025-03-01',
            endDate: '2025-06-30',
          },
        ],
      };

      expect(adr.implementationPlan.keyMilestones).toHaveLength(2);
      expect(adr.implementationPlan.responsibilities).toHaveLength(1);
    });
  });

  describe('ARB Review Structure', () => {
    it('should store ARB review information', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.arbReview = {
        receivedOn: '2025-02-01',
        initialScreeningCompleted: '2025-02-05',
        scheduledForReview: '2025-02-15',
        additionalInfoRequested: '2025-02-10',
        recommendations:
          'Approved with minor modifications to implementation timeline',
        nextSteps: 'Proceed with phased rollout starting Q2 2025',
      };

      expect(adr.arbReview.receivedOn).toBeDefined();
      expect(adr.arbReview.recommendations).toBeDefined();
      expect(adr.arbReview.nextSteps).toBeDefined();
    });
  });

  describe('Timestamp Behavior', () => {
    it('should preserve createdAt timestamp', () => {
      const adr = new ArchitectureDecisionRecord();
      const createdDate = new Date('2025-02-01T10:00:00Z');
      adr.createdAt = createdDate;

      expect(adr.createdAt).toBe(createdDate);
      expect(adr.createdAt.toISOString()).toBe('2025-02-01T10:00:00.000Z');
    });

    it('should allow updatedAt to change', () => {
      const adr = new ArchitectureDecisionRecord();
      const firstUpdate = new Date('2025-02-01T10:00:00Z');
      const secondUpdate = new Date('2025-02-15T10:00:00Z');

      adr.updatedAt = firstUpdate;
      expect(adr.updatedAt).toBe(firstUpdate);

      adr.updatedAt = secondUpdate;
      expect(adr.updatedAt).toBe(secondUpdate);
      expect(adr.updatedAt.getTime()).toBeGreaterThan(firstUpdate.getTime());
    });
  });

  describe('Primary Key', () => {
    it('should have id as primary key field', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.id = 'uuid-123';

      expect(adr.id).toBeDefined();
      expect(typeof adr.id).toBe('string');
    });

    it('should accept UUID format for id', () => {
      const adr = new ArchitectureDecisionRecord();
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      adr.id = uuid;

      expect(adr.id).toBe(uuid);
      expect(adr.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      );
    });
  });

  describe('Data Integrity', () => {
    it('should maintain all field values after assignment', () => {
      const adr = new ArchitectureDecisionRecord();
      const testData = {
        id: 'test-uuid-123',
        adrId: 'ADR-2025-001',
        title: 'Test ADR',
        status: ADRStatus.DRAFT,
        overview: {
          businessDrivers: ['Driver'],
          strategicAlignment: ['Alignment'],
          owner: '@owner',
          priority: 'HIGH' as const,
          description:
            'Valid description with sufficient length for testing purposes',
        },
        problemStatement: {
          need: 'Need description with sufficient length',
          challenge: 'Challenge description with sufficient length',
          decisionRequired: 'Decision required description',
          successCriteria: {},
          constraints: {},
        },
        options: [
          {
            name: 'Opt1',
            overview: 'Overview 1',
            keyBenefits: ['B1'],
            keyRisks: ['R1'],
          },
          {
            name: 'Opt2',
            overview: 'Overview 2',
            keyBenefits: ['B2'],
            keyRisks: ['R2'],
          },
        ],
        tags: ['tag1', 'tag2'],
        createdAt: new Date('2025-02-01T10:00:00Z'),
        updatedAt: new Date('2025-02-01T10:00:00Z'),
      };

      Object.assign(adr, testData);

      expect(adr.id).toBe(testData.id);
      expect(adr.adrId).toBe(testData.adrId);
      expect(adr.title).toBe(testData.title);
      expect(adr.status).toBe(testData.status);
      expect(adr.overview).toEqual(testData.overview);
      expect(adr.problemStatement).toEqual(testData.problemStatement);
      expect(adr.options).toEqual(testData.options);
      expect(adr.tags).toEqual(testData.tags);
    });

    it('should not share state between instances', () => {
      const adr1 = new ArchitectureDecisionRecord();
      adr1.title = 'ADR 1';
      adr1.tags = ['tag1'];

      const adr2 = new ArchitectureDecisionRecord();
      adr2.title = 'ADR 2';
      adr2.tags = ['tag2'];

      expect(adr1.title).toBe('ADR 1');
      expect(adr2.title).toBe('ADR 2');
      expect(adr1.title).not.toBe(adr2.title);
      expect(adr1.tags).not.toBe(adr2.tags);
    });
  });

  describe('Entity Instantiation', () => {
    it('should create instance with new keyword', () => {
      const adr = new ArchitectureDecisionRecord();

      expect(adr).toBeInstanceOf(ArchitectureDecisionRecord);
    });
  });

  describe('Confluence Integration', () => {
    it('should include confluencePageUrl field', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.confluencePageUrl =
        'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789';

      expect(adr.confluencePageUrl).toBeDefined();
      expect(adr.confluencePageUrl).toBe(
        'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789'
      );
    });

    it('should allow null value for confluencePageUrl', () => {
      const adr = new ArchitectureDecisionRecord();
      adr.confluencePageUrl = null;

      expect(adr.confluencePageUrl).toBeNull();
    });

    it('should accept valid Confluence URLs up to 500 characters', () => {
      const adr = new ArchitectureDecisionRecord();
      const longUrl = `https://company.atlassian.net/wiki/spaces/ARCH/pages/${'a'.repeat(
        400
      )}`;
      adr.confluencePageUrl = longUrl;

      expect(adr.confluencePageUrl).toBe(longUrl);
      expect(adr.confluencePageUrl!.length).toBeLessThanOrEqual(500);
    });

    it('should accept different Confluence URL formats', () => {
      const urls = [
        'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789',
        'https://company.atlassian.net/wiki/spaces/ARCH/pages/123456789/ADR-001',
        'https://custom-domain.com/wiki/spaces/TECH/pages/987654321',
      ];

      urls.forEach(url => {
        const adr = new ArchitectureDecisionRecord();
        adr.confluencePageUrl = url;
        expect(adr.confluencePageUrl).toBe(url);
      });
    });
  });
});
